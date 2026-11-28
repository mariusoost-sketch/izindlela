import { EXAMPLE_CLAIMS } from '../data/claims'
import { MAP_EDGES, MAP_NODES } from '../data/system'
import { EXAMPLE_SIGNALS } from '../data/signals'
import type { PublicDocument, UserClaim, WorkState } from '../types'

export type ExportBundle = {
  exportedAt: string
  example: true
  note: string
  projectId: string
  work: PublicDocument
}

const SECRET_KEYS = new Set(['key', 'apiKey', 'api_key', 'token', 'password', 'secret'])

export function toPublicDocument(state: WorkState): PublicDocument {
  return {
    version: 1,
    stealth: state.stealth,
    region: state.region,
    signals: state.signals,
    workshop: state.workshop,
    held: state.held,
    learningLog: state.learningLog,
    scenarioId: state.scenarioId,
    drivers: state.drivers,
    addedClaims: state.addedClaims,
    locateAim: state.locateAim,
    locateScope: state.locateScope,
    lastSense: state.lastSense,
  }
}

export function buildExport(state: WorkState, exportedAt = new Date().toISOString()): ExportBundle {
  return {
    exportedAt,
    example: true,
    note: 'Izindlela pilot export. Example project South Africa 2040. Model keys are never included.',
    projectId: 'sa-2040',
    work: toPublicDocument(state),
  }
}

export function containsSecret(value: unknown): boolean {
  return JSON.stringify(value).includes('sk-test-secret')
}

export function stripSecrets<T>(value: T): T {
  return walk(value) as T
}

function walk(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => walk(item))
  if (!value || typeof value !== 'object') return value
  const out: Record<string, unknown> = {}
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (SECRET_KEYS.has(key)) continue
    out[key] = walk(item)
  }
  return out
}

export function parseImport(raw: unknown): PublicDocument {
  if (!raw || typeof raw !== 'object') throw new Error('That file is not an Izindlela export.')
  const record = raw as Record<string, unknown>
  const candidate = record.work && typeof record.work === 'object' ? record.work : record
  const doc = stripSecrets(candidate) as Partial<PublicDocument>
  if (doc.version !== 1) throw new Error('This file is from a different version of the pilot.')
  if (!doc.signals || typeof doc.signals !== 'object') throw new Error('The export has no signal record.')
  return {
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
  }
}

function csvCell(value: string): string {
  return `"${value.replaceAll('"', '""')}"`
}

function csv(rows: string[][]): string {
  return rows.map((row) => row.map(csvCell).join(',')).join('\n')
}

export function signalsCsv(state: WorkState): string {
  const rows = [['id', 'title', 'date', 'steep', 'cla', 'shock', 'starred', 'dismissed', 'comments', 'source', 'summary']]
  for (const signal of EXAMPLE_SIGNALS) {
    const interaction = state.signals[signal.id]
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
    ])
  }
  return csv(rows)
}

export function claimsCsv(state: WorkState): string {
  const rows = [['id', 'statement', 'called', 'horizon', 'structure', 'confidence', 'outcome', 'author', 'example', 'note']]
  for (const claim of [...EXAMPLE_CLAIMS, ...state.addedClaims]) {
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

export function mapCsv(): string {
  const rows = [['kind', 'id', 'from', 'to', 'label', 'polarity', 'lag', 'contested', 'stability', 'note']]
  for (const node of MAP_NODES) {
    rows.push(['node', node.id, '', '', node.label, '', '', '', node.stability, node.summary])
  }
  for (const edge of MAP_EDGES) {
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
