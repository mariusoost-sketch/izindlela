import { EXAMPLE_CLAIMS } from '../data/claims'
import { OPTIONS, SIGNPOSTS } from '../data/options'
import { ACTORS, AIMS, BOUNDARIES, CLA_FRAME, PROJECT, SCOPES } from '../data/project'
import { SCENARIOS } from '../data/scenarios'
import { EXAMPLE_SIGNALS } from '../data/signals'
import { STAGES } from '../data/stages'
import { MAP_EDGES, MAP_NODES } from '../data/system'
import { inferPlacement, isPlacementSource } from './placement'
import type {
  AimId,
  ClaLayer,
  Comment,
  ContentOrigin,
  Drivers,
  ForesightProject,
  ProjectEdge,
  ProjectIndicator,
  ProjectNode,
  ProjectOption,
  ProjectScenario,
  ProjectSignal,
  ScopeId,
  SignalInteraction,
  StageId,
  Steep,
  UserClaim,
  WorkState,
} from '../types'

export type DraftApply =
  | 'good'
  | 'context'
  | 'boundary-in'
  | 'boundary-out'
  | 'actor'
  | 'cla'
  | 'signal'
  | 'node'
  | 'edge'
  | 'scenario'
  | 'workshop'
  | 'option'
  | 'indicator'

export const EXAMPLE_ID = 'sa-2040'

export const COUNTRIES: { code: string; name: string }[] = [
  { code: '', name: 'No single country' },
  { code: 'ZAF', name: 'South Africa' },
  { code: 'SGP', name: 'Singapore' },
  { code: 'IDN', name: 'Indonesia' },
  { code: 'MYS', name: 'Malaysia' },
  { code: 'THA', name: 'Thailand' },
  { code: 'VNM', name: 'Vietnam' },
  { code: 'PHL', name: 'Philippines' },
  { code: 'MMR', name: 'Myanmar' },
  { code: 'KHM', name: 'Cambodia' },
  { code: 'LAO', name: 'Lao PDR' },
  { code: 'BRN', name: 'Brunei Darussalam' },
  { code: 'KEN', name: 'Kenya' },
  { code: 'NGA', name: 'Nigeria' },
  { code: 'IND', name: 'India' },
  { code: 'CHN', name: 'China' },
  { code: 'BRA', name: 'Brazil' },
  { code: 'GBR', name: 'United Kingdom' },
  { code: 'USA', name: 'United States' },
]

export const NEUTRAL_DRIVERS: Drivers = { energy: 50, pathways: 50, fiscal: 50, climate: 50, trust: 50 }

const LAYERS: ClaLayer[] = ['litany', 'systemic', 'worldview', 'myth']
const STEEPS: Steep[] = ['social', 'technological', 'economic', 'environmental', 'political']
const AIMS_IDS: AimId[] = ['orient', 'anticipate', 'choose', 'transform']
const SCOPES_IDS: ScopeId[] = ['organisation', 'sector', 'national', 'regional']

export function countryName(code: string): string {
  const found = COUNTRIES.find((item) => item.code === code.toUpperCase())
  if (found) return found.name
  return code ? code.toUpperCase() : 'No single country'
}

export function newId(): string {
  return crypto.randomUUID()
}

function emptyWorkshop() {
  return { mustBeTrue: '', dayInLife: '', underneath: '' }
}

function emptyCla(): ForesightProject['cla'] {
  return LAYERS.map((id) => ({ id, text: '' }))
}

function seedExampleNotes(): Record<string, SignalInteraction> {
  const comment: Comment = {
    id: 'example-comment',
    author: 'Example note',
    text: 'Two growth stories in one room is the frame conflict this project has to keep visible. I would not collapse them into a single slogan.',
    at: '2026-11-20',
    example: true,
  }
  return { 'sig-stories': { starred: true, dismissed: false, comments: [comment] } }
}

