import { describe, expect, it } from 'vitest'
import { SCENARIOS } from '../data/scenarios'
import { buildExport, parseImport } from './export'
import { clampDrivers, scoreAll, scoreIndicator } from './model'
import { inferPlacement, parsePlacementReply, placementLine } from './placement'
import { acceptDraft, blankProject, exampleProject } from './projects'
import { parseWdiPayload, wdiUrl } from './series'
import { classifyProviderFailure, geminiResponseSchema, parseStageDraft, readableFallback, stagePromptFor } from './suggest'
import { stateFromUnknown, initialState } from '../state/initial'

const flat = { energy: 50, pathways: 50, fiscal: 50, climate: 40, trust: 50 }

describe('stress illustration', () => {
  it('keeps every pathway index between 0 and 100', () => {
    for (const scenario of SCENARIOS) {
      for (const value of Object.values(scoreAll(scenario.drivers))) {
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThanOrEqual(100)
      }
    }
  })

  it('lowers ecological room when climate pressure rises', () => {
    const calm = scoreIndicator({ climate: -1 }, { ...flat, climate: 10 })
    const harsh = scoreIndicator({ climate: -1 }, { ...flat, climate: 90 })
    expect(harsh).toBeLessThan(calm)
  })

  it('raises decent work when pathways extend', () => {
    const narrow = scoreAll({ ...flat, pathways: 20 })
    const wide = scoreAll({ ...flat, pathways: 80 })
    expect(wide.decentWork).toBeGreaterThan(narrow.decentWork)
  })

  it('clamps driver input', () => {
    const drivers = clampDrivers({ ...flat, energy: 400, pathways: -8 })
    expect(drivers.energy).toBe(100)
    expect(drivers.pathways).toBe(0)
  })
})

describe('export', () => {
  it('never includes a model key', () => {
    const state = initialState()
    const own = blankProject({ question: 'A question for export', scope: 'national', aim: 'orient' })
    own.workshop.dayInLife = 'A note that is not a key.'
    state.projects = [own]
    state.activeId = own.id
    state.llm.key = 'sk-test-secret'
    const raw = JSON.stringify(buildExport(state))
    expect(raw.includes('sk-test-secret')).toBe(false)
    expect(raw.includes('A note that is not a key.')).toBe(true)
    expect(raw.includes('"key"')).toBe(false)
  })

  it('rejects a file from another version', () => {
    expect(() => parseImport({ version: 9 })).toThrow(/version/)
  })

  it('round-trips a project file without a key', () => {
    const state = initialState()
    const own = blankProject({
      question: 'What could the future of work in Southeast Asia look like by 2040?',
      title: 'Work in Southeast Asia',
      scope: 'regional',
      aim: 'anticipate',
      country: 'IDN',
    })
    own.boundariesIn = ['Wage employment and informal work']
    state.projects = [...state.projects, own]
    state.activeId = own.id
    state.llm.key = 'sk-test-secret'
    const parsed = parseImport(buildExport(state))
    expect(parsed.kind).toBe('project')
    if (parsed.kind !== 'project') return
    expect(parsed.project.question).toContain('Southeast Asia')
    expect(parsed.project.boundariesIn).toEqual(['Wage employment and informal work'])
    expect(parsed.project.country).toBe('IDN')
    expect(JSON.stringify(parsed).includes('sk-test-secret')).toBe(false)
  })
})

