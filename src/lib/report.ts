import { CHARTER } from '../data/project'
import { STAGES } from '../data/stages'
import { CLA_LABEL, STEEP_LABEL } from './labels'
import { placementLine } from './placement'
import type { ForesightProject, StageId } from '../types'

export type ReportLength = 'insight' | 'briefing' | 'full'

export type ReportSection = {
  id: string
  heading: string
  paragraphs: string[]
  bullets: string[]
  emptyTo?: string
  pageBreak?: boolean
}

export type ReportDocument = {
  length: ReportLength
  title: string
  question: string
  date: string
  sections: ReportSection[]
}

const FOOTER = '© Marius Oosthuizen · Izindlela · Event Horizon method'

export function reportFooter(): string {
  return FOOTER
}

export function composeReport(project: ForesightProject, length: ReportLength, date: string): ReportDocument {
  const sections = length === 'insight' ? insight(project) : length === 'briefing' ? briefing(project) : full(project)
  return { length, title: project.title || 'Untitled project', question: project.question, date, sections }
}

function insight(project: ForesightProject): ReportSection[] {
  return [
    {
      id: 'upshot',
      heading: 'Upshot',
      paragraphs: [upshot(project)],
      bullets: [],
    },
  ]
}

function upshot(project: ForesightProject): string {
  const sentences: string[] = []
  if (project.goodLooksLike.trim()) sentences.push(`What good looks like: ${project.goodLooksLike.trim()}`)
  const forces = project.nodes.map((node) => node.label).filter(Boolean)
  if (forces.length) sentences.push(`The forces in view are ${list(forces.slice(0, 5))}.`)
  const paths = project.scenarios.map((item) => item.name).filter(Boolean)
  if (paths.length) sentences.push(`The pathways named so far are ${list(paths)}.`)
  const options = project.options.map((item) => item.title).filter(Boolean)
  if (options.length) sentences.push(`Options on the table, none recommended: ${list(options)}.`)
  const watch = project.indicators.map((item) => item.name).filter(Boolean)
  if (watch.length) sentences.push(`Watch ${list(watch)}.`)
  if (!sentences.length) {
    return 'The question is open. The stages after it have not been worked on yet, so this upshot has nothing further to add.'
  }
  return sentences.join(' ')
}

function briefing(project: ForesightProject): ReportSection[] {
  return [
    framing(project),
    context(project),
    signals(project, 5),
    forces(project, 8),
    scenarios(project, false),
    envisioned(project),
    options(project),
    indicators(project),
  ]
}

function full(project: ForesightProject): ReportSection[] {
  return [
    framing(project),
    context(project, true),
    actors(project),
    layers(project),
    signals(project, Infinity),
    forces(project, Infinity),
    scenarios(project, true),
    envisioned(project),
    options(project),
    indicators(project),
    claims(project),
    learning(project),
    methods(project),
  ]
}

function framing(project: ForesightProject): ReportSection {
  const paragraphs = [project.question.trim() || 'No question has been written.']
  if (project.goodLooksLike.trim()) paragraphs.push(project.goodLooksLike.trim())
  if (project.horizon.trim()) paragraphs.push(`Horizon: ${project.horizon.trim()}${project.waypoint.trim() ? `. Waypoint: ${project.waypoint.trim()}` : ''}.`)
  return { id: 'framing', heading: 'The question', paragraphs, bullets: [], emptyTo: paragraphs.length ? undefined : stagePath('locate') }
}

function context(project: ForesightProject, all = false): ReportSection {
  const paragraphs: string[] = []
  if (project.context.trim()) paragraphs.push(project.context.trim())
  const inside = clean(project.boundariesIn)
  const outside = clean(project.boundariesOut)
  const bullets = [
    ...inside.slice(0, all ? inside.length : 6).map((line) => `Inside: ${line}`),
    ...outside.slice(0, all ? outside.length : 4).map((line) => `Outside: ${line}`),
  ]
  return section('context', 'Context and boundaries', paragraphs, bullets, 'frame', !paragraphs.length && !bullets.length)
}

function actors(project: ForesightProject): ReportSection {
  const bullets = clean(project.actors)
  return section('actors', 'Who is in the system', [], bullets, 'frame', !bullets.length)
}

function layers(project: ForesightProject): ReportSection {
  const bullets = project.cla.filter((layer) => layer.text.trim()).map((layer) => `${CLA_LABEL[layer.id]}: ${layer.text.trim()}`)
  return section('layers', 'Four depths', [], bullets, 'frame', !bullets.length)
}