export function exampleProject(): ForesightProject {
  return {
    id: EXAMPLE_ID,
    kind: 'example',
    title: PROJECT.title,
    question: PROJECT.question,
    context: PROJECT.client,
    client: PROJECT.client,
    horizon: PROJECT.horizon,
    waypoint: PROJECT.waypoint,
    country: 'ZAF',
    scope: PROJECT.scope,
    aim: PROJECT.aim,
    goodLooksLike: PROJECT.goodLooksLike,
    boundariesIn: [...BOUNDARIES.in],
    boundariesOut: [...BOUNDARIES.out],
    actors: [...ACTORS],
    cla: CLA_FRAME.map((layer) => ({ ...layer })),
    signals: EXAMPLE_SIGNALS.map((signal) => ({ ...signal, origin: 'example' as const })),
    nodes: structuredClone(MAP_NODES).map((node) => ({ ...node, origin: 'example' as const })),
    edges: MAP_EDGES.map((edge) => ({ ...edge, origin: 'example' as const })),
    scenarios: structuredClone(SCENARIOS).map((scenario) => ({ ...scenario, origin: 'example' as const })),
    options: OPTIONS.map((option) => ({ ...option, origin: 'example' as const })),
    indicators: SIGNPOSTS.map((item) => ({ ...item, origin: 'example' as const })),
    workshop: emptyWorkshop(),
    held: {},
    learningLog: '',
    scenarioId: 'mended',
    drivers: null,
    claims: [],
  signalNotes: seedExampleNotes(),
  gridAim: null,
  gridScope: null,
  placementSource: 'stated',
}
}

export type NewProjectInput = {
  question: string
  title?: string
  context?: string
  scope?: ScopeId
  aim?: AimId
  country?: string
  placementSource?: ForesightProject['placementSource']
}

export function blankProject(input: NewProjectInput, id = newId()): ForesightProject {
  const question = input.question.trim()
  const title = input.title?.trim()
  const context = input.context?.trim() || ''
  const explicit = Boolean(input.scope && input.aim)
  const inferred = explicit ? null : inferPlacement([question, title || '', context].filter(Boolean).join('\n'))
  return {
    id,
    kind: 'own',
    title: title || clipTitle(question),
    question,
    context,
    client: context || 'No client named yet.',
    horizon: 'Open horizon',
    waypoint: '',
    country: (input.country || '').trim().toUpperCase(),
    scope: input.scope ?? inferred?.scope ?? 'national',
    aim: input.aim ?? inferred?.aim ?? 'anticipate',
    placementSource: input.placementSource ?? (explicit ? 'stated' : 'heuristic'),
    goodLooksLike: '',
    boundariesIn: [],
    boundariesOut: [],
    actors: [],
    cla: emptyCla(),
    signals: [],
    nodes: [],
    edges: [],
    scenarios: [],
    options: [],
    indicators: [],
    workshop: emptyWorkshop(),
    held: {},
    learningLog: '',
    scenarioId: '',
    drivers: null,
    claims: [],
    signalNotes: {},
    gridAim: null,
    gridScope: null,
  }
}

function clipTitle(question: string): string {
  const line = question.replace(/\s+/g, ' ').trim()
  if (!line) return 'Untitled project'
  return line.length > 72 ? `${line.slice(0, 69)}…` : line
}

export function visibleProjects(projects: ForesightProject[]): ForesightProject[] {
  return projects.filter((item) => item.kind !== 'example' && item.id !== EXAMPLE_ID)
}

export function activeProject(state: WorkState): ForesightProject | null {
  const visible = visibleProjects(state.projects)
  return visible.find((item) => item.id === state.activeId) ?? visible[0] ?? null
}

export function stageLabel(project: ForesightProject, id: StageId): string {
  if (project.kind === 'example') return STAGES.find((stage) => stage.id === id)?.state ?? 'In progress'
  const filled = stageHasWork(project, id)
  return filled ? 'In progress' : 'Ready for the room'
}

function stageHasWork(project: ForesightProject, id: StageId): boolean {
  if (id === 'locate') return Boolean(project.question.trim())
  if (id === 'frame') {
    return Boolean(project.boundariesIn.length || project.boundariesOut.length || project.actors.length || project.cla.some((layer) => layer.text.trim()) || project.goodLooksLike.trim())
  }
  if (id === 'scan') return project.signals.length > 0
  if (id === 'map') return project.nodes.length > 0 || project.edges.length > 0
  if (id === 'explore') return project.scenarios.length > 0
  if (id === 'envision') return Boolean(project.workshop.mustBeTrue || project.workshop.dayInLife || project.workshop.underneath)
  if (id === 'design') return project.options.length > 0
  return Boolean(project.indicators.length || project.learningLog.trim() || project.claims.length)
}

