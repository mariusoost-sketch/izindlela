import { scenarioById } from '../data/scenarios'
import type { Drivers, WorkState } from '../types'

export function activeDrivers(state: WorkState): Drivers {
  return state.drivers ?? scenarioById(state.scenarioId).drivers
}
