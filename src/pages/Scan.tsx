import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Empty, ShockMark } from '../components/Bits'
import { Spark } from '../components/Spark'
import { StageStrip } from '../components/StageStrip'
import { WDI_RETRIEVED_ON } from '../data/wdi'
import { Suggest } from '../components/Suggest'
import { countryName } from '../lib/projects'
import type { ProjectSignal } from '../types'
import { CLA_LABEL, STEEP_LABEL, formatCalled, formatStat, hiddenLayer } from '../lib/labels'
import { latestPublished, type PublishedNewsItem } from '../lib/published'
import { latestPoint, loadSeries, seriesHref, type LoadedSeries } from '../lib/series'
import { usePublished } from '../lib/usePublished'
import { usePageTitle } from '../lib/title'
import { useApp, useProject } from '../state/app-context'
import type { ClaLayer, Steep } from '../types'

const EMPTY_SERIES: LoadedSeries[] = []

type FeedItem = {
  id: string
  title: string
  summary: string
  source: string
  href?: string
  dateLabel: string
  steep: Steep
  cla: ClaLayer
  shock?: boolean
  kind: 'example' | 'own' | 'ai' | 'live' | 'cache' | 'published' | 'headline'
  points?: LoadedSeries['points']
  sort: string
}

function fromProject(signal: ProjectSignal): FeedItem {
  return {
    id: signal.id,
    title: signal.title,
    summary: signal.summary,
    source: signal.source,
    href: signal.href,
    dateLabel: formatCalled(signal.date),
    steep: signal.steep,
    cla: signal.cla,
    shock: signal.shock,
    kind: signal.origin === 'ai' ? 'ai' : signal.origin === 'own' ? 'own' : 'example',
    sort: signal.date,
  }
}

function fromSeries(series: LoadedSeries, country: string): FeedItem {
  const latest = latestPoint(series)
  const unit = series.unit === '%' ? '%' : ''
  return {
    id: `wb:${series.code}`,
    title: series.name,
    summary: `${formatStat(latest.value)}${unit} in ${latest.year}. ${series.note}`,
    source: 'World Bank, World Development Indicators',
    href: seriesHref(series.code, country),
    dateLabel: String(latest.year),
    steep: series.steep,
    cla: 'litany',
    kind: series.origin === 'live' ? 'live' : 'cache',
    points: series.points,
    sort: `${latest.year}-12-31`,
  }
}

function publishedCards(bundle: ReturnType<typeof usePublished>['bundle']): FeedItem[] {
  if (!bundle) return []
  const cards: FeedItem[] = []
  for (const item of bundle.series?.series ?? []) {
    if (item.source === 'World Bank') continue
    const latest = latestPublished(item)
    const unit = item.unit === '%' ? '%' : item.unit ? ` ${item.unit}` : ''
    cards.push({
      id: item.id,
      title: item.name,
      summary: latest ? `${formatStat(latest.value)}${unit} in ${latest.year}. ${item.note}` : item.note,
      source: item.source,
      href: item.href,
      dateLabel: latest ? String(latest.year) : bundle.series?.retrievedAt.slice(0, 10) ?? '',
      steep: item.steep,
      cla: 'litany',
      kind: 'published',
      sort: latest ? `${latest.year}-06-01` : '1990-01-01',
    })
  }
  const news = bundle.news
  news?.items.forEach((item: PublishedNewsItem, index) => {
    cards.push({
      id: `news-${index}-${item.title.slice(0, 24)}`,
      title: item.title,
      summary: `${item.source}. A headline from the scheduled pull. It is something to read, not a claim about 2040.`,
      source: item.source,
      href: item.link || undefined,
      dateLabel: item.date || news.retrievedAt.slice(0, 10),
      steep: 'political',
      cla: 'litany',
      kind: 'headline',
      sort: news.retrievedAt,
    })
  })
  return cards
}