export function locateAim(project: ForesightProject): AimId {
  if (project.kind === 'example') return project.gridAim ?? project.aim
  return project.aim
}

export function locateScope(project: ForesightProject): ScopeId {
  if (project.kind === 'example') return project.gridScope ?? project.scope
  return project.scope
}

export function aimLabel(id: AimId): string {
  return AIMS.find((item) => item.id === id)?.label ?? id
}

export function scopeLabel(id: ScopeId): string {
  return SCOPES.find((item) => item.id === id)?.label ?? id
}

const emptyNotes = (): SignalInteraction => ({ starred: false, dismissed: false, comments: [] })

export function signalNotes(project: ForesightProject, id: string): SignalInteraction {
  return project.signalNotes[id] ?? emptyNotes()
}

export type DraftItem = {
  id: string
  heading: string
  detail: string
  note: string
  apply: DraftApply
  extra: Record<string, string>
}

export function acceptDraft(project: ForesightProject, item: DraftItem): ForesightProject {
  if (project.kind === 'example') return project
  const detail = item.detail.trim()
  const note = item.note.trim()
  if (item.apply === 'good') return { ...project, goodLooksLike: detail || project.goodLooksLike }
  if (item.apply === 'context') return { ...project, context: detail || project.context, client: detail || project.client }
  if (item.apply === 'boundary-in' && detail) return { ...project, boundariesIn: uniquePush(project.boundariesIn, detail) }
  if (item.apply === 'boundary-out' && detail) return { ...project, boundariesOut: uniquePush(project.boundariesOut, detail) }
  if (item.apply === 'actor' && detail) return { ...project, actors: uniquePush(project.actors, detail) }
  if (item.apply === 'cla') {
    const layer = asLayer(item.extra.layer)
    if (!layer || !detail) return project
    return { ...project, cla: project.cla.map((entry) => (entry.id === layer ? { ...entry, text: detail } : entry)) }
  }
  if (item.apply === 'signal' && (item.heading.trim() || detail)) {
    const signal: ProjectSignal = {
      id: newId(),
      title: item.heading.trim() || 'Untitled signal',
      summary: detail,
      source: note || 'AI-drafted. A person still has to open a source.',
      date: new Date().toISOString().slice(0, 10),
      steep: asSteep(item.extra.steep),
      cla: asLayer(item.extra.cla) ?? 'litany',
      origin: 'ai',
    }
    return { ...project, signals: [signal, ...project.signals] }
  }
  if (item.apply === 'node' && (item.heading.trim() || detail)) {
    const node: ProjectNode = {
      id: newId(),
      label: item.heading.trim() || 'Untitled force',
      steep: asSteep(item.extra.steep),
      cla: asLayer(item.extra.cla) ?? 'systemic',
      stability: 'emergent',
      x: 80 + (project.nodes.length % 4) * 180,
      y: 80 + Math.floor(project.nodes.length / 4) * 150,
      summary: detail,
      assumptions: note ? [note] : [],
      sources: ['AI-drafted evidence. Confirm before citing.'],
      origin: 'ai',
    }
    return { ...project, nodes: [...project.nodes, node] }
  }
  if (item.apply === 'edge') {
    const source = resolveNode(project, item.extra.source)
    const target = resolveNode(project, item.extra.target)
    if (!source || !target || source === target) return project
    const edge: ProjectEdge = {
      id: newId(),
      source,
      target,
      polarity: item.extra.polarity === 'negative' ? 'negative' : 'positive',
      lag: item.extra.lag === 'short' || item.extra.lag === 'long' ? item.extra.lag : 'medium',
      contested: true,
      note: detail || note || 'AI-drafted link. The sign is a working assumption, not a forecast.',
      origin: 'ai',
    }
    return { ...project, edges: [...project.edges, edge] }
  }
  if (item.apply === 'scenario' && (item.heading.trim() || detail)) {
    const scenario: ProjectScenario = {
      id: newId(),
      name: item.heading.trim() || 'Untitled pathway',
      gist: detail,
      pathway: note,
      clientTest: 'Held up against the project question. Not a forecast.',
      assumptions: splitLines(item.extra.assumptions || note),
      drivers: { ...NEUTRAL_DRIVERS },
      layers: emptyCla(),
      origin: 'ai',
    }
    return { ...project, scenarios: [...project.scenarios, scenario], scenarioId: project.scenarioId || scenario.id }
  }
  if (item.apply === 'workshop') {
    const field = item.extra.field
    if (field !== 'mustBeTrue' && field !== 'dayInLife' && field !== 'underneath') return project
    return { ...project, workshop: { ...project.workshop, [field]: detail } }
  }
  if (item.apply === 'option' && (item.heading.trim() || detail)) {
    const option: ProjectOption = {
      id: newId(),
      title: item.heading.trim() || 'Untitled option',
      move: detail,
      holders: item.extra.holders || 'Not named yet.',
      asks: item.extra.asks || 'Not named yet.',
      watch: note || 'Not named yet.',
      stop: item.extra.stop || 'Not named yet.',
      origin: 'ai',
    }
    return { ...project, options: [...project.options, option] }
  }
  if (item.apply === 'indicator' && (item.heading.trim() || detail)) {
    const indicator: ProjectIndicator = {
      id: newId(),
      name: item.heading.trim() || 'Untitled signpost',
      surprise: detail,
      where: note || 'A source a person could open.',
      next: item.extra.next || 'Next review',
      origin: 'ai',
    }
    return { ...project, indicators: [...project.indicators, indicator] }
  }
  return project
}

