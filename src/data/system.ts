import type { ClaLayer, Stability, Steep } from '../types'

export type MapNode = {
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
}

export type MapEdge = {
  id: string
  source: string
  target: string
  polarity: 'positive' | 'negative'
  lag: 'short' | 'medium' | 'long'
  contested?: boolean
  note: string
}

export const MAP_NODES: MapNode[] = [
  {
    id: 'cohort',
    label: 'Youth cohort pressure',
    steep: 'social',
    cla: 'systemic',
    stability: 'stable',
    x: 120,
    y: 70,
    summary:
      'The size of the cohort that will seek first work in the early 2030s is largely already determined. Pressure on first jobs is a structural fact. Absorption into decent work is not.',
    assumptions: [
      'Migration can change the count at the margin and does not remove the pressure.',
      '“Large” here is a direction. This pilot does not store a headcount.',
    ],
    sources: [
      'United Nations, World Population Prospects — confirm the count there before citing one.',
      'Statistics South Africa, mid-year population estimates.',
    ],
    probability:
      'It is very likely that a large cohort will be seeking first work through the early 2030s. That is a directional probability, not a computed percentage. Whether they find decent work is a different claim, and no probability is given for it.',
  },
  {
    id: 'climate',
    label: 'Climate and water stress',
    steep: 'environmental',
    cla: 'litany',
    shock: true,
    stability: 'contested',
    x: 400,
    y: 90,
    summary:
      'Flood and drought are already fiscal and municipal events. The direction of pressure is robust. The timing and the size of particular shocks are not stable enough for a probability.',
    assumptions: ['National averages hide places that are already at a limit.', 'A shock spends money and attention that a transition also needs.'],
    sources: ['Official disaster declarations', 'Municipal water restriction notices', 'IPCC regional assessments, for the direction of risk'],
  },
  {
    id: 'fiscal',
    label: 'Fiscal room',
    steep: 'economic',
    cla: 'systemic',
    stability: 'contested',
    x: 690,
    y: 60,
    summary:
      'The budget can fund a long transition only by choosing against other claims. Debt-service, wages and interest are already in the room before a new promise is made.',
    assumptions: ['Room is political as well as arithmetic.', 'A single good year of revenue does not make a decade of promises credible.'],
    sources: ['National budget reviews', 'South African Reserve Bank, public reviews of the fiscal position'],
  },
  {
    id: 'energy',
    label: 'Energy reliability',
    steep: 'economic',
    cla: 'systemic',
    stability: 'contested',
    x: 980,
    y: 80,
    summary:
      'The question for growth is whether households and firms can plan a week, not whether a connection exists on paper. Access and reliability are different variables.',
    assumptions: ['Memory of interruption continues to shape investment after the worst years.', 'New generation changes reliability only once it is on the grid and maintained.'],
    sources: ['Eskom public system reports', 'NERSA', 'World Bank access series, read with the access-is-not-reliability warning'],
    series: ['EG.ELC.ACCS.ZS'],
  },
  {
    id: 'safety',
    label: 'Safety',
    steep: 'social',
    cla: 'litany',
    shock: true,
    stability: 'contested',
    x: 100,
    y: 250,
    summary:
      'Violence, fear and extortion change which schools are attended, which sites get built, and which enterprises stay open. It is a daily condition, not a backdrop.',
    assumptions: ['Reported crime and lived fear are related and not identical.', 'A national average hides hotspots that dominate a local economy.'],
    sources: ['South African Police Service statistics', 'Industry testimony on site extortion, treated as testimony'],
  },
  {
    id: 'school',
    label: 'School-to-work quality',
    steep: 'social',
    cla: 'systemic',
    stability: 'contested',
    x: 390,
    y: 230,
    summary:
      'The bridge from school into a first decent job is the central social mechanism of this project. Years in school are not the same thing as a route someone can trust.',
    assumptions: ['Quality and completion matter more, for this question, than a single enrolment rate.', 'Spatial form decides which schools can reach which jobs.'],
    sources: ['Department of Basic Education, systemic reports', 'Statistics South Africa, Quarterly Labour Force Survey'],
  },
  {
    id: 'skills',
    label: 'Mid-level skills',
    steep: 'social',
    cla: 'systemic',
    stability: 'contested',
    x: 670,
    y: 260,
    summary:
      'Colleges and employers do not yet share a mid-skill route that is trusted at both ends. A larger college can leave the bridge unrepaired.',
    assumptions: ['Employer trust is part of the system, not an attitude to be scolded.', 'Public employment can be a bridge or a holding pen. The difference is the next step.'],
    sources: ['Department of Higher Education and Training publications', 'Sector education and training authority reports'],
  },
  {
    id: 'freight',
    label: 'Freight and ports',
    steep: 'economic',
    cla: 'systemic',
    stability: 'contested',
    x: 990,
    y: 240,
    summary:
      'Unreliable rail and ports act as a quiet tax on mines, farms and factories. The loss often appears as investment that never starts.',
    assumptions: ['Export logistics and township economies are linked through jobs and the fiscal take, not only through headlines.', 'Recovery is a maintenance and a governance question.'],
    sources: ['Transnet public reporting', 'South African Reserve Bank reviews'],
  },
  {
    id: 'inequality',
    label: 'Inequality and exclusion',
    steep: 'social',
    cla: 'systemic',
    stability: 'contested',
    x: 110,
    y: 430,
    summary:
      'South Africa’s inequality is high and durable. It shapes who can wait for a better job, who can start an enterprise, and who believes a national story.',
    assumptions: ['The Gini is a thin summary of a spatial and racial structure.', 'A falling Gini is not, by itself, the client’s test of shared prosperity.'],
    sources: ['World Bank, Gini and national poverty series', 'Statistics South Africa, poverty and inequality reports'],
    series: ['SI.POV.GINI', 'SI.POV.NAHC'],
    worldview:
      'Example reading. One view says inequality is the residue of growth that has not yet arrived. The other says inequality is how the economy is organised, and growth will not dissolve it on its own.',
    myth: 'Example reading. A birthright for some, and a queue for everyone else.',
  },
  {
    id: 'youth',
    label: 'Decent work for young people',
    steep: 'social',
    cla: 'litany',
    stability: 'emergent',
    x: 400,
    y: 410,
    summary:
      'This is the outcome the client’s sentence puts first. It is emergent because it is produced by the rest of the map, not by a single programme.',
    assumptions: ['“Decent” includes income, safety and a next step. A stipend alone does not meet the test.', 'The official unemployment rate and the World Bank modelled rate are different series.'],
    sources: ['Statistics South Africa, Quarterly Labour Force Survey', 'World Bank, modelled ILO estimates, labelled as such'],
    series: ['SL.UEM.1524.ZS', 'SL.UEM.TOTL.ZS'],
  },
  {
    id: 'enterprise',
    label: 'Township enterprise',
    steep: 'economic',
    cla: 'systemic',
    stability: 'emergent',
    x: 700,
    y: 430,
    summary:
      'Informal and township enterprise already carries livelihoods. It is emergent as a growth strategy: present as survival, unfinished as infrastructure and voice.',
    assumptions: ['Formalisation is not the only way to take this node seriously.', 'Energy, safety and municipal services are the binding constraints more often than a missing slogan.'],
    sources: ['Statistics South Africa, surveys of employers and the informal sector', 'The testimony of people who run the enterprises'],
  },
  {
    id: 'investment',
    label: 'Productive investment',
    steep: 'economic',
    cla: 'litany',
    stability: 'emergent',
    x: 990,
    y: 400,
    summary:
      'Long investment is an outcome of reliability, logistics, fiscal credibility and trust. A GDP print is a shadow of that decision, not the decision itself.',
    assumptions: ['Enclave investment can raise the average and still miss the client’s test.', 'Per-person growth can stall while headline growth looks acceptable.'],
    sources: ['World Bank, GDP and GDP per capita growth', 'South African Reserve Bank, quarterly bulletins'],
    series: ['NY.GDP.MKTP.KD.ZG', 'NY.GDP.PCAP.KD.ZG'],
  },
  {
    id: 'cohesion',
    label: 'Social cohesion',
    steep: 'social',
    cla: 'worldview',
    stability: 'contested',
    x: 180,
    y: 600,
    summary:
      'A long transition needs people to believe they are in it together. Cohesion here is that belief, tested when a cost has to be shared.',
    assumptions: ['Cohesion is not the absence of conflict. It is the ability to hold a conflict without a break.', 'Inequality and unanswered shocks wear it down on a long lag.'],
    sources: ['Public attitude research, read as evidence of mood, not as a forecast', 'The client’s own sentence, which names the compact'],
    worldview: 'Example reading. “One country with a shared fate” sits beside “groups who take turns at the trough.”',
    myth: 'Example reading. The rainbow, spoken as unfinished duty, or as a story that has worn thin.',
  },
  {
    id: 'trust',
    label: 'Public trust',
    steep: 'political',
    cla: 'worldview',
    stability: 'contested',
    x: 460,
    y: 590,
    summary:
      'Trust here means a credible belief that a public promise can be kept for a decade. It is built, or lost, at the municipality as much as in a national speech.',
    assumptions: ['Trust in an election and trust in a service can move apart.', 'The link from trust to investment is contested and carries no weight on this map.'],
    sources: ['Afrobarometer and similar public series, for mood', 'Auditor-General reports, for the service record people are judging'],
    worldview:
      'Example reading. “A capable state is the author of development” sits beside “the state is the risk to be managed.”',
    myth: 'Example reading. The promise that was made, and the fatigue of being asked to believe it again.',
  },
  {
    id: 'municipal',
    label: 'Municipal capability',
    steep: 'political',
    cla: 'systemic',
    stability: 'contested',
    x: 740,
    y: 610,
    summary:
      'Water, roads, permits and local safety are where a national pathway either arrives or stops. Capability is uneven, and the unevenness is the point.',
    assumptions: ['A national programme that cannot land in a weak municipality is a headline.', 'Capability includes maintenance, not only a new project.'],
    sources: ['Auditor-General, municipal audit outcomes', 'Municipal infrastructure grant reporting'],
  },
  {
    id: 'transition',
    label: 'Coal-region transition',
    steep: 'environmental',
    cla: 'systemic',
    stability: 'emergent',
    x: 1000,
    y: 580,
    summary:
      'A just transition is emergent: the commitment is public, and the sequence that would make it feel fair in a coal region is not yet a settled system.',
    assumptions: ['Reliability of alternative supply is a political condition of the transition, not only a technical one.', 'A region that is abandoned will send a story to every other region.'],
    sources: ['Presidential Climate Commission, public materials', 'Just Energy Transition Partnership announcements, checked against current official releases'],
  },
]

