export type PublishedPoint = { year: number; value: number }

export type PublishedSeries = {
  id: string
  source: string
  code: string
  name: string
  unit: string
  steep: 'social' | 'technological' | 'economic' | 'environmental' | 'political'
  note: string
  href?: string
  points: PublishedPoint[]
}

export type PublishedNewsItem = { title: string; link: string; date: string; source: string }

export type LinkEstimate = {
  edgeId: string
  status: 'estimated' | 'assumed'
  reason: string
  assumption: { polarity: 'positive' | 'negative'; lag: string }
  proxy: string | null
  probability: null
  probabilityNote: string
  computed: null | {
    lagYears: number
    r: number
    beta: number
    se: number
    n: number
    fromYear: number
    toYear: number
    source: { id: string; label: string }
    target: { id: string; label: string }
  }
}

export type FindingsFile = {
  retrievedAt: string
  label: string
  llm: { status: 'skipped' | 'ok' | 'failed'; provider: string | null; model: string | null; detail: string }
  text: string
  counts: Record<string, number>
}

export type PublishedBundle = {
  series: { retrievedAt: string; series: PublishedSeries[]; failures: { source: string; error: string }[] } | null
  news: { retrievedAt: string; source: string | null; items: PublishedNewsItem[] } | null
  estimates: { retrievedAt: string; method: string; ifs: string; edges: LinkEstimate[] } | null
  findings: FindingsFile | null
}

async function readJson<T>(file: string): Promise<T | null> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}${file}`)
    const text = await response.text()
    const trimmed = text.trim()
    if (!response.ok || (!trimmed.startsWith('{') && !trimmed.startsWith('['))) return null
    return JSON.parse(trimmed) as T
  } catch {
    return null
  }
}

export async function loadPublished(): Promise<PublishedBundle> {
  const [series, news, estimates, findings] = await Promise.all([
    readJson<PublishedBundle['series']>('data/series.json'),
    readJson<PublishedBundle['news']>('data/news.json'),
    readJson<PublishedBundle['estimates']>('data/estimates.json'),
    readJson<FindingsFile>('findings/latest.json'),
  ])
  return { series, news, estimates, findings }
}

export function latestPublished(series: PublishedSeries): PublishedPoint | null {
  return series.points.length ? series.points[series.points.length - 1] : null
}