function uniquePush(list: string[], value: string): string[] {
  if (list.some((item) => item.toLowerCase() === value.toLowerCase())) return list
  return [...list, value]
}

function splitLines(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

function asLayer(value: string | undefined): ClaLayer | null {
  return LAYERS.includes(value as ClaLayer) ? (value as ClaLayer) : null
}

function asSteep(value: string | undefined): Steep {
  return STEEPS.includes(value as Steep) ? (value as Steep) : 'social'
}

function resolveNode(project: ForesightProject, token: string | undefined): string | null {
  if (!token) return null
  const needle = token.trim().toLowerCase()
  const found = project.nodes.find((node) => node.id.toLowerCase() === needle || node.label.toLowerCase() === needle)
  return found?.id ?? null
}

export function claimRows(project: ForesightProject) {
  const own = project.claims.map((claim) => ({ ...claim, example: false as const }))
  if (project.kind === 'example') return [...own, ...EXAMPLE_CLAIMS]
  return own
}

function asAim(value: unknown, fallback: AimId): AimId {
  return AIMS_IDS.includes(value as AimId) ? (value as AimId) : fallback
}

function asScope(value: unknown, fallback: ScopeId): ScopeId {
  return SCOPES_IDS.includes(value as ScopeId) ? (value as ScopeId) : fallback
}

function asOrigin(value: unknown): ContentOrigin {
  return value === 'example' || value === 'ai' || value === 'own' ? value : 'own'
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function asLines(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string')
}

export function coerceProject(raw: unknown, fallbackKind: 'example' | 'own' = 'own'): ForesightProject | null {
  if (!raw || typeof raw !== 'object') return null
  const record = raw as Record<string, unknown>
  const question = asString(record.question).trim()
  if (!question) return null
  const blank = blankProject({
    question,
    title: asString(record.title),
    context: asString(record.context),
    scope: asScope(record.scope, 'national'),
    aim: asAim(record.aim, 'orient'),
    country: asString(record.country),
  }, asString(record.id) || newId())
  const kind = record.kind === 'example' ? 'example' : fallbackKind
  return {
    ...blank,
    kind,
    client: asString(record.client, blank.client),
    horizon: asString(record.horizon, blank.horizon),
    waypoint: asString(record.waypoint),
    goodLooksLike: asString(record.goodLooksLike),
    boundariesIn: asLines(record.boundariesIn),
    boundariesOut: asLines(record.boundariesOut),
    actors: asLines(record.actors),
    cla: coerceCla(record.cla),
    signals: coerceSignals(record.signals),
    nodes: coerceNodes(record.nodes),
    edges: coerceEdges(record.edges),
    scenarios: coerceScenarios(record.scenarios),
    options: coerceOptions(record.options),
    indicators: coerceIndicators(record.indicators),
    workshop: {
      mustBeTrue: asString((record.workshop as WorkshopLike | undefined)?.mustBeTrue),
      dayInLife: asString((record.workshop as WorkshopLike | undefined)?.dayInLife),
      underneath: asString((record.workshop as WorkshopLike | undefined)?.underneath),
    },
    held: coerceHeld(record.held),
    learningLog: asString(record.learningLog),
    scenarioId: asString(record.scenarioId),
    drivers: coerceDrivers(record.drivers),
    claims: coerceClaims(record.claims),
    signalNotes: coerceNotes(record.signalNotes),
    gridAim: record.gridAim == null ? null : asAim(record.gridAim, blank.aim),
    gridScope: record.gridScope == null ? null : asScope(record.gridScope, blank.scope),
    placementSource: isPlacementSource(record.placementSource) ? record.placementSource : 'stated',
  }
}

type WorkshopLike = { mustBeTrue?: unknown; dayInLife?: unknown; underneath?: unknown }

function coerceCla(value: unknown): ForesightProject['cla'] {
  const base = emptyCla()
  if (!Array.isArray(value)) return base
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') continue
    const layer = asLayer(asString((entry as { id?: unknown }).id))
    if (!layer) continue
    const text = asString((entry as { text?: unknown }).text)
    const index = base.findIndex((item) => item.id === layer)
    if (index >= 0) base[index] = { id: layer, text }
  }
  return base
}

function coerceSignals(value: unknown): ProjectSignal[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const row = item as Record<string, unknown>
    const title = asString(row.title).trim()
    if (!title) return []
    const signal: ProjectSignal = {
      id: asString(row.id) || newId(),
      title,
      summary: asString(row.summary),
      source: asString(row.source),
      date: asString(row.date),
      steep: asSteep(asString(row.steep)),
      cla: asLayer(asString(row.cla)) ?? 'litany',
      origin: asOrigin(row.origin),
    }
    if (row.shock === true) signal.shock = true
    if (typeof row.href === 'string') signal.href = row.href
    return [signal]
  })
}

