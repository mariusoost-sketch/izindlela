import type { Comment, SignalInteraction, WorkState } from '../types'

export const STORAGE_KEY = 'izindlela.v1'

export const DEFAULT_MODELS = {
  openai: 'gpt-4o-mini',
  anthropic: 'claude-3-5-haiku-latest',
  gemini: 'gemini-2.0-flash',
  openrouter: 'openai/gpt-4o-mini',
  compatible: '',
} as const

export const REGIONS = [
  { id: 'eu-frankfurt', label: 'EU — Frankfurt (placeholder)' },
  { id: 'eu-ireland', label: 'EU — Ireland (placeholder)' },
  { id: 'af-cape-town', label: 'Africa — Cape Town (placeholder)' },
  { id: 'sovereign', label: 'Sovereign — client host (placeholder)' },
] as const

const EXAMPLE_COMMENT: Comment = {
  id: 'example-comment',
  author: 'Example note',
  text: 'Two growth stories in one room is the frame conflict this project has to keep visible. I would not collapse them into a single slogan.',
  at: '2026-11-20',
  example: true,
}

export function seedInteractions(): Record<string, SignalInteraction> {
  return {
    'sig-stories': {
      starred: true,
      dismissed: false,
      comments: [EXAMPLE_COMMENT],
    },
  }
}

export function initialState(): WorkState {
  return {
    version: 1,
    session: null,
    stealth: false,
    region: 'eu-frankfurt',
    llm: { provider: 'openai', model: DEFAULT_MODELS.openai, baseUrl: '', key: '' },
    signals: seedInteractions(),
    workshop: { mustBeTrue: '', dayInLife: '', underneath: '' },
    held: {},
    learningLog: '',
    scenarioId: 'mended',
    drivers: null,
    addedClaims: [],
    locateAim: null,
    locateScope: null,
    lastSense: null,
  }
}

export function loadState(): WorkState {
  const fresh = initialState()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return fresh
    const parsed = JSON.parse(raw) as Partial<WorkState>
    if (parsed.version !== 1) return fresh
    const session = parsed.session
    const validSession =
      session &&
      (session.mode === 'demo' || session.mode === 'supabase') &&
      typeof session.name === 'string' &&
      typeof session.userId === 'string'
        ? session
        : null
    return {
      ...fresh,
      ...parsed,
      session: validSession,
      llm: {
        ...fresh.llm,
        ...parsed.llm,
        key: typeof parsed.llm?.key === 'string' ? parsed.llm.key : '',
      },
      workshop: { ...fresh.workshop, ...parsed.workshop },
      signals: { ...fresh.signals, ...parsed.signals },
      held: parsed.held ?? {},
      addedClaims: Array.isArray(parsed.addedClaims) ? parsed.addedClaims : [],
    }
  } catch {
    return fresh
  }
}
