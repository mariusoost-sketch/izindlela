import { DRIVER_IDS, type DriverId, type Drivers } from '../types'

export type IndicatorId = 'decentWork' | 'shared' | 'compact' | 'ecological' | 'investment'

export type Indicator = {
  id: IndicatorId
  label: string
  weights: Partial<Record<DriverId, number>>
}

/** Linear illustration. Absolute weights on each indicator sum to 1. Climate pressure is negatively signed. */
export const INDICATORS: Indicator[] = [
  {
    id: 'decentWork',
    label: 'Decent work for young people',
    weights: { energy: 0.2, pathways: 0.45, fiscal: 0.1, climate: -0.1, trust: 0.15 },
  },
  {
    id: 'shared',
    label: 'Shared prosperity, on the client’s test',
    weights: { energy: 0.15, pathways: 0.3, fiscal: 0.1, climate: -0.15, trust: 0.3 },
  },
  {
    id: 'compact',
    label: 'Durability of the social compact',
    weights: { energy: 0.1, pathways: 0.15, fiscal: 0.1, climate: -0.2, trust: 0.45 },
  },
  {
    id: 'ecological',
    label: 'Room left in the ecological base',
    weights: { energy: 0.1, fiscal: 0.05, climate: -0.75, trust: 0.1 },
  },
  {
    id: 'investment',
    label: 'Willingness to invest for a long transition',
    weights: { energy: 0.35, pathways: 0.1, fiscal: 0.2, climate: -0.1, trust: 0.25 },
  },
]

export function clampDrivers(drivers: Drivers): Drivers {
  const next = {} as Drivers
  for (const id of DRIVER_IDS) {
    const value = Number(drivers[id])
    next[id] = Math.min(100, Math.max(0, Math.round(Number.isFinite(value) ? value : 0)))
  }
  return next
}

export function scoreIndicator(weights: Partial<Record<DriverId, number>>, drivers: Drivers): number {
  let weighted = 0
  let denominator = 0
  for (const id of DRIVER_IDS) {
    const weight = weights[id] ?? 0
    if (weight === 0) continue
    const magnitude = Math.abs(weight)
    const favourable = weight > 0 ? drivers[id] / 100 : 1 - drivers[id] / 100
    weighted += magnitude * favourable
    denominator += magnitude
  }
  if (denominator === 0) return 0
  return Math.round((weighted / denominator) * 100)
}

export function scoreAll(drivers: Drivers): Record<IndicatorId, number> {
  const safe = clampDrivers(drivers)
  return {
    decentWork: scoreIndicator(INDICATORS[0].weights, safe),
    shared: scoreIndicator(INDICATORS[1].weights, safe),
    compact: scoreIndicator(INDICATORS[2].weights, safe),
    ecological: scoreIndicator(INDICATORS[3].weights, safe),
    investment: scoreIndicator(INDICATORS[4].weights, safe),
  }
}

export function shiftWord(delta: number): string {
  if (Math.abs(delta) < 4) return 'Little change'
  return delta > 0 ? 'Stronger on this illustration' : 'Weaker on this illustration'
}