function signals(project: ForesightProject, limit: number): ReportSection {
  const rows = orderedSignals(project).slice(0, limit)
  const bullets = rows.map((signal) => {
    const tags = [STEEP_LABEL[signal.steep], CLA_LABEL[signal.cla], signal.origin === 'ai' ? 'AI-drafted evidence' : ''].filter(Boolean).join(' · ')
    const source = signal.source ? ` Source: ${signal.source}.` : ''
    return `${signal.title}. ${signal.summary}${source} (${tags})`
  })
  return section('signals', 'Signals', [], bullets, 'scan', !bullets.length)
}

function forces(project: ForesightProject, limit: number): ReportSection {
  const nodes = project.nodes.slice(0, limit)
  const edges = project.edges.slice(0, limit)
  const bullets = [
    ...nodes.map((node) => `${node.label}. ${node.summary}`.trim()),
    ...edges.map((edge) => {
      const from = project.nodes.find((node) => node.id === edge.source)?.label || edge.source
      const to = project.nodes.find((node) => node.id === edge.target)?.label || edge.target
      return `${from} → ${to} (${edge.polarity}, ${edge.lag}). ${edge.note}`.trim()
    }),
  ]
  return section('forces', 'Forces and links', [], bullets, 'map', !bullets.length)
}

function scenarios(project: ForesightProject, withAssumptions: boolean): ReportSection {
  const bullets = project.scenarios.flatMap((scenario) => {
    const logic = scenario.gist || scenario.pathway
    const lines = [`${scenario.name}. ${logic}`.trim()]
    if (withAssumptions) lines.push(...scenario.assumptions.filter(Boolean).map((item) => `Assumption: ${item}`))
    return lines
  })
  const assumptions = withAssumptions ? project.nodes.flatMap((node) => node.assumptions.filter(Boolean).map((item) => `Assumption, ${node.label}: ${item}`)) : []
  return section('scenarios', withAssumptions ? 'Scenarios and assumptions' : 'Scenarios', [], [...bullets, ...assumptions], 'explore', !bullets.length && !assumptions.length)
}

function envisioned(project: ForesightProject): ReportSection {
  const bullets = [
    project.workshop.mustBeTrue.trim() ? `Must be true: ${project.workshop.mustBeTrue.trim()}` : '',
    project.workshop.dayInLife.trim() ? `A day in the life: ${project.workshop.dayInLife.trim()}` : '',
    project.workshop.underneath.trim() ? `Underneath: ${project.workshop.underneath.trim()}` : '',
  ].filter(Boolean)
  return section('envision', 'Envisioned future', [], bullets, 'envision', !bullets.length)
}

function options(project: ForesightProject): ReportSection {
  const bullets = project.options.map((option) => `${option.title}. ${option.move}${option.watch ? ` Watch: ${option.watch}.` : ''}`.trim())
  const paragraphs = bullets.length ? ['None of these options is recommended. People judge.'] : []
  return section('options', 'Options', paragraphs, bullets, 'design', !bullets.length)
}

function indicators(project: ForesightProject): ReportSection {
  const bullets = project.indicators.map((item) => `${item.name}. Would surprise us if ${item.surprise}${item.where ? ` Read it in ${item.where}.` : ''}`.trim())
  return section('indicators', 'What to watch', [], bullets, 'adapt', !bullets.length)
}

function claims(project: ForesightProject): ReportSection {
  const bullets = project.claims.map((claim) => {
    const confidence = claim.confidence ? `, ${claim.confidence}` : ''
    return `${claim.statement} (${claim.structure}${confidence}, ${claim.outcome}). ${claim.outcomeNote}`.trim()
  })
  return section('claims', 'Claims ledger', [], bullets, 'adapt', !bullets.length)
}

function learning(project: ForesightProject): ReportSection {
  const paragraphs = project.learningLog.trim() ? [project.learningLog.trim()] : []
  return section('learning', 'Learning log', paragraphs, [], 'adapt', !paragraphs.length)
}

function methods(project: ForesightProject): ReportSection {
  const cycle = STAGES.map((stage) => stage.name).join(', ')
  return {
    id: 'methods',
    heading: 'Methods note',
    paragraphs: [
      `This study follows the Event Horizon cycle: ${cycle}. ${CHARTER.join(' ')} The work does not offer point predictions. Agents sense and stress-test. People judge and envision.`,
      `${placementLine(project.scope, project.aim)} That reading was used inside the prompts. It is not a finding and it was not chosen from a grid.`,
    ],
    bullets: [],
    pageBreak: true,
  }
}