export const MAP_EDGES: MapEdge[] = [
  { id: 'e-school-youth', source: 'school', target: 'youth', polarity: 'positive', lag: 'medium', note: 'A route from school into work raises the chance of decent work.' },
  { id: 'e-skills-youth', source: 'skills', target: 'youth', polarity: 'positive', lag: 'medium', note: 'Mid-level skills that employers trust widen the same chance.' },
  { id: 'e-enterprise-youth', source: 'enterprise', target: 'youth', polarity: 'positive', lag: 'short', note: 'Township and informal enterprise already absorbs people the formal core does not.' },
  { id: 'e-invest-youth', source: 'investment', target: 'youth', polarity: 'positive', lag: 'medium', note: 'Productive investment is one of the ways a cohort is absorbed.' },
  {
    id: 'e-cohort-youth',
    source: 'cohort',
    target: 'youth',
    polarity: 'negative',
    lag: 'short',
    contested: true,
    note: 'A larger cohort strains absorption while pathways stay the same size. The sign depends on that condition.',
  },
  { id: 'e-energy-enterprise', source: 'energy', target: 'enterprise', polarity: 'positive', lag: 'short', note: 'A grid that can be planned around lets small enterprise produce.' },
  { id: 'e-energy-invest', source: 'energy', target: 'investment', polarity: 'positive', lag: 'short', note: 'Reliability is a condition for long investment.' },
  { id: 'e-freight-invest', source: 'freight', target: 'investment', polarity: 'positive', lag: 'short', note: 'Ports and rail that keep time lower the quiet tax on tradeable production.' },
  { id: 'e-safety-school', source: 'safety', target: 'school', polarity: 'negative', lag: 'short', note: 'Violence and fear pull young people out of learning.' },
  { id: 'e-safety-enterprise', source: 'safety', target: 'enterprise', polarity: 'negative', lag: 'short', note: 'Extortion and unsafety raise the cost of opening and of staying open.' },
  { id: 'e-inequality-cohesion', source: 'inequality', target: 'cohesion', polarity: 'negative', lag: 'long', note: 'A wide and durable gap wears down the sense of a shared fate.' },
  {
    id: 'e-trust-invest',
    source: 'trust',
    target: 'investment',
    polarity: 'positive',
    lag: 'medium',
    contested: true,
    note: 'Often asserted. The structure is not stable enough for a weight, so the edge stays contested.',
  },
  { id: 'e-cohesion-trust', source: 'cohesion', target: 'trust', polarity: 'positive', lag: 'long', note: 'A sense of shared fate makes institutions easier to believe, on a long lag.' },
  { id: 'e-climate-fiscal', source: 'climate', target: 'fiscal', polarity: 'negative', lag: 'medium', note: 'Shocks spend money and attention that a transition would have used.' },
  { id: 'e-fiscal-skills', source: 'fiscal', target: 'skills', polarity: 'positive', lag: 'medium', note: 'Room in the budget is what keeps a skills pathway alive past a pilot.' },
  { id: 'e-fiscal-transition', source: 'fiscal', target: 'transition', polarity: 'positive', lag: 'medium', note: 'A coal-region transition without fiscal room becomes a speech.' },
  {
    id: 'e-transition-cohesion',
    source: 'transition',
    target: 'cohesion',
    polarity: 'positive',
    lag: 'long',
    contested: true,
    note: 'A transition people recognise as fair can repair cohesion. One that abandons a region does the opposite. The sign is not stable.',
  },
  { id: 'e-municipal-enterprise', source: 'municipal', target: 'enterprise', polarity: 'positive', lag: 'medium', note: 'Local water, roads and permits are the last mile of enterprise.' },
  { id: 'e-municipal-trust', source: 'municipal', target: 'trust', polarity: 'positive', lag: 'long', note: 'People meet the state at the municipality. Repeated failure lands as a judgement on the whole state.' },
]
