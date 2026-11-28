export const DRIVER_IDS = ['energy', 'pathways', 'fiscal', 'climate', 'trust'] as const

export type DriverId = (typeof DRIVER_IDS)[number]

export type Drivers = Record<DriverId, number>

export type Steep = 'social' | 'technological' | 'economic' | 'environmental' | 'political'

export type ClaLayer = 'litany' | 'systemic' | 'worldview' | 'myth'

export type ScopeId = 'organisation' | 'sector' | 'national' | 'regional'

export type AimId = 'orient' | 'anticipate' | 'choose' | 'transform'

export type StageId = 'locate' | 'frame' | 'scan' | 'map' | 'explore' | 'envision' | 'design' | 'adapt'

export type StageState = 'Settled' | 'In progress' | 'Ready for the room'

export type Stability = 'stable' | 'contested' | 'emergent'

export type ProviderId = 'openai' | 'anthropic' | 'gemini' | 'openrouter' | 'compatible'

export type Structure = 'stable' | 'unstable'

export type Confidence = 'low' | 'moderate' | 'high'

export type Outcome = 'open' | 'borne-out' | 'partial' | 'not-borne-out' | 'withdrawn'

export type Comment = {
  id: string
  author: string
  text: string
  at: string
  example?: boolean
}

export type SignalInteraction = {
  starred: boolean
  dismissed: boolean
  comments: Comment[]
}

export type Workshop = {
  mustBeTrue: string
  dayInLife: string
  underneath: string
}

export type Judgement = 'held' | 'parked'

export type UserClaim = {
  id: string
  statement: string
  calledOn: string
  horizon: string
  structure: Structure
  confidence: Confidence | null
  outcome: Outcome
  outcomeNote: string
  authorLabel: string
  example: false
}

export type Session = {
  mode: 'demo' | 'supabase'
  name: string
  userId: string
}

export type LlmSettings = {
  provider: ProviderId
  model: string
  baseUrl: string
  key: string
}

export type SenseResult = {
  at: string
  provider: string
  text: string
}

export type WorkState = {
  version: 1
  session: Session | null
  stealth: boolean
  region: string
  llm: LlmSettings
  signals: Record<string, SignalInteraction>
  workshop: Workshop
  held: Record<string, Judgement>
  learningLog: string
  scenarioId: string
  drivers: Drivers | null
  addedClaims: UserClaim[]
  locateAim: AimId | null
  locateScope: ScopeId | null
  lastSense: SenseResult | null
}

export type PublicDocument = {
  version: 1
  stealth: boolean
  region: string
  signals: Record<string, SignalInteraction>
  workshop: Workshop
  held: Record<string, Judgement>
  learningLog: string
  scenarioId: string
  drivers: Drivers | null
  addedClaims: UserClaim[]
  locateAim: AimId | null
  locateScope: ScopeId | null
  lastSense: SenseResult | null
}