describe('own projects', () => {
  it('starts blank across the eight stages', () => {
    const project = blankProject({ question: 'A question', scope: 'national', aim: 'choose' })
    expect(project.kind).toBe('own')
    expect(project.signals).toEqual([])
    expect(project.nodes).toEqual([])
    expect(project.edges).toEqual([])
    expect(project.scenarios).toEqual([])
    expect(project.options).toEqual([])
    expect(project.indicators).toEqual([])
    expect(project.claims).toEqual([])
    expect(project.workshop).toEqual({ mustBeTrue: '', dayInLife: '', underneath: '' })
    expect(project.cla).toHaveLength(4)
  })

  it('accepts an AI signal and refuses to edit the example', () => {
    const blank = blankProject({ question: 'A question', scope: 'regional', aim: 'orient' })
    const next = acceptDraft(blank, {
      id: 'draft-1',
      heading: 'A candidate signal',
      detail: 'Something a person could check. The figure is uncertain.',
      note: 'A public source',
      apply: 'signal',
      extra: { steep: 'economic', cla: 'litany' },
    })
    expect(next.signals).toHaveLength(1)
    expect(next.signals[0].origin).toBe('ai')
    const example = exampleProject()
    const untouched = acceptDraft(example, {
      id: 'draft-2',
      heading: 'Should not land',
      detail: 'no',
      note: '',
      apply: 'signal',
      extra: {},
    })
    expect(untouched.signals).toHaveLength(example.signals.length)
  })

  it('drops a version 1 example-only browser onto the new-project form', () => {
    const migrated = stateFromUnknown({
      version: 1,
      session: { mode: 'demo', name: 'Ada', userId: 'demo' },
      llm: { provider: 'openai', model: 'gpt-4o-mini', baseUrl: '', key: 'sk-test-secret' },
      workshop: { mustBeTrue: 'A kept note', dayInLife: '', underneath: '' },
      signals: {},
      addedClaims: [],
    })
    expect(migrated?.session?.name).toBe('Ada')
    expect(migrated?.llm.key).toBe('sk-test-secret')
    expect(migrated?.projects).toEqual([])
    expect(migrated?.activeId).toBe('')
  })

  it('keeps an explicit scope and aim, and infers a new question', () => {
    const stated = blankProject({ question: 'A stored question', scope: 'organisation', aim: 'choose' })
    expect(stated.placementSource).toBe('stated')
    expect(stated.scope).toBe('organisation')
    const fresh = blankProject({
      question: 'What could the future of work in Southeast Asia look like by 2040?',
      title: 'Work in Southeast Asia',
    })
    expect(fresh.scope).toBe('regional')
    expect(fresh.aim).toBe('anticipate')
    expect(fresh.placementSource).toBe('heuristic')
    expect(placementLine(fresh.scope, fresh.aim)).toBe('The portal reads this as a regional, anticipatory question.')
    expect(inferPlacement('Should our ministry choose a youth wage subsidy this year?').aim).toBe('choose')
    expect(parsePlacementReply('{"scope":"sector","aim":"transform"}')).toEqual({ scope: 'sector', aim: 'transform' })
    const library = stateFromUnknown({
      version: 2,
      activeId: 'sa-2040',
      projects: [exampleProject(), stated],
    })
    expect(library?.projects.map((item) => item.id)).toEqual([stated.id])
    expect(library?.projects[0].scope).toBe('organisation')
  })
})