function coerceNodes(value: unknown): ProjectNode[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item, index) => {
    if (!item || typeof item !== 'object') return []
    const row = item as Record<string, unknown>
    const label = asString(row.label).trim()
    if (!label) return []
    const node: ProjectNode = {
      id: asString(row.id) || newId(),
      label,
      steep: asSteep(asString(row.steep)),
      cla: asLayer(asString(row.cla)) ?? 'systemic',
      stability: row.stability === 'stable' || row.stability === 'contested' || row.stability === 'emergent' ? row.stability : 'emergent',
      x: numberOr(row.x, 80 + (index % 4) * 180),
      y: numberOr(row.y, 80 + Math.floor(index / 4) * 150),
      summary: asString(row.summary),
      assumptions: asLines(row.assumptions),
      sources: asLines(row.sources),
      origin: asOrigin(row.origin),
    }
    if (row.shock === true) node.shock = true
    if (Array.isArray(row.series)) node.series = asLines(row.series)
    if (typeof row.probability === 'string') node.probability = row.probability
    if (typeof row.worldview === 'string') node.worldview = row.worldview
    if (typeof row.myth === 'string') node.myth = row.myth
    return [node]
  })
}

function coerceEdges(value: unknown): ProjectEdge[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const row = item as Record<string, unknown>
    const source = asString(row.source)
    const target = asString(row.target)
    if (!source || !target) return []
    const edge: ProjectEdge = {
      id: asString(row.id) || newId(),
      source,
      target,
      polarity: row.polarity === 'negative' ? 'negative' : 'positive',
      lag: row.lag === 'short' || row.lag === 'long' || row.lag === 'medium' ? row.lag : 'medium',
      note: asString(row.note),
      origin: asOrigin(row.origin),
    }
    if (row.contested === true) edge.contested = true
    return [edge]
  })
}

