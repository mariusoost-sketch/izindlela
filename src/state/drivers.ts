import { NEUTRAL_DRIVERS } from '../lib/projects'
import type { Drivers, ForesightProject } from '../types'

export function activeDrivers(project: ForesightProject): Drivers {
  if (project.drivers) return project.drivers
  const scenario = project.scenarios.find((item) => item.id === project.scenarioId) ?? project.scenarios[0]
  return scenario?.drivers ?? { ...NEUTRAL_DRIVERS }
}
