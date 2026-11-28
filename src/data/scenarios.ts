import type { ClaLayer, Drivers } from '../types'

export type Scenario = {
  id: string
  name: string
  gist: string
  pathway: string
  clientTest: string
  assumptions: string[]
  drivers: Drivers
  layers: { id: ClaLayer; text: string }[]
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'mended',
    name: 'A mended compact',
    gist: 'The grid becomes reliable enough to plan around. A thin bargain holds between the state, labour and business. Youth pathways reach beyond the already connected. Growth stays modest. Work becomes less scarce.',
    pathway:
      'From 2026 the visible wins are dull: maintenance, a skills route employers recognise, and a few promises kept in public. By the early 2030s the cohort still arrives large, and more of it can see a next step.',
    clientTest: 'Closest to the client’s sentence. Decent work widens, the compact holds, and the ecological base is under pressure but not spent carelessly.',
    assumptions: [
      'Reliability can be recovered without pretending the transition is finished.',
      'A coalition can keep a dull promise for more than one budget cycle.',
      'Pathways are funded as infrastructure, not as a once-off project.',
    ],
    drivers: { energy: 72, pathways: 66, fiscal: 46, climate: 42, trust: 62 },
    layers: [
      { id: 'litany', text: 'The headlines soften. Unemployment is still high. The lights are no longer the first story.' },
      { id: 'systemic', text: 'Maintenance, skills and a credible budget rule reinforce each other. None of them is dramatic on its own.' },
      { id: 'worldview', text: 'Inclusion is treated as a condition of growth, and growth is treated as a condition of a promise that can be kept.' },
      { id: 'myth', text: 'The country tells itself that a promise can be mended, slowly, by being kept in public.' },
    ],
  },
  {
    id: 'drift',
    name: 'Dual-track drift',
    gist: 'The formal economy modernises in enclaves: finance, some services, some manufacturing, a more reliable grid for those already inside. Most young people remain outside. The averages look tolerable. The client’s test fails.',
    pathway:
      'Investment returns where reliability and logistics are fixed first. Township enterprise stays a resilience system without infrastructure. Politics manages discontent without changing the structure.',
    clientTest: 'Misses the sentence. Gains are real and captured. The compact is managed, not mended.',
    assumptions: [
      'Enclave growth can continue without a legitimacy shock. The assumption auditor marks this as fragile.',
      'The people outside the enclave remain patient enough for the averages to stay the story.',
    ],
    drivers: { energy: 58, pathways: 32, fiscal: 40, climate: 48, trust: 34 },
    layers: [
      { id: 'litany', text: 'Growth is “back” in the business pages. Queues and shutdowns fill the other pages.' },
      { id: 'systemic', text: 'Two operating systems share one country. They meet at the tax authority and at election time.' },
      { id: 'worldview', text: 'Growth first, inclusion later, becomes the working theory, whatever the speeches say.' },
      { id: 'myth', text: 'Each household for itself. The rainbow is spoken on public holidays.' },
    ],
  },
  {
    id: 'retreat',
    name: 'Shock and retreat',
    gist: 'A climate or fiscal shock arrives while trust is thin. Policy oscillates. Households fall back on informal networks. The long transition is postponed, and then spoken of as if it had never been affordable.',
    pathway:
      'A bad season, a debt scare, or both, consume the room that skills and the coal regions needed. Maintenance slips. The cohort arrives into a smaller doorway.',
    clientTest: 'Misses the sentence on every part: work, trust, and the ecological base.',
    assumptions: [
      'The shock is not exotic. Flood, drought and a tight budget have all happened recently.',
      'Informal networks cope, and coping is not the same thing as a pathway.',
    ],
    drivers: { energy: 30, pathways: 26, fiscal: 22, climate: 76, trust: 24 },
    layers: [
      { id: 'litany', text: 'Crisis is the only tense. Every programme is a response to last season.' },
      { id: 'systemic', text: 'Shocks and a thin fiscus reinforce each other. Maintenance is the first cut and the longest regret.' },
      { id: 'worldview', text: 'The future is a luxury good. Serious people talk about getting through the year.' },
      { id: 'myth', text: 'Survival as virtue. Anyone who speaks of 2040 is suspected of not seeing the present.' },
    ],
  },
  {
    id: 'surge',
    name: 'A just transition that arrives',
    gist: 'Grid investment, skills and a place-based transition reinforce each other. Coal regions are not abandoned. The story people tell shifts from extraction toward stewardship. Pressure from climate does not disappear.',
    pathway:
      'Reliability is treated as inclusion infrastructure. Fiscal room is made by choosing, not by hoping. A coal region can point to work that replaced work, in public.',
    clientTest: 'Meets the sentence most fully, and only if the ecological gain is real. Reliability that is bought with a dirtier shortcut would fail the last clause.',
    assumptions: [
      'The partnership money and the domestic budget can be sequenced with the grid, not announced ahead of it.',
      'Stewardship becomes a story people recognise in a place, not only in a strategy.',
    ],
    drivers: { energy: 80, pathways: 74, fiscal: 56, climate: 50, trust: 70 },
    layers: [
      { id: 'litany', text: 'The transition is discussed as work, bills and training, not only as a target.' },
      { id: 'systemic', text: 'Energy, skills and place reinforce each other. A failure in one is visible in the others quickly enough to correct.' },
      { id: 'worldview', text: 'Stewardship of a shared base is a growth strategy. Extraction is the old theory.' },
      { id: 'myth', text: 'The country keeps a promise to a place, and the place becomes the proof.' },
    ],
  },
]

export function scenarioById(id: string): Scenario {
  return SCENARIOS.find((item) => item.id === id) ?? SCENARIOS[0]
}