export function Scan() {
  const project = useProject()
  const { state, toggleStar, dismissSignal, restoreSignal, addComment, updateProject } = useApp()
  const [pack, setPack] = useState<{ country: string; series: LoadedSeries[]; missed: number; failed: boolean } | null>(null)
  const [draftTitle, setDraftTitle] = useState('')
  const [draftSummary, setDraftSummary] = useState('')
  const [draftSource, setDraftSource] = useState('')
  const [draftSteep, setDraftSteep] = useState<Steep>('social')
  const [draftCla, setDraftCla] = useState<ClaLayer>('litany')
  const [steep, setSteep] = useState<Steep | 'all'>('all')
  const [cla, setCla] = useState<ClaLayer | 'all'>('all')
  const [query, setQuery] = useState('')
  const [starredOnly, setStarredOnly] = useState(false)
  const [shockOnly, setShockOnly] = useState(false)
  const [showDismissed, setShowDismissed] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const published = usePublished()
  usePageTitle('Scan')

  useEffect(() => {
    if (!project.country) return
    let cancel = false
    const country = project.country
    loadSeries(country)
      .then((result) => {
        if (cancel) return
        setPack({
          country,
          series: result.series,
          missed: result.missed,
          failed: country === 'ZAF' ? result.series.every((item) => item.origin === 'cache') : result.series.length === 0,
        })
      })
      .catch(() => {
        if (!cancel) setPack({ country, series: [], missed: 0, failed: true })
      })
    return () => {
      cancel = true
    }
  }, [project.country])

  const ready = pack && pack.country === project.country ? pack : null
  const series = project.country ? (ready?.series ?? null) : EMPTY_SERIES
  const missed = ready?.missed ?? 0
  const failed = ready?.failed ?? false

  const feed = useMemo(() => {
    const live = (series ?? []).map((item) => fromSeries(item, project.country))
    const extra = project.country === 'ZAF' ? publishedCards(published.bundle) : []
    return [...project.signals.map(fromProject), ...extra, ...live].sort((a, b) => b.sort.localeCompare(a.sort))
  }, [series, published.bundle, project.signals, project.country])

  const hiddenCount = feed.filter((item) => hiddenLayer(item.cla, state.stealth)).length
  const visible = feed.filter((item) => {
    if (hiddenLayer(item.cla, state.stealth)) return false
    const interaction = project.signalNotes[item.id]
    if (interaction?.dismissed && !showDismissed) return false
    if (starredOnly && !interaction?.starred) return false
    if (shockOnly && !item.shock) return false
    if (steep !== 'all' && item.steep !== steep) return false
    if (cla !== 'all' && item.cla !== cla) return false
    if (query) {
      const hay = `${item.title} ${item.summary} ${item.source}`.toLowerCase()
      if (!hay.includes(query.toLowerCase())) return false
    }
    return true
  })

  const liveCount = series?.filter((item) => item.origin === 'live').length ?? 0

  return (
    <div>
      <StageStrip current="scan" />
      <header className="mt-6 max-w-3xl">
        <p className="eyebrow">03 · Scan</p>
        <h1 className="serif mt-2 text-4xl md:text-5xl">Scan</h1>
        <p className="lede mt-3">Evidence from the world, tagged by STEEP and by Causal Layered Analysis. Star what the room should keep. Dismiss what it should set down. A comment is a person’s judgement.</p>
      </header>
      <Suggest stage="scan" />
      {project.kind === 'own' ? (
        <form
          className="card mt-4 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            if (!draftTitle.trim()) return
            updateProject((item) => ({
              ...item,
              signals: [
                {
                  id: crypto.randomUUID(),
                  title: draftTitle.trim(),
                  summary: draftSummary.trim(),
                  source: draftSource.trim() || 'Noted in this project.',
                  date: new Date().toISOString().slice(0, 10),
                  steep: draftSteep,
                  cla: draftCla,
                  origin: 'own',
                },
                ...item.signals,
              ],
            }))
            setDraftTitle('')
            setDraftSummary('')
            setDraftSource('')
          }}
        >
          <h2 className="font-semibold">Add a signal</h2>
          <label className="field">
            <span>Title</span>
            <input value={draftTitle} onChange={(event) => setDraftTitle(event.target.value)} required />
          </label>
          <label className="field">
            <span>Summary</span>
            <textarea value={draftSummary} onChange={(event) => setDraftSummary(event.target.value)} />
          </label>
          <label className="field">
            <span>Source</span>
            <input value={draftSource} onChange={(event) => setDraftSource(event.target.value)} placeholder="A page a person could open" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="field">
              <span>STEEP</span>
              <select value={draftSteep} onChange={(event) => setDraftSteep(event.target.value as Steep)}>
                {Object.entries(STEEP_LABEL).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>CLA</span>
              <select value={draftCla} onChange={(event) => setDraftCla(event.target.value as ClaLayer)}>
                {Object.entries(CLA_LABEL).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button type="submit" className="btn w-fit">
            Add signal
          </button>
        </form>
      ) : null}
      <div className="card mt-6" role="status" aria-live="polite" aria-busy={series === null}>
        <h2 className="font-semibold">World Bank series{project.country ? ` · ${countryName(project.country)}` : ''}</h2>
        {!project.country ? <p className="mt-2">No country is set, so the World Bank is not called. Choose one on Locate when a single country is the system. You can still add signals by hand.</p> : null}
        {project.country && series === null ? <p className="mt-2">Checking the World Bank API for {countryName(project.country)}.</p> : null}
        {project.country && series && !failed ? (
          <p className="mt-2">
            {liveCount} series refreshed from the World Bank API for {countryName(project.country)} just now.
            {project.country === 'ZAF' && liveCount < series.length ? ` ${series.length - liveCount} stayed on the cached retrieval of ${WDI_RETRIEVED_ON}.` : ' Each card carries the official indicator name.'}
            {missed ? ` ${missed} ${missed === 1 ? 'indicator' : 'indicators'} did not return. No other country’s figures were substituted.` : ''}
          </p>
        ) : null}
        {project.country && series && failed ? (
          <p className="mt-2">
            {project.country === 'ZAF'
              ? `The live pull did not succeed. The cached public series from ${WDI_RETRIEVED_ON} is shown. No substitute figures were invented.`
              : `The live pull for ${countryName(project.country)} did not succeed. The South African cache is not shown in its place.`}
          </p>
        ) : null}
        <p className="footnote mt-2">
          These numbers are evidence of the recent past. They are not a pathway to 2040.
          {project.country === 'ZAF' ? ' Modelled ILO unemployment is not the Statistics South Africa rate.' : ' Modelled ILO unemployment is not a national statistical office rate.'}
        </p>
        {project.country === 'ZAF' && published.bundle?.findings ? (
          <div className="mt-4 border-t border-line pt-3">
            <p className="chip">Evidence · {published.bundle.findings.retrievedAt.slice(0, 16).replace('T', ' ')} UTC</p>
            <p className="mt-2 whitespace-pre-wrap leading-relaxed">{published.bundle.findings.text}</p>
            <p className="footnote mt-2">
              Model step: {published.bundle.findings.llm.status}
              {published.bundle.findings.llm.model ? ` · ${published.bundle.findings.llm.model}` : ''}
              {published.bundle.findings.llm.detail ? ` · ${published.bundle.findings.llm.detail}` : ''}
            </p>
          </div>
        ) : null}
        {project.country === 'ZAF' && published.status === 'ready' && !published.bundle?.series ? (
          <p className="footnote mt-3">The scheduled data file is not in this build yet. World Bank cards above still load in the browser, with the cached series as fallback.</p>
        ) : null}
      </div>
      <form className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4" onSubmit={(event) => event.preventDefault()}>
        <label className="field md:col-span-2">
          <span>Search</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Unemployment, trust, freight…" />
        </label>
        <label className="field">
          <span>STEEP</span>
          <select value={steep} onChange={(event) => setSteep(event.target.value as Steep | 'all')}>
            <option value="all">All domains</option>
            {Object.entries(STEEP_LABEL).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>CLA layer</span>
          <select value={cla} onChange={(event) => setCla(event.target.value as ClaLayer | 'all')}>
            <option value="all">All layers</option>
            {Object.entries(CLA_LABEL).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-wrap gap-2 md:col-span-2 xl:col-span-4">
          <button type="button" className="btn-quiet" aria-pressed={starredOnly} onClick={() => setStarredOnly((value) => !value)}>
            Starred
          </button>
          <button type="button" className="btn-quiet" aria-pressed={shockOnly} onClick={() => setShockOnly((value) => !value)}>
            Shocks
          </button>
          <button type="button" className="btn-quiet" aria-pressed={showDismissed} onClick={() => setShowDismissed((value) => !value)}>
            Show dismissed
          </button>
        </div>
      </form>
      {state.stealth && hiddenCount > 0 ? (
        <p className="footnote mt-4">{hiddenCount} worldview or myth signals are covered while stealth mode is on.</p>
      ) : null}
      {visible.length === 0 ? (
        <div className="mt-4">
          <Empty title="Nothing in this view">
            Every signal here is dismissed, filtered, or covered. Clear a filter, or show dismissed signals and restore one.
          </Empty>
        </div>
      ) : (
        <ol className="mt-4 grid gap-3">
          {visible.map((item) => {
            const interaction = project.signalNotes[item.id] ?? { starred: false, dismissed: false, comments: [] }
            const open = openId === item.id
            return (
              <li key={item.id} className="card">
                <div className="flex flex-wrap items-center gap-2">
                  {item.kind === 'example' ? <span className="chip">Example</span> : null}
                  {item.kind === 'own' ? <span className="chip">This project</span> : null}
                  {item.kind === 'ai' ? <span className="chip">AI-drafted evidence</span> : null}
                  {item.kind === 'live' ? <span className="chip">Live series</span> : null}
                  {item.kind === 'cache' ? <span className="chip">Cached series</span> : null}
                  {item.kind === 'published' ? <span className="chip">Scheduled pull</span> : null}
                  {item.kind === 'headline' ? <span className="chip">Headline</span> : null}
                  <span className="chip">{STEEP_LABEL[item.steep]}</span>
                  <span className="chip">{CLA_LABEL[item.cla]}</span>
                  {item.shock ? <ShockMark /> : null}
                  {interaction.dismissed ? <span className="footnote">Dismissed</span> : null}
                </div>
                <h2 className="serif mt-3 text-2xl">{item.title}</h2>
                <p className="mt-2 leading-relaxed">{item.summary}</p>
                {item.points ? <Spark points={item.points} /> : null}
                <p className="footnote mt-3">
                  {item.dateLabel} · {item.source}
                  {item.href ? (
                    <>
                      {' '}
                      ·{' '}
                      <a className="text-link" href={item.href} target="_blank" rel="noreferrer">
                        Open the series
                      </a>
                    </>
                  ) : null}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className="btn-quiet" aria-pressed={interaction.starred} onClick={() => toggleStar(item.id)}>
                    {interaction.starred ? 'Starred' : 'Star'}
                  </button>
                  {interaction.dismissed ? (
                    <button type="button" className="btn-quiet" onClick={() => restoreSignal(item.id)}>
                      Restore
                    </button>
                  ) : (
                    <button type="button" className="btn-quiet" onClick={() => dismissSignal(item.id)}>
                      Dismiss
                    </button>
                  )}
                  <button type="button" className="btn-quiet" aria-expanded={open} onClick={() => setOpenId(open ? null : item.id)}>
                    Comments ({interaction.comments.length})
                  </button>
                </div>
                {open ? <Comments id={item.id} comments={interaction.comments} onAdd={addComment} /> : null}
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}

function Comments({
  id,
  comments,
  onAdd,
}: {
  id: string
  comments: { id: string; author: string; text: string; at: string; example?: boolean }[]
  onAdd: (id: string, text: string) => void
}) {
  const [text, setText] = useState('')
  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!text.trim()) return
    onAdd(id, text)
    setText('')
  }
  return (
    <div className="mt-4 border-t border-line pt-4">
      {comments.length === 0 ? <p className="footnote">No comments yet. A comment is a person’s judgement on this evidence.</p> : null}
      <ul className="grid gap-3">
        {comments.map((comment) => (
          <li key={comment.id}>
            <p className="footnote">
              {comment.author} · {formatCalled(comment.at)} {comment.example ? '· Example' : null}
            </p>
            <p className="mt-1">{comment.text}</p>
          </li>
        ))}
      </ul>
      <form onSubmit={onSubmit} className="mt-3">
        <label className="field">
          <span>Comment</span>
          <textarea value={text} onChange={(event) => setText(event.target.value)} maxLength={600} required />
        </label>
        <button type="submit" className="btn mt-3">
          Add comment
        </button>
      </form>
    </div>
  )
}
