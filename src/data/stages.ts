import type { StageId, StageState } from '../types'

export type Stage = {
  id: StageId
  n: string
  name: string
  path: string
  sentence: string
  state: StageState
  note: string
}

export const STAGES: Stage[] = [
  {
    id: 'locate',
    n: '01',
    name: 'Locate',
    path: '/project',
    sentence: 'Where the work sits on the topography: how wide the system is, and what the work is for.',
    state: 'Settled',
    note: 'National scope. Transform aim. Two neighbouring cells stay in frame and are not the centre.',
  },
  {
    id: 'frame',
    n: '02',
    name: 'Frame',
    path: '/project/frame',
    sentence: 'The question, the boundaries, and what good looks like in the client’s own words.',
    state: 'Settled',
    note: 'The question and the client sentence are in place, as an example for the pilot.',
  },
  {
    id: 'scan',
    n: '03',
    name: 'Scan',
    path: '/project/scan',
    sentence: 'Evidence from the world, tagged by domain and by depth.',
    state: 'In progress',
    note: 'A first pass of signals is in the feed, with a public World Bank series attached.',
  },
  {
    id: 'map',
    n: '04',
    name: 'Map & interpret',
    path: '/project/map',
    sentence: 'How the forces act on each other, with the sign and the lag made explicit.',
    state: 'In progress',
    note: 'A working drawing. Several edges are contested and carry no weight.',
  },
  {
    id: 'explore',
    n: '05',
    name: 'Explore',
    path: '/project/explore',
    sentence: 'Plausible pathways, then a stress on the assumptions that hold them.',
    state: 'In progress',
    note: 'Four pathways are sketched. The stress-test is an illustration.',
  },
  {
    id: 'envision',
    n: '06',
    name: 'Envision',
    path: '/project/envision',
    sentence: 'A preferred future, described from inside a life.',
    state: 'Ready for the room',
    note: 'The prompts are set. This browser has not written over the example.',
  },
  {
    id: 'design',
    n: '07',
    name: 'Design',
    path: '/project/design',
    sentence: 'Options the client could actually hold. People judge.',
    state: 'In progress',
    note: 'Five options are drafted. None is recommended.',
  },
  {
    id: 'adapt',
    n: '08',
    name: 'Adapt & learn',
    path: '/project/adapt',
    sentence: 'What the room will watch, and what would change its mind.',
    state: 'Ready for the room',
    note: 'Signposts are proposed. The learning log is empty until someone writes.',
  },
]

export function stageById(id: StageId): Stage {
  const stage = STAGES.find((item) => item.id === id)
  if (!stage) throw new Error(`Unknown stage ${id}`)
  return stage
}
