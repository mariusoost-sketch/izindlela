import { coerceProject, EXAMPLE_ID, visibleProjects } from '../lib/projects'
import type { Session, WorkState } from '../types'

export const STORAGE_KEY = 'izindlela.v2'
const LEGACY_KEY = 'izindlela.v1'

export const DEFAULT_MODELS = {
  openai: 'gpt-4o-mini',
  anthropic: 'claude-3-5-haiku-latest',
  gemini: 'gemini-flash-latest',
  openrouter: 'openai/gpt-4o-mini',
  compatible: '',
} as const

export const REGIONS = [
  { id: 'eu-frankfurt', label: 'EU — Frankfurt (placeholder)' },
  { id: 'eu-ireland', label: 'EU — Ireland (placeholder)' },
  { id: 'af-cape-town', label: 'Africa — Cape Town (placeholder)' },
  { id: 'sovereign', label: 'Sovereign — client host (placeholder)' },
] as const

export function initialState(): WorkState {
  return {
    version: 2,
    session: null,
    stealth: false,
    region: 'eu-frankfurt',
    llm: { provider: 'gemini', model: DEFAULT_MODELS.gemini, baseUrl: '', key: '' },
    lastSense: null,
    activeId: '',
    projects: [],
  }
}

export function loadState(): WorkState {
  const fresh = initialState()
  try {
    const current = localStorage.getItem(STORAGE_KEY)
    if (current) return stateFromUnknown(JSON.parse(current)) ?? fresh
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy) return stateFromUnknown(JSON.parse(legacy)) ?? fresh
    return fresh
  } catch {
    return fresh
  }
}

export function stateFromUnknown(parsed: unknown): WorkState | null {
  if (!parsed || typeof parsed !== 'object') return null
  const record = parsed as Record<string, unknown>
  if (record.version === 2 && Array.isArray(record.projects)) return normalizeLibrary(record)
  if (record.version === 1) return migrateV1(record)
  return null
}

function sessionFrom(value: unknown): Session | null {
  if (!value || typeof value !== 'object') return null
  const session = value as Session
  if ((session.mode === 'demo' || session.mode === 'supabase') && typeof session.name === 'string' && typeof session.userId === 'string') {
    return session
  }
  return null
}

function llmFrom(value: unknown, fresh: WorkState['llm']): WorkState['llm'] {
  if (!value || typeof value !== 'object') return fresh
  const llm = value as Partial<WorkState['llm']>
  const provider = llm.provider && llm.provider in DEFAULT_MODELS ? llm.provider : fresh.provider
  return {
    provider,
    model: typeof llm.model === 'string' && llm.model.trim() ? llm.model : DEFAULT_MODELS[provider],
    baseUrl: typeof llm.baseUrl === 'string' ? llm.baseUrl : '',
    key: typeof llm.key === 'string' ? llm.key : '',
  }
}

function normalizeLibrary(record: Record<string, unknown>): WorkState {
  const fresh = initialState()
  const projects = visibleProjects(
    (record.projects as unknown[]).flatMap((item) => {
      const project = coerceProject(item, 'own')
      if (!project || project.id === EXAMPLE_ID || project.kind === 'example') return []
      return [{ ...project, kind: 'own' as const }]
    }),
  )
  const requested = typeof record.activeId === 'string' ? record.activeId : ''
  const activeId = projects.some((item) => item.id === requested) ? requested : (projects[0]?.id ?? '')
  return {
    version: 2,
    session: sessionFrom(record.session),
    stealth: Boolean(record.stealth),
    region: typeof record.region === 'string' ? record.region : fresh.region,
    llm: llmFrom(record.llm, fresh.llm),
    lastSense: senseFrom(record.lastSense),
    activeId,
    projects,
  }
}

function migrateV1(record: Record<string, unknown>): WorkState {
  const fresh = initialState()
  return {
    ...fresh,
    session: sessionFrom(record.session),
    stealth: Boolean(record.stealth),
    region: typeof record.region === 'string' ? record.region : fresh.region,
    llm: llmFrom(record.llm, fresh.llm),
    lastSense: senseFrom(record.lastSense),
    activeId: '',
    projects: [],
  }
}

function senseFrom(value: unknown): WorkState['lastSense'] {
  if (!value || typeof value !== 'object') return null
  const row = value as { at?: unknown; provider?: unknown; text?: unknown }
  if (typeof row.at !== 'string' || typeof row.provider !== 'string' || typeof row.text !== 'string') return null
  return { at: row.at, provider: row.provider, text: row.text }
}
