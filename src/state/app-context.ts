import { createContext, useContext } from 'react'
import type { AimId, Confidence, Drivers, Judgement, Outcome, ProviderId, ScopeId, Structure, WorkState } from '../types'

export type AppContextValue = {
  state: WorkState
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
  setWorkshop: (patch: Partial<WorkState['workshop']>) => void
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
}

export const AppContext = createContext<AppContextValue | null>(null)

export function useApp(): AppContextValue {
  const value = useContext(AppContext)
  if (!value) throw new Error('useApp must be used inside the provider')
  return value
}