describe('suggestions', () => {
  it('parses scan drafts and names them as evidence', () => {
    const project = blankProject({ question: 'What could the future of work in Southeast Asia look like by 2040?', scope: 'regional', aim: 'anticipate' })
    const prompt = stagePromptFor('scan', project)
    expect(prompt).toContain('not a forecast')
    expect(prompt).toContain('Southeast Asia')
    const items = parseStageDraft(
      'scan',
      '{"items":[{"kind":"signal","heading":"Platform work","detail":"Uncertain count.","note":"ILO","steep":"economic","cla":"systemic"}]}',
    )
    expect(items).toHaveLength(1)
    expect(items[0].apply).toBe('signal')
    expect(items[0].extra.cla).toBe('systemic')
  })

  it('accepts an envision reply that puts the field name in kind', () => {
    const items = parseStageDraft(
      'envision',
      JSON.stringify({
        items: [
          { kind: 'dayInLife', field: 'dayInLife', heading: 'A Thursday', detail: 'The lights are ordinary.', note: '' },
          { kind: 'mustBeTrue', field: 'mustBeTrue', heading: '', detail: 'A young person can name a route.', note: '' },
          { kind: 'underneath', heading: '', detail: 'A promise kept in public.', note: '' },
        ],
      }),
    )
    expect(items.map((item) => item.apply)).toEqual(['workshop', 'workshop', 'workshop'])
    expect(items.map((item) => item.extra.field)).toEqual(['dayInLife', 'mustBeTrue', 'underneath'])
    expect(items[0].detail).toContain('lights')
  })

  it('coerces a wrong kind on the single-kind stages', () => {
    expect(parseStageDraft('scan', '{"items":[{"kind":"evidence","heading":"Platform work","detail":"Uncertain.","note":"ILO"}]}')[0].apply).toBe('signal')
    expect(parseStageDraft('explore', '{"items":[{"kind":"story","heading":"A mended compact","detail":"The bargain holds."}]}')[0].apply).toBe('scenario')
    expect(parseStageDraft('design', '{"items":[{"kind":"move","heading":"A pathway compact","detail":"Join the route."}]}')[0].apply).toBe('option')
    expect(parseStageDraft('adapt', '{"items":[{"kind":"signpost","heading":"Youth absorption","detail":"Rates do not move."}]}')[0].apply).toBe('indicator')
  })

  it('accepts a bare array and named lists, and strips the AI label from headings', () => {
    const design = parseStageDraft('design', '[{"heading":"AI-drafted evidence: A pathway compact","detail":"Join schools and employers into one route.","kind":"option"}]')
    expect(design).toHaveLength(1)
    expect(design[0].apply).toBe('option')
    expect(design[0].heading).toBe('A pathway compact')
    const named = parseStageDraft('explore', '{"scenarios":[{"kind":"story","heading":"AI-drafted evidence","detail":"The bargain holds for a decade."}]}')
    expect(named[0].apply).toBe('scenario')
    expect(named[0].heading).toBe('The bargain holds for a decade')
    const day = parseStageDraft('envision', '{"items":[{"kind":"dayInLife","heading":"AI-drafted evidence","detail":"The lights are ordinary."}]}')
    expect(day[0].extra.field).toBe('dayInLife')
    expect(day[0].heading).toBe('A day in the life')
    expect(parseStageDraft('adapt', '{"indicators":[{"kind":"signpost","detail":"Youth absorption does not move."}]}')[0].heading).toBe('Youth absorption does not move')
    expect(parseStageDraft('scan', '{"data":[{"kind":"evidence","heading":"Platform work","detail":"The count is uncertain."}]}')[0].apply).toBe('signal')
  })

  it('maps frame and map synonyms, and does not show raw JSON as the fallback', () => {
    expect(parseStageDraft('frame', '{"items":[{"kind":"in-scope","detail":"Work in the region."}]}')[0].apply).toBe('boundary-in')
    expect(parseStageDraft('map', '{"items":[{"kind":"force","heading":"Wages","detail":"Pay sets the doorway."}]}')[0].apply).toBe('node')
    expect(parseStageDraft('map', '{"items":[{"kind":"link","detail":"Wages ease the cohort pressure.","source":"Wages","target":"Work"}]}')[0].apply).toBe('edge')
    const jsonFallback = readableFallback('{"items":[{"kind":"nope"}]}')
    expect(jsonFallback.json).toBe(true)
    expect(jsonFallback.prose).toBe('')
    const prose = readableFallback('```json\nA note a person could check.\n```')
    expect(prose.json).toBe(false)
    expect(prose.prose).toBe('A note a person could check.')
    expect(stagePromptFor('envision', blankProject({ question: 'A question', scope: 'regional', aim: 'anticipate' }))).toContain('kind must be exactly "workshop"')
    const schema = geminiResponseSchema('envision') as { properties: { items: { items: { properties: { kind: { enum: string[] } } } } } }
    expect(schema.properties.items.items.properties.kind.enum).toEqual(['workshop'])
  })

  it('names a quota failure and a bad key without echoing the key', () => {
    expect(classifyProviderFailure(429, 'quota exceeded for sk-test-secret')).toBe('quota')
    expect(classifyProviderFailure(400, 'API key not valid')).toBe('bad-key')
  })
})

describe('world bank country', () => {
  it('builds the indicator url for the chosen country', () => {
    expect(wdiUrl('idn', 'SL.UEM.TOTL.ZS')).toContain('/country/IDN/indicator/SL.UEM.TOTL.ZS')
  })
})

describe('world bank payload', () => {
  it('keeps the latest non-null observation and sorts by year', () => {
    const parsed = parseWdiPayload([
      { page: 1 },
      [
        { date: '2024', value: null, indicator: { value: 'Unemployment' } },
        { date: '2022', value: 33.5, indicator: { value: 'Unemployment' } },
        { date: '2023', value: 32.1, indicator: { value: 'Unemployment' } },
      ],
    ])
    expect(parsed?.name).toBe('Unemployment')
    expect(parsed?.points.map((point) => point.year)).toEqual([2022, 2023])
  })

  it('returns null when the payload has no numbers', () => {
    expect(parseWdiPayload([{ page: 1 }, [{ date: '2024', value: null }]])).toBeNull()
  })
})
