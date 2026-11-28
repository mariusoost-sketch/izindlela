import type { AimId, ClaLayer, ScopeId } from '../types'

export const PROJECT = {
  id: 'sa-2040',
  title: 'South Africa 2040: inclusive growth pathways',
  client: 'Example client — a national planning roundtable. This is not a real engagement.',
  question:
    'What would have to be true, between now and 2040, for South Africa to widen decent work and shared prosperity without exhausting its social compact or its ecological base?',
  horizon: '2026 to 2040',
  waypoint: '2030',
  scope: 'national' as ScopeId,
  aim: 'transform' as AimId,
  goodLooksLike:
    'A society in which young people can see a credible path into decent work, public institutions are trusted enough to hold a long transition, and gains are not bought by stripping the future.',
}

export const SCOPES: { id: ScopeId; label: string }[] = [
  { id: 'organisation', label: 'Organisation' },
  { id: 'sector', label: 'Sector' },
  { id: 'national', label: 'National' },
  { id: 'regional', label: 'Regional' },
]

export const AIMS: { id: AimId; label: string; hint: string }[] = [
  { id: 'transform', label: 'Transform', hint: 'Shift the system toward a preferred future' },
  { id: 'choose', label: 'Choose', hint: 'Inform a decision that has to be taken' },
  { id: 'anticipate', label: 'Anticipate', hint: 'Prepare for plausible change' },
  { id: 'orient', label: 'Orient', hint: 'Understand the present system' },
]

export const GRID: Record<AimId, Record<ScopeId, string>> = {
  transform: {
    organisation:
      'An organisation trying to change what it is, not only what it ships. Inclusive Prosperity stays off. This is not a developmental transformation of a society.',
    sector:
      'A whole sector pointed at a different logic, such as energy, food or finance. Inclusive Prosperity stays off unless the client has defined a developmental transformation and the society is the system.',
    national:
      'This project lives here. The system is the country, and the aim is a preferred future. Because the client has framed a transformational development task, Inclusive Prosperity may be used as a reading of their own sentence. It does not replace their words.',
    regional:
      'A region as the system to be shifted. SADC and the continent are context for this project. They are not its unit of analysis.',
  },
  choose: {
    organisation: 'A firm or a department with a decision on the table and a date beside it.',
    sector:
      'In frame, not the centre. Energy investment and skills funding are real choices inside the national transformation. They are not the project.',
    national: 'A budget, a bill or a compact, with options to be judged. This project is wider than one decision.',
    regional: 'A regional bargain to be signed or left. Context, not the centre.',
  },
  anticipate: {
    organisation: 'An organisation preparing for plausible change in its own environment.',
    sector: 'A sector watching how change could arrive, before it has to choose.',
    national:
      'In frame as a posture: what could happen to the country. The aim of this project goes further, toward a preferred future.',
    regional: 'Regional anticipation. Useful context for shocks that do not stop at a border.',
  },
  orient: {
    organisation: 'Making sense of an organisation as it is, before any future is discussed.',
    sector: 'A portrait of a sector now. Necessary homework. Not this project’s home.',
    national: 'Understanding South Africa as a system in the present. The project passes through here.',
    regional: 'A present-tense reading of the region. Context.',
  },
}

export const IN_FRAME: { scope: ScopeId; aim: AimId; label: string }[] = [
  { scope: 'sector', aim: 'choose', label: 'In frame' },
  { scope: 'national', aim: 'anticipate', label: 'In frame' },
]

export const BOUNDARIES = {
  in: [
    'The Republic of South Africa as the system',
    'Work, especially first work for young people',
    'Energy reliability, and the transition in coal regions',
    'Schooling and mid-level skills as a route into work',
    'The fiscal constraint',
    'Trust, safety, and the social compact',
    'Climate and water as conditions the pathway has to live inside',
  ],
  out: [
    'Party campaign strategy',
    'A single firm’s competitive plan',
    'Provincial detail, except where a place changes the national pathway',
    'The rest of SADC as the unit of analysis',
  ],
}

export const ACTORS = [
  'Young people seeking a first livelihood',
  'Households',
  'Township and informal enterprise',
  'Employers',
  'Schools and colleges',
  'National departments, metros, and the power utility',
  'Unions and community organisations',
  'The fiscal authorities, as the constraint on what can be promised',
]

export const CLA_FRAME: { id: ClaLayer; text: string }[] = [
  {
    id: 'litany',
    text: 'The public conversation is unemployment, the lights, corruption, and the cost of living. The numbers are argued. The mood is that the country is stuck.',
  },
  {
    id: 'systemic',
    text: 'Work is produced, or not, by the school-to-work pipeline, the reliability of network industries, the fiscal room to fund a transition, spatial form, and safety. Averages hide enclaves.',
  },
  {
    id: 'worldview',
    text: 'Two theories share the room. One says growth comes first and inclusion follows. The other says exclusion is why growth stays thin. A third, quieter, says the state cannot be the instrument of either.',
  },
  {
    id: 'myth',
    text: 'The rainbow, as a promise still owed. And the counter-story: each household for itself, because the promise did not arrive.',
  },
]

export const PROSPERITY = [
  {
    name: 'Livelihoods',
    text: 'Decent work reaches people who are outside the formal core.',
  },
  {
    name: 'Voice',
    text: 'The people who live the outcome can shape the bargain.',
  },
  {
    name: 'Fairness',
    text: 'The gains are not captured by an enclave.',
  },
  {
    name: 'Ecological viability',
    text: 'The transition does not spend the water, the air, and the climate.',
  },
  {
    name: 'Institutional trust',
    text: 'The state and its partners can keep a promise over a decade.',
  },
]

export const CHARTER = [
  'Agents sense. People judge.',
  'A probability is shown only where the causal structure is stable.',
  'Agent output is labelled as evidence.',
  'What good looks like is defined by the client. Inclusive Prosperity is a lens for transformational development only, and only in service of the client’s sentence.',
]
