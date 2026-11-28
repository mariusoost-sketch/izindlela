import type { ClaLayer, Steep } from '../types'

export type ExampleSignal = {
  id: string
  title: string
  summary: string
  source: string
  date: string
  steep: Steep
  cla: ClaLayer
  shock?: boolean
}

export const EXAMPLE_SIGNALS: ExampleSignal[] = [
  {
    id: 'sig-interruption',
    title: 'Interruption is still priced in, after the lights came back',
    summary:
      'Firms and households still make plans as if severe load reduction can return, even in periods when the grid is more often available. Memory is doing economic work.',
    source:
      'Example synthesis of the public record on system performance. Verify against Eskom and NERSA before any real use.',
    date: '2026-08-12',
    steep: 'economic',
    cla: 'litany',
    shock: true,
  },
  {
    id: 'sig-spatial',
    title: 'Jobs and homes still sit far apart',
    summary:
      'The spatial pattern of apartheid remains a labour-market institution. Time and money spent commuting quietly tax the value of a job, and they shape which jobs young people can say yes to.',
    source: 'Example. A real project would read the National Development Plan’s spatial chapters and current metro travel data.',
    date: '2026-06-03',
    steep: 'social',
    cla: 'systemic',
  },
  {
    id: 'sig-tvet',
    title: 'The mid-skill route is widely described as a broken bridge',
    summary:
      'Colleges, employers and young people do not yet share a route that is trusted at both ends. Enrolment can rise while absorption into decent work does not.',
    source: 'Example. Check Department of Higher Education and Training publications, and employer experience, before citing.',
    date: '2026-05-18',
    steep: 'social',
    cla: 'systemic',
  },
  {
    id: 'sig-coalition',
    title: 'A coalition centre changes how a long bargain is kept',
    summary:
      'After the 2024 election the national executive is a coalition. A transition that takes a decade now has to survive more than one partner’s patience. The signal is the change in who can promise, and who can keep.',
    source: 'Example reading of a public political fact. It is not a party analysis.',
    date: '2026-07-02',
    steep: 'political',
    cla: 'systemic',
  },
  {
    id: 'sig-jetp',
    title: 'The transition partnership is a commitment still looking for absorption',
    summary:
      'The Just Energy Transition Partnership was announced as an $8.5 billion package. The foresight question is no longer the announcement. It is whether the money, the grid and the coal regions can meet in a sequence people recognise as fair.',
    source:
      'Example interpretation of a public announcement. Confirm the current composition of the package in official releases before citing a figure.',
    date: '2026-04-09',
    steep: 'economic',
    cla: 'systemic',
  },
  {
    id: 'sig-municipal',
    title: 'Local capability is part of the growth constraint',
    summary:
      'Where a municipality cannot keep water, roads and permits reliable, township enterprise and housing absorb the failure. National growth strategies that skip this layer stall in the last mile.',
    source: 'Example. The Auditor-General’s municipal reports are the public place to test it.',
    date: '2026-03-11',
    steep: 'political',
    cla: 'systemic',
  },
  {
    id: 'sig-extortion',
    title: 'Extortion on building sites has become a cost of doing work',
    summary:
      'Construction and local infrastructure are repeatedly interrupted by violence and demands for a cut. Investors read it as a rule of the game, rather than as a series of isolated crimes.',
    source: 'Example. A real scan would use police statistics and industry testimony, and would separate rumour from a charge.',
    date: '2026-02-17',
    steep: 'social',
    cla: 'litany',
    shock: true,
  },
  {
    id: 'sig-stories',
    title: 'Two stories of growth sit in the same rooms',
    summary:
      'One story says inclusion is the dividend of growth. The other says growth stays thin because people are excluded. Meetings often use the words of both, and decide with the logic of one.',
    source: 'Example. A worldview signal, written for reflexive clients. Stealth mode covers it.',
    date: '2026-09-01',
    steep: 'political',
    cla: 'worldview',
  },
  {
    id: 'sig-rainbow',
    title: 'The rainbow is both an unpaid promise and a tired story',
    summary:
      'Under the policy argument sits a myth: a country that owes itself a reconciliation still unfinished, and a counter-myth that each household must fend for itself because the promise did not arrive.',
    source: 'Example. Myth layer, for reflexive clients. Stealth mode covers it.',
    date: '2026-09-01',
    steep: 'social',
    cla: 'myth',
  },
  {
    id: 'sig-water',
    title: 'Flood and drought are both in recent memory',
    summary:
      'Parts of the country have recently lived through destructive floods and through water restrictions. Climate here is already a fiscal and a municipal event.',
    source: 'Example. Confirm events and losses against official disaster declarations before citing.',
    date: '2025-11-20',
    steep: 'environmental',
    cla: 'litany',
    shock: true,
  },
  {
    id: 'sig-digital',
    title: 'Connectivity is wide, and the cost of data still sorts who can use it',
    summary:
      'A phone is common. The price of data, a device, and a quiet place to work still decides who can study, trade and apply. A digital policy that counts coverage and ignores price misreads the constraint.',
    source: 'Example. ICASA and Statistics South Africa publish related series a real project should use.',
    date: '2026-01-15',
    steep: 'technological',
    cla: 'systemic',
  },
  {
    id: 'sig-township',
    title: 'Township enterprise is a resilience system, not a residual',
    summary:
      'Informal and township retail, food and services carry households through failures of the formal core. Treating them only as a gap to be formalised misses the work they already do, and the infrastructure they lack.',
    source:
      'Example. A real project would pair this with survey data and with the people who run the enterprises.',
    date: '2026-08-28',
    steep: 'economic',
    cla: 'systemic',
  },
  {
    id: 'sig-freight',
    title: 'Ports and rail are a quiet tax on the tradeable economy',
    summary:
      'When freight rail and ports are unreliable, mines, farms and factories lose the value of what they can produce. The loss shows up as investment that does not happen.',
    source: 'Example. Transnet’s public reporting and the Reserve Bank’s reviews are the places to quantify it. This card does not invent a rand figure.',
    date: '2026-06-21',
    steep: 'economic',
    cla: 'litany',
  },
]
