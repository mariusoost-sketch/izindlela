import type { Confidence, Outcome, Structure } from '../types'

export type LedgerClaim = {
  id: string
  statement: string
  calledOn: string
  horizon: string
  structure: Structure
  confidence: Confidence | null
  outcome: Outcome
  outcomeNote: string
  authorLabel: string
  example: boolean
}

export const EXAMPLE_CLAIMS: LedgerClaim[] = [
  {
    id: 'claim-interruption',
    statement: 'By 2024, electricity interruption would still be a first-order constraint on investment in South Africa.',
    calledOn: '2021-03-16',
    horizon: '2024',
    structure: 'stable',
    confidence: 'moderate',
    outcome: 'partial',
    outcomeNote:
      'Example outcome. Interruption remained a first-order constraint through the worst years and then eased. The constraint changed shape. A person would rewrite this sentence before treating it as closed. The structure was stable enough for a direction — an ageing, under-maintained fleet — and not for a date.',
    authorLabel: 'Example roundtable',
    example: true,
  },
  {
    id: 'claim-subsidy',
    statement: 'A youth wage subsidy, on its own, would bend youth unemployment within five years.',
    calledOn: '2019-06-04',
    horizon: '2024',
    structure: 'unstable',
    confidence: null,
    outcome: 'withdrawn',
    outcomeNote:
      'Example. Withdrawn because a single instrument was treated as a cause. The structure was never stable. The ledger keeps the withdrawal public so the mistake stays available to the next room.',
    authorLabel: 'Example roundtable',
    example: true,
  },
  {
    id: 'claim-enrolment',
    statement: 'Raising college enrolment, on its own, would raise youth employment within three years.',
    calledOn: '2018-02-12',
    horizon: '2021',
    structure: 'unstable',
    confidence: null,
    outcome: 'not-borne-out',
    outcomeNote:
      'Example. Kept so the ledger can show a claim that failed. Enrolment and employment are different variables. The structure was not stable, and a probability should not have been implied.',
    authorLabel: 'Example roundtable',
    example: true,
  },
  {
    id: 'claim-cohort',
    statement: 'The cohort of young people seeking first work in the early 2030s will remain large.',
    calledOn: '2026-11-28',
    horizon: '2030–2035',
    structure: 'stable',
    confidence: 'high',
    outcome: 'open',
    outcomeNote:
      'Example. A directional claim. The people are already born. Confirm the count in the UN World Population Prospects before citing one. No claim is made here about whether they find decent work.',
    authorLabel: 'Example roundtable',
    example: true,
  },
  {
    id: 'claim-compact',
    statement: 'A durable social compact around the energy transition will be in place by 2030.',
    calledOn: '2026-11-28',
    horizon: '2030',
    structure: 'unstable',
    confidence: null,
    outcome: 'open',
    outcomeNote:
      'Example. The structure of a political settlement is not stable. No probability is assigned. The signposts on Adapt & learn are how this claim would be revisited.',
    authorLabel: 'Example roundtable',
    example: true,
  },
  {
    id: 'claim-poverty',
    statement: 'The share of people below the national poverty line will be lower in 2030 than the 2022 reading of 37.9 percent.',
    calledOn: '2026-11-28',
    horizon: '2030',
    structure: 'unstable',
    confidence: null,
    outcome: 'open',
    outcomeNote:
      'Example. The 37.9 percent figure is the World Bank series for the national poverty line in 2022, retrieved 28 November 2026. The claim about 2030 carries no probability. A person would close it only when a later official reading exists.',
    authorLabel: 'Example roundtable',
    example: true,
  },
  {
    id: 'claim-enclave',
    statement: 'Enclave growth can continue for a decade without a legitimacy shock.',
    calledOn: '2026-04-02',
    horizon: '2036',
    structure: 'unstable',
    confidence: null,
    outcome: 'open',
    outcomeNote:
      'Example. Recorded as an assumption to watch. The assumption auditor flags it as fragile. It is evidence of what the room is tempted to believe, and it is not a forecast.',
    authorLabel: 'Example roundtable',
    example: true,
  },
]
