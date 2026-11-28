import { createContext, useContext } from 'react'
import type { AimId, Confidence, Drivers, ForesightProject, Judgement, Outcome, ProviderId, ScopeId, Structure, WorkState } from '../types'
import type { NewProjectInput } from '../lib/projects'

export type AppContextValue = {
  state: WorkState
  project: ForesightProject | null
  enter: (name: string) => void
  leave: () => void
  adoptSession: (session: NonNullable<WorkState['session']>) => void
  setStealth: (value: boolean) => void
  setRegion: (region: string) => void
  setProvider: (provider: ProviderId) => void
  setModel: (model: string) => void
  setBaseUrl: (baseUrl: string) => void
  setKey: (key: string) => void
  forgetKey: () => void
  toggleStar: (id: string) => void
  dismissSignal: (id: string) => void
  restoreSignal: (id: string) => void
  addComment: (id: string, text: string) => void
  setWorkshop: (patch: Partial<ForesightProject['workshop']>) => void
  judgeOption: (id: string, judgement: Judgement | null) => void
  setLearningLog: (value: string) => void
  setScenario: (id: string) => void
  setDriver: (drivers: Drivers) => void
  resetDrivers: () => void
  addClaim: (claim: {
    statement: string
    calledOn: string
    horizon: string
    structure: Structure
    confidence: Confidence | null
    outcome: Outcome
    outcomeNote: string
  }) => void
  setLocate: (aim: AimId, scope: ScopeId) => void
  setLastSense: (text: string, provider: string) => void
  importWork: (raw: unknown) => string | null
  resetWork: () => void
  replaceWork: (work: WorkState) => void
  updateProject: (recipe: (project: ForesightProject) => ForesightProject) => void
  createProject: (input: NewProjectInput) => string
  switchProject: (id: string) => void
  deleteProject: (id: string) => void
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp(): AppContextValue {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used inside the provider')
  return value
}

export function useProject(): ForesightProject {
  const project = useApp().project
  if (!project) throw new Error('Open a project first')
  return project
}