function coerceScenarios(value: unknown): ProjectScenario[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const row = item as Record<string, unknown>
    const name = asString(row.name).trim()
    if (!name) return []
    return [
      {
        id: asString(row.id) || newId(),
        name,
        gist: asString(row.gist),
        pathway: asString(row.pathway),
        clientTest: asString(row.clientTest),
        assumptions: asLines(row.assumptions),
        drivers: coerceDrivers(row.drivers) ?? { ...NEUTRAL_DRIVERS },
        layers: coerceCla(row.layers),
        origin: asOrigin(row.origin),
      },
    ]
  })
}

function coerceOptions(value: unknown): ProjectOption[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const row = item as Record<string, unknown>
    const title = asString(row.title).trim()
    if (!title) return []
    return [
      {
        id: asString(row.id) || newId(),
        title,
        move: asString(row.move),
        holders: asString(row.holders),
        asks: asString(row.asks),
        watch: asString(row.watch),
        stop: asString(row.stop),
        origin: asOrigin(row.origin),
      },
    ]
  })
}

function coerceIndicators(value: unknown): ProjectIndicator[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const row = item as Record<string, unknown>
    const name = asString(row.name).trim()
    if (!name) return []
    return [
      {
        id: asString(row.id) || newId(),
        name,
        surprise: asString(row.surprise),
        where: asString(row.where),
        next: asString(row.next),
        origin: asOrigin(row.origin),
      },
    ]
  })
}

function coerceClaims(value: unknown): UserClaim[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return []
    const row = item as Record<string, unknown>
    const statement = asString(row.statement).trim()
    if (!statement) return []
    const structure = row.structure === 'stable' ? 'stable' : 'unstable'
    const confidence = row.confidence === 'low' || row.confidence === 'moderate' || row.confidence === 'high' ? row.confidence : null
    const outcome = ['open', 'borne-out', 'partial', 'not-borne-out', 'withdrawn'].includes(asString(row.outcome))
      ? (row.outcome as UserClaim['outcome'])
      : 'open'
    return [
      {
        id: asString(row.id) || newId(),
        statement,
        calledOn: asString(row.calledOn),
        horizon: asString(row.horizon),
        structure,
        confidence: structure === 'stable' ? confidence : null,
        outcome,
        outcomeNote: asString(row.outcomeNote),
        authorLabel: asString(row.authorLabel, 'Imported'),
        example: false as const,
      },
    ]
  })
}

function coerceNotes(value: unknown): Record<string, SignalInteraction> {
  if (!value || typeof value !== 'object') return {}
  const out: Record<string, SignalInteraction> = {}
  for (const [id, note] of Object.entries(value as Record<string, unknown>)) {
    if (!note || typeof note !== 'object') continue
    const row = note as Record<string, unknown>
    const comments = Array.isArray(row.comments)
      ? row.comments.flatMap((comment) => {
          if (!comment || typeof comment !== 'object') return []
          const item = comment as Record<string, unknown>
          const text = asString(item.text).trim()
          if (!text) return []
          return [{ id: asString(item.id) || newId(), author: asString(item.author, 'Note'), text, at: asString(item.at) }]
        })
      : []
    out[id] = { starred: Boolean(row.starred), dismissed: Boolean(row.dismissed), comments }
  }
  return out
}

function coerceHeld(value: unknown): Record<string, 'held' | 'parked'> {
  if (!value || typeof value !== 'object') return {}
  const out: Record<string, 'held' | 'parked'> = {}
  for (const [id, judgement] of Object.entries(value as Record<string, unknown>)) {
    if (judgement === 'held' || judgement === 'parked') out[id] = judgement
  }
  return out
}

function coerceDrivers(value: unknown): Drivers | null {
  if (!value || typeof value !== 'object') return null
  const row = value as Record<string, unknown>
  const keys = ['energy', 'pathways', 'fiscal', 'climate', 'trust'] as const
  if (!keys.every((key) => typeof row[key] === 'number')) return null
  return {
    energy: row.energy as number,
    pathways: row.pathways as number,
    fiscal: row.fiscal as number,
    climate: row.climate as number,
    trust: row.trust as number,
  }
}

function numberOr(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}
