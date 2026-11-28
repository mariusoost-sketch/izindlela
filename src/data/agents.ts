import type { StageId } from '../types'

export type AgentRecord = {
  id: string
  name: string
  mandate: string
  stage: StageId
  found: string
  uncertainty: string
  awaiting: string
}

export const AGENTS: AgentRecord[] = [
  {
    id: 'scout',
    name: 'Signal scout',
    mandate: 'Gathers evidence and tags it. Stops before saying what will happen.',
    stage: 'scan',
    found:
      'The feed holds example signals across STEEP, plus the World Bank series for unemployment, youth unemployment, growth, poverty, inequality and electricity access. Three example signals are marked as shocks: interruption, safety, and climate. Worldview and myth can be covered in stealth mode.',
    uncertainty:
      'The live series are modelled or lagged. None of them say why. A CLA tag is a judgement, and a person should move it when the tag is wrong.',
    awaiting: 'A person to decide which signals earn a place on the map.',
  },
  {
    id: 'cartographer',
    name: 'Systems cartographer',
    mandate: 'Draws signed links with a lag. Refuses a weight where the structure is contested.',
    stage: 'map',
    found:
      'A working drawing of sixteen nodes. The cohort-to-work link and the trust-to-investment link are marked contested. Polarity and lag are written so they can be argued in the room.',
    uncertainty:
      'A missing node would change the picture. Land, the university system, and the Reserve Bank’s reaction function are context rather than nodes, and that is a choice.',
    awaiting: 'A person to accept, rename, or reject each contested edge.',
  },
  {
    id: 'auditor',
    name: 'Assumption auditor',
    mandate: 'Names the assumption a pathway is standing on, and says when it is fragile.',
    stage: 'explore',
    found:
      'Dual-track drift assumes that enclave growth can continue without a legitimacy shock. Shock and retreat assumes the compact fails when climate and fiscal pressure arrive together. Both assumptions are fragile.',
    uncertainty: 'The stress-test is a linear illustration. It cannot see a threshold, where a system holds and then breaks.',
    awaiting: 'The room, to say which assumption it is willing to stake the conversation on.',
  },
  {
    id: 'steward',
    name: 'Claims steward',
    mandate: 'Keeps the public ledger. Does not close a claim.',
    stage: 'adapt',
    found:
      'The ledger holds example claims: one borne out in part, one that failed, one withdrawn because a single instrument was treated as a cause, and open claims on the cohort, the compact, poverty, and enclave growth. Confidence is withheld wherever the structure is unstable.',
    uncertainty: 'An open claim is a sentence the project has agreed to revisit. It is not a soft prediction.',
    awaiting: 'A person to close, revise, or withdraw. This agent will not.',
  },
]
