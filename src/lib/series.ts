import { WDI_CACHE, type WdiEntry, type WdiPoint } from '../data/wdi'

export type LoadedSeries = WdiEntry & { origin: 'live' | 'cache' }

export function parseWdiPayload(payload: unknown): { name: string; points: WdiPoint[] } | null {
  if (!Array.isArray(payload) || !Array.isArray(payload[1])) return null
  const rows = payload[1] as Array<{ date?: string; value?: number | null; indicator?: { value?: string } }>
  const points: WdiPoint[] = []
  let name = ''
  for (const row of rows) {
    if (!name && row?.indicator?.value) name = row.indicator.value
    if (row?.value == null || row.date == null) continue
    const year = Number(row.date)
    const value = Number(row.value)
    if (!Number.isFinite(year) || !Number.isFinite(value)) continue
    points.push({ year, value: Math.round(value * 1000) / 1000 })
  }
  points.sort((a, b) => a.year - b.year)
  if (!points.length) return null
  return { name, points }
}

export function latestPoint(series: { points: WdiPoint[] }): WdiPoint {
  return series.points[series.points.length - 1]
}

export async function loadSeries(): Promise<LoadedSeries[]> {
  const loaded = await Promise.all(
    WDI_CACHE.map(async (entry) => {
      try {
        const url = `https://api.worldbank.org/v2/country/ZAF/indicator/${entry.code}?format=json&per_page=40&date=2005:2025`
        const response = await fetch(url, { signal: AbortSignal.timeout(12000) })
        if (!response.ok) throw new Error(String(response.status))
        const parsed = parseWdiPayload(await response.json())
        if (!parsed) throw new Error('empty')
        return {
          ...entry,
          name: parsed.name || entry.name,
          points: parsed.points,
          origin: 'live' as const,
        }
      } catch {
        return { ...entry, origin: 'cache' as const }
      }
    }),
  )
  return loaded
}

export function seriesHref(code: string): string {
  return `https://data.worldbank.org/indicator/${code}?locations=ZA`
}
