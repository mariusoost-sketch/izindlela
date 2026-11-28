export type Option = {
  id: string
  title: string
  move: string
  holders: string
  asks: string
  watch: string
  stop: string
}

export const OPTIONS: Option[] = [
  {
    id: 'pathways',
    title: 'A national youth pathway compact',
    move: 'Join schools, colleges, public employment and employers into one route a young person can see, with an 18-month outcome rather than an enrolment target.',
    holders: 'Education and labour departments, colleges, employers, unions, and the young people on the route.',
    asks: 'Employers treat the pathway as theirs. The budget treats it as infrastructure, not as a pilot that expires.',
    watch: 'The share of young people in decent work 18 months after leaving the route.',
    stop: 'Stop scaling it if enrolment rises and the 18-month outcome does not move.',
  },
  {
    id: 'networks',
    title: 'Network industries as inclusion infrastructure',
    move: 'Treat energy reliability and freight as conditions for shared work, and publish the maintenance trajectory in a form a non-specialist can follow.',
    holders: 'The power utility, the freight operator, their regulators, the Treasury, and the metros that live with the consequences.',
    asks: 'A public sequence of maintenance and build, kept past one leadership term.',
    watch: 'Unplanned interruption, and the time a cargo movement actually takes. Not the announcement of a new plan.',
    stop: 'Stop calling it inclusion infrastructure if the reliability gain is captured by the enclave and the township grid stays an afterthought.',
  },
  {
    id: 'township',
    title: 'Township enterprise as a growth strategy',
    move: 'Put energy, safety, water and permits under township enterprise, and listen to it as a system that already carries livelihoods.',
    holders: 'Metros, enterprise owners, local safety actors, and the national departments that set the rules of formalisation.',
    asks: 'Formalisation on the enterprise’s terms where it helps, and infrastructure either way.',
    watch: 'Firm survival and jobs inside township economies, not the count of registration certificates.',
    stop: 'Stop if the strategy becomes a compliance drive that raises costs and does not improve the services.',
  },
  {
    id: 'place',
    title: 'A place-based transition in coal regions',
    move: 'Sequence grid investment, skills and local work so a coal region can point to a replacement that is already underway.',
    holders: 'The Presidential Climate Commission’s public mandate, provincial and local government, unions, and the firms that will actually employ.',
    asks: 'Fiscal room, and a refusal to announce a package that the grid and the region cannot yet absorb.',
    watch: 'Work in the region, replacement by replacement. Household income, not only megawatts.',
    stop: 'Stop the story of a just transition if a region is asked to carry the cost while the work lands elsewhere.',
  },
  {
    id: 'trust',
    title: 'A short list of promises, kept',
    move: 'Choose a few visible promises — a maintenance trajectory, a pathway outcome, a municipal service — and report them on a rhythm a citizen can remember.',
    holders: 'The centre of government, the relevant operators, and a public reporting habit that survives a reshuffle.',
    asks: 'Fewer promises. A person who is allowed to say, in public, that one of them has slipped.',
    watch: 'Whether the same sentence is still true two reporting cycles later.',
    stop: 'Stop adding new promises while an old one is unmet. The ledger is the place that fact is written down.',
  },
]

export const SIGNPOSTS = [
  {
    id: 'absorption',
    name: 'Youth absorption',
    surprise: 'Programmes grow, and 18-month decent-work rates do not.',
    where: 'Quarterly Labour Force Survey, plus a tracer that does not yet exist as one public series.',
    next: '2027',
  },
  {
    id: 'energy',
    name: 'Energy predictability',
    surprise: 'Unplanned interruption returns as a normal way to run a week.',
    where: 'Eskom and NERSA public data.',
    next: 'Each summer',
  },
  {
    id: 'fiscal',
    name: 'Fiscal room',
    surprise: 'Debt-service crowds the skills and transition lines out of the budget.',
    where: 'The national budget and the Reserve Bank’s public reviews.',
    next: 'Each budget',
  },
  {
    id: 'compact',
    name: 'The compact',
    surprise: 'A transition milestone is reversed after a change of minister.',
    where: 'The public record.',
    next: 'Continuous',
  },
  {
    id: 'poverty',
    name: 'Poverty and inequality',
    surprise: 'The national poverty headcount and the Gini move in opposite directions across two readings.',
    where: 'World Bank WDI and the next official national poverty reading.',
    next: 'When the next official reading lands',
  },
  {
    id: 'cohort',
    name: 'The cohort',
    surprise: 'The demographic projection of the youth cohort is revised sharply down.',
    where: 'UN World Population Prospects.',
    next: 'The next revision',
  },
]

export const LEARNING_QUESTIONS = [
  'Who is absent when this room says “the client”?',
  'Which link on the map are we treating as stable, when it is only familiar?',
  'What would the township-enterprise node say back to this drawing?',
  'Which promise on the Design page would we withdraw in public if the signpost moved?',
]
