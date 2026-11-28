import { describe, expect, it } from 'vitest'
import { SCENARIOS } from '../data/scenarios'
import { buildExport, parseImport } from './export'
import { clampDrivers, scoreAll, scoreIndicator } from './model'
import { parseWdiPayload } from './series'
import { initialState } from '../state/initial'

const flat = { energy: 50, pathways: 50, fiscal: 50, climate: 40, trust: 50 }

describe('stress illustration', () => {
  it('keeps every pathway index between 0 and 100', () => {
    for (const scenario of SCENARIOS) {
      for (const value of Object.values(scoreAll(scenario.drivers))) {
        expect(value).toBeGreaterThanOrEqual(0)
        expect(value).toBeLessThanOrEqual(100)
      }
    }
  })

  it('lowers ecological room when climate pressure rises', () => {
    const calm = scoreIndicator({ climate: -1 }, { ...flat, climate: 10 })
    const harsh = scoreIndicator({ climate: -1 }, { ...flat, climate: 90 })
    expect(harsh).toBeLessThan(calm)
  })

  it('raises decent work when pathways extend', () => {
    const narrow = scoreAll({ ...flat, pathways: 20 })
    const wide = scoreAll({ ...flat, pathways: 80 })
    expect(wide.decentWork).toBeGreaterThan(narrow.decentWork)
  })

  it('clamps driver input', () => {
    const drivers = clampDrivers({ ...flat, energy: 400, pathways: -8 })
    expect(drivers.energy).toBe(100)
    expect(drivers.pathways).toBe(0)
  })
})

describe('export', () => {
  it('never includes a model key', () => {
    const state = initialState()
    state.llm.key = 'sk-test-secret'
    state.workshop.dayInLife = 'A note that is not a key.'
    const raw = JSON.stringify(buildExport(state))
    expect(raw.includes('sk-test-secret')).toBe(false)
    expect(raw.includes('A note that is not a key.')).toBe(true)
  })

  it('rejects a file from another version', () => {
    expect(() => parseImport({ version: 2 })).toThrow(/version/)
  })
})

describe('world bank payload', () => {
  it('keeps the latest non-null observation and sorts by year', () => {
    const parsed = parseWdiPayload([
      { page: 1 },
      [
        { date: '2024', value: null, indicator: { value: 'Unemployment' } },
        { date: '2022', value: 33.5, indicator: { value: 'Unemployment' } },
        { date: '2023', value: 32.1, indicator: { value: 'Unemployment' } },
      ],
    ])
    expect(parsed?.name).toBe('Unemployment')
    expect(parsed?.points.map((point) => point.year)).toEqual([2022, 2023])
  })

  it('returns null when the payload has no numbers', () => {
    expect(parseWdiPayload([{ page: 1 }, [{ date: '2024', value: null }]])).toBeNull()
  })
})
