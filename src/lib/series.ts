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

export function wdiUrl(country: string, code: string): string {
  const iso = country.trim().toUpperCase()
  return `https://api.worldbank.org/v2/country/${encodeURIComponent(iso)}/indicator/${encodeURIComponent(code)}?format=json&per_page=40&date=2005:2025`
}

export type SeriesResult = { series: LoadedSeries[]; missed: number; country: string }

export async function loadSeries(country: string): Promise<SeriesResult> {
  const iso = country.trim().toUpperCase()
  if (!iso) return { series: [], missed: 0, country: '' }
  const loaded = await Promise.all(
    WDI_CACHE.map(async (entry) => {
      try {
        const response = await fetch(wdiUrl(iso, entry.code), { signal: AbortSignal.timeout(12000) })
        if (!response.ok) throw new Error(String(response.status))
        const parsed = parseWdiPayload(await response.json())
        if (!parsed) throw new Error('empty')
        return {
          ...entry,
          name: parsed.name || entry.name,
          note: iso === 'ZAF' ? entry.note : 'World Bank, World Development Indicators. A public series for this country. It is evidence of the recent past, not a forecast.',
          points: parsed.points,
          origin: 'live' as const,
          missed: false,
        }
      } catch {
        if (iso !== 'ZAF') return { ...entry, origin: 'cache' as const, missed: true }
        return { ...entry, origin: 'cache' as const, missed: false }
      }
    }),
  )
  const series = loaded.filter((item) => !item.missed).map(({ missed: _missed, ...item }) => item)
  return { series, missed: loaded.filter((item) => item.missed).length, country: iso }
}

export function seriesHref(code: string, country = 'ZAF'): string {
  return `https://data.worldbank.org/indicator/${encodeURIComponent(code)}?locations=${encodeURIComponent(country)}`
}
