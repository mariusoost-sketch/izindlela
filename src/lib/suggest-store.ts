import type { DraftItem } from './projects'
import type { StageId } from '../types'

export type SuggestPhase = 'drafting' | 'ready' | 'raw' | 'error' | 'no-key'

export type SuggestRecord = {
  phase: SuggestPhase
  startedAt: number
  statusText: string
  model: string
  items: DraftItem[]
  raw: string
  error: string
  provider: string
}

const records = new Map<string, SuggestRecord>()
const running = new Set<string>()
const listeners = new Set<() => void>()

function slot(projectId: string, stage: StageId): string {
  return `${projectId}:${stage}`
}

function publish(): void {
  for (const listener of listeners) listener()
}

export function subscribeSuggest(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function readSuggest(projectId: string, stage: StageId): SuggestRecord | null {
  return records.get(slot(projectId, stage)) ?? null
}

export function isSuggesting(projectId: string, stage: StageId): boolean {
  return running.has(slot(projectId, stage))
}

function write(projectId: string, stage: StageId, record: SuggestRecord): void {
  records.set(slot(projectId, stage), record)
  publish()
}

export function clearSuggest(projectId: string, stage: StageId): void {
  records.delete(slot(projectId, stage))
  publish()
}

export function updateSuggestItems(projectId: string, stage: StageId, items: DraftItem[]): void {
  const current = records.get(slot(projectId, stage))
  if (!current) return
  write(projectId, stage, { ...current, items })
}

export function beginSuggest(
  projectId: string,
  stage: StageId,
  run: (report: (statusText: string) => void) => Promise<void>,
): void {
  const id = slot(projectId, stage)
  if (running.has(id)) return
  running.add(id)
  write(projectId, stage, {
    phase: 'drafting',
    startedAt: Date.now(),
    statusText: 'Starting…',
    model: '',
    items: [],
    raw: '',
    error: '',
    provider: '',
  })
  void run((statusText) => {
    const current = records.get(id)
    if (!current || current.phase !== 'drafting') return
    write(projectId, stage, { ...current, statusText })
  })
    .catch((error: unknown) => {
      const message = error instanceof Error ? error.message : 'The suggestion stopped before a reply arrived.'
      write(projectId, stage, {
        phase: 'error',
        startedAt: records.get(id)?.startedAt ?? Date.now(),
        statusText: '',
        model: '',
        items: [],
        raw: '',
        error: message,
        provider: '',
      })
    })
    .finally(() => {
      running.delete(id)
      publish()
    })
}

export function finishSuggest(projectId: string, stage: StageId, record: Omit<SuggestRecord, 'startedAt'> & { startedAt?: number }): void {
  const startedAt = record.startedAt ?? records.get(slot(projectId, stage))?.startedAt ?? Date.now()
  write(projectId, stage, { ...record, startedAt })
}