function section(id: string, heading: string, paragraphs: string[], bullets: string[], stage: StageId, empty: boolean): ReportSection {
  return { id, heading, paragraphs, bullets, emptyTo: empty ? stagePath(stage) : undefined, pageBreak: id === 'signals' || id === 'scenarios' || id === 'methods' }
}

function stagePath(stage: StageId): string {
  return STAGES.find((item) => item.id === stage)?.path ?? '/project'
}

function orderedSignals(project: ForesightProject) {
  const visible = project.signals.filter((signal) => !project.signalNotes[signal.id]?.dismissed)
  const starred = visible.filter((signal) => project.signalNotes[signal.id]?.starred)
  const rest = visible.filter((signal) => !project.signalNotes[signal.id]?.starred)
  return [...starred, ...rest]
}

function clean(lines: string[]): string[] {
  return lines.map((line) => line.trim()).filter(Boolean)
}

function list(items: string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

export function reportMarkdown(document: ReportDocument, narrative = ''): string {
  const lines = [`# ${document.title}`, '', document.question, '', `_${document.date}_`, '']
  if (narrative.trim()) {
    lines.push('## AI-drafted upshot', '', narrative.trim(), '', '_AI-drafted. Not a forecast. People judge._', '')
  }
  for (const section of document.sections) {
    lines.push(`## ${section.heading}`, '')
    if (section.emptyTo && !section.paragraphs.length && !section.bullets.length) {
      lines.push('_Not yet worked on._', '')
      continue
    }
    for (const paragraph of section.paragraphs) lines.push(paragraph, '')
    for (const bullet of section.bullets) lines.push(`- ${bullet}`)
    if (section.bullets.length) lines.push('')
  }
  lines.push('---', '', FOOTER, '', `${document.title} · ${document.date}`)
  return lines.join('\n').replace(/\n{3,}/g, '\n\n')
}

export function reportHtml(document: ReportDocument, narrative = ''): string {
  const body = [
    `<h1>${escapeHtml(document.title)}</h1>`,
    `<p>${escapeHtml(document.question)}</p>`,
    `<p><em>${escapeHtml(document.date)}</em></p>`,
  ]
  if (narrative.trim()) {
    body.push('<h2>AI-drafted upshot</h2>', `<p>${escapeHtml(narrative.trim())}</p>`, '<p><em>AI-drafted. Not a forecast. People judge.</em></p>')
  }
  for (const section of document.sections) {
    body.push(`<h2>${escapeHtml(section.heading)}</h2>`)
    if (section.emptyTo && !section.paragraphs.length && !section.bullets.length) {
      body.push('<p><em>Not yet worked on.</em></p>')
      continue
    }
    for (const paragraph of section.paragraphs) body.push(`<p>${escapeHtml(paragraph)}</p>`)
    if (section.bullets.length) body.push(`<ul>${section.bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`)
  }
  body.push(`<p>${escapeHtml(FOOTER)}</p>`, `<p>${escapeHtml(document.title)} · ${escapeHtml(document.date)}</p>`)
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(document.title)}</title></head><body>${body.join('')}</body></html>`
}

function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export function narrativePrompt(length: ReportLength, document: ReportDocument): string {
  const span = length === 'insight' ? 'one paragraph' : length === 'briefing' ? 'two or three short paragraphs' : 'an executive summary of about half a page'
  return [
    'Write the upshot of this foresight report.',
    `Length: ${span}.`,
    'Use only the project content below. Do not invent a fact, a figure, a source, or a name that is not written there.',
    'If a stage has not been worked on, say so. Do not recommend an option. Do not assign a probability. Do not write the words AI-drafted evidence.',
    'Reply with JSON only: {"prose":"..."}',
    '',
    reportMarkdown(document),
  ].join('\n')
}

export function parseNarrative(text: string): string {
  const stripped = text.replace(/```(?:json)?/gi, '').trim()
  try {
    const parsed = JSON.parse(stripped) as unknown
    if (typeof parsed === 'string') return parsed.trim()
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const record = parsed as Record<string, unknown>
      for (const key of ['prose', 'upshot', 'summary', 'text']) {
        if (typeof record[key] === 'string' && record[key].trim()) return record[key].trim()
      }
    }
  } catch {
    return stripped
  }
  return stripped
}
