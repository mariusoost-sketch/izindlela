import { EXAMPLE_CLAIMS } from '../data/claims'
import { activeProject, coerceProject, EXAMPLE_ID } from './projects'
import { stripSecrets } from './strip'
import type { ForesightProject, PublicDocument, UserClaim, WorkState } from '../types'

export type ProjectExport = {
  format: 'izindlela-project'
  version: 2
  exportedAt: string
  note: string
  project: ForesightProject
}

export type ImportResult = { kind: 'legacy'; document: PublicDocument } | { kind: 'project'; project: ForesightProject }

export function toPublicDocument(project: ForesightProject, state: Pick<WorkState, 'stealth' | 'region'>): PublicDocument {
  return {
    version: 1,
    stealth: state.stealth,
    region: state.region,
    signals: project.signalNotes,
    workshop: project.workshop,
    held: project.held,
    learningLog: project.learningLog,
    scenarioId: project.scenarioId,
    drivers: project.drivers,
    addedClaims: project.claims,
    locateAim: project.kind === 'example' ? project.gridAim : project.aim,
    locateScope: project.kind === 'example' ? project.gridScope : project.scope,
    lastSense: null,
  }
}

export function buildExport(state: WorkState, exportedAt = new Date().toISOString()): ProjectExport {
  const project = activeProject(state)
  if (!project) throw new Error('There is no project to export.')
  return stripSecrets({
    format: 'izindlela-project',
    version: 2,
    exportedAt,
    note: 'Izindlela project file. Share it with a tester. Model keys are never included. AI-drafted lines are evidence, not forecasts.',
    project,
  })
}

export function containsSecret(value: unknown): boolean {
  return JSON.stringify(value).includes('sk-test-secret')
}

export function parseImport(raw: unknown): ImportResult {
  if (!raw || typeof raw !== 'object') throw new Error('That file is not an Izindlela export.')
  const record = raw as Record<string, unknown>
  if (record.format === 'izindlela-project' || (record.version === 2 && record.project)) {
    if (record.version !== 2) throw new Error('This file is from a different version of the pilot.')
    const project = coerceProject(record.project, 'own')
    if (!project) throw new Error('The project file has no question.')
    if (project.id === EXAMPLE_ID) project.id = crypto.randomUUID()
    project.kind = 'own'
    return { kind: 'project', project }
  }
  const candidate = record.work && typeof record.work === 'object' ? record.work : record
  const doc = stripSecrets(candidate) as Partial<PublicDocument>
  if (doc.version !== 1) throw new Error('This file is from a different version of the pilot.')
  if (!doc.signals || typeof doc.signals !== 'object') throw new Error('The export has no signal record.')
  return {
    kind: 'legacy',
    document: {
      version: 1,
      stealth: Boolean(doc.stealth),
      region: typeof doc.region === 'string' ? doc.region : 'eu-frankfurt',
      signals: doc.signals,
      workshop: {
        mustBeTrue: doc.workshop?.mustBeTrue ?? '',
        dayInLife: doc.workshop?.dayInLife ?? '',
        underneath: doc.workshop?.underneath ?? '',
      },
      held: doc.held ?? {},
      learningLog: doc.learningLog ?? '',
      scenarioId: doc.scenarioId ?? 'mended',
      drivers: doc.drivers ?? null,
      addedClaims: Array.isArray(doc.addedClaims) ? (doc.addedClaims as UserClaim[]) : [],
      locateAim: doc.locateAim ?? null,
      locateScope: doc.locateScope ?? null,
      lastSense: doc.lastSense ?? null,
    },
  }
}

function csvCell(value: string): string {
  return `"${value.replaceAll('"', '""')}"`
}

function csv(rows: string[][]): string {
  return rows.map((row) => row.map(csvCell).join(',')).join('\n')
}

export function signalsCsv(project: ForesightProject): string {
  const rows = [['id', 'title', 'date', 'steep', 'cla', 'shock', 'starred', 'dismissed', 'comments', 'source', 'summary', 'origin']]
  for (const signal of project.signals) {
    const interaction = project.signalNotes[signal.id]
    const comments = interaction?.comments.map((comment) => `${comment.author}: ${comment.text}`).join(' | ') ?? ''
    rows.push([
      signal.id,
      signal.title,
      signal.date,
      signal.steep,
      signal.cla,
      signal.shock ? 'shock' : '',
      interaction?.starred ? 'yes' : 'no',
      interaction?.dismissed ? 'yes' : 'no',
      comments,
      signal.source,
      signal.summary,
      signal.origin,
    ])
  }
  return csv(rows)
}

export function claimsCsv(project: ForesightProject): string {
  const rows = [['id', 'statement', 'called', 'horizon', 'structure', 'confidence', 'outcome', 'author', 'example', 'note']]
  const claims = project.kind === 'example' ? [...EXAMPLE_CLAIMS, ...project.claims] : project.claims
  for (const claim of claims) {
    rows.push([
      claim.id,
      claim.statement,
      claim.calledOn,
      claim.horizon,
      claim.structure,
      claim.confidence ?? '',
      claim.outcome,
      claim.authorLabel,
      claim.example ? 'example' : 'recorded in this browser',
      claim.outcomeNote,
    ])
  }
  return csv(rows)
}

export function mapCsv(project: ForesightProject): string {
  const rows = [['kind', 'id', 'from', 'to', 'label', 'polarity', 'lag', 'contested', 'stability', 'note']]
  for (const node of project.nodes) {
    rows.push(['node', node.id, '', '', node.label, '', '', '', node.stability, node.summary])
  }
  for (const edge of project.edges) {
    rows.push(['edge', edge.id, edge.source, edge.target, '', edge.polarity, edge.lag, edge.contested ? 'yes' : 'no', '', edge.note])
  }
  return csv(rows)
}

export function download(filename: string, content: string, type: string): void {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function exportName(project: ForesightProject): string {
  const slug = project.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48)
  return `izindlela-${slug || 'project'}.json`
}
