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

export type ContentOrigin = 'example' | 'own' | 'ai'

export type ProjectSignal = {
  id: string
  title: string
  summary: string
  source: string
  date: string
  steep: Steep
  cla: ClaLayer
  shock?: boolean
  href?: string
  origin: ContentOrigin
}

export type ProjectNode = {
  id: string
  label: string
  steep: Steep
  cla: ClaLayer
  shock?: boolean
  stability: Stability
  x: number
  y: number
  summary: string
  assumptions: string[]
  sources: string[]
  series?: string[]
  probability?: string
  worldview?: string
  myth?: string
  origin: ContentOrigin
}

export type ProjectEdge = {
  id: string
  source: string
  target: string
  polarity: 'positive' | 'negative'
  lag: 'short' | 'medium' | 'long'
  contested?: boolean
  note: string
  origin: ContentOrigin
}

export type ProjectScenario = {
  id: string
  name: string
  gist: string
  pathway: string
  clientTest: string
  assumptions: string[]
  drivers: Drivers
  layers: { id: ClaLayer; text: string }[]
  origin: ContentOrigin
}

export type ProjectOption = {
  id: string
  title: string
  move: string
  holders: string
  asks: string
  watch: string
  stop: string
  origin: ContentOrigin
}

export type ProjectIndicator = {
  id: string
  name: string
  surprise: string
  where: string
  next: string
  origin: ContentOrigin
}

export type PlacementSource = 'stated' | 'heuristic' | 'model'

export type ForesightProject = {
  id: string
  kind: 'example' | 'own'
  title: string
  question: string
  context: string
  client: string
  horizon: string
  waypoint: string
  country: string
  scope: ScopeId
  aim: AimId
  placementSource: PlacementSource
  goodLooksLike: string
  boundariesIn: string[]
  boundariesOut: string[]
  actors: string[]
  cla: { id: ClaLayer; text: string }[]
  signals: ProjectSignal[]
  nodes: ProjectNode[]
  edges: ProjectEdge[]
  scenarios: ProjectScenario[]
  options: ProjectOption[]
  indicators: ProjectIndicator[]
  workshop: Workshop
  held: Record<string, Judgement>
  learningLog: string
  scenarioId: string
  drivers: Drivers | null
  claims: UserClaim[]
  signalNotes: Record<string, SignalInteraction>
  gridAim: AimId | null
  gridScope: ScopeId | null
}

export type WorkState = {
  version: 2
  session: Session | null
  stealth: boolean
  region: string
  llm: LlmSettings
  lastSense: SenseResult | null
  activeId: string
  projects: ForesightProject[]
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
