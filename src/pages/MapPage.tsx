import { useEffect, useState } from 'react'
import { HiddenNote, ShockMark } from '../components/Bits'
import { StageStrip } from '../components/StageStrip'
import { SystemMap } from '../components/SystemMap'
import { Spark } from '../components/Spark'
import { MAP_EDGES, MAP_NODES } from '../data/system'
import { CLA_LABEL, STEEP_LABEL, formatStat } from '../lib/labels'
import type { LinkEstimate } from '../lib/published'
import { latestPoint, loadSeries, seriesHref, type LoadedSeries } from '../lib/series'
import { usePageTitle } from '../lib/title'
import { usePublished } from '../lib/usePublished'
import { useApp } from '../state/app-context'

export function MapPage() {
  const { state } = useApp()
  const [selected, setSelected] = useState<{ id: string; kind: 'node' | 'edge' }>({ id: 'youth', kind: 'node' })
  const [series, setSeries] = useState<LoadedSeries[]>([])
  const published = usePublished()
  usePageTitle('Map & interpret')

  useEffect(() => {
    let cancel = false
    loadSeries().then((items) => {
      if (!cancel) setSeries(items)
    })
    return () => {
      cancel = true
    }
  }, [])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(`node-${selected.id}`)?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
  }, [selected])

  const node = MAP_NODES.find((item) => item.id === selected.id)
  const edge = MAP_EDGES.find((item) => item.id === selected.id)

  return (
    <div>
      <StageStrip current="map" />
      <header className="mt-6 max-w-3xl">
        <p className="eyebrow">04 · Map & interpret</p>
        <h1 className="serif mt-2 text-4xl md:text-5xl">Map & interpret</h1>
        <p className="lede mt-3">A working drawing of how the forces act on each other. A solid blue arrow is a positive link. A dashed navy arrow is a negative link. A dotted line is contested and carries no weight.</p>
      </header>
      <div className="mt-6 grid gap-4 xl:grid-cols-[240px_1fr]">
        <div>
          <h2 className="font-semibold">Nodes</h2>
          <ul className="mt-2 grid max-h-[640px] gap-1 overflow-y-auto">
            {MAP_NODES.map((item) => (
              <li key={item.id}>
                <button
                  id={`node-${item.id}`}
                  type="button"
                  aria-pressed={selected.kind === 'node' && selected.id === item.id}
                  onClick={() => setSelected({ id: item.id, kind: 'node' })}
                  className="w-full rounded-xl border border-transparent px-2 py-2 text-left hover:bg-wash aria-pressed:border-azure aria-pressed:bg-azure"
                >
                  <span className="block font-semibold">{item.label}</span>
                  <span className="footnote">
                    {STEEP_LABEL[item.steep]} · {CLA_LABEL[item.cla]}
                    {item.shock ? ' · Shock' : ''} · {item.stability}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <SystemMap selectedId={selected.id} onSelect={(id, kind) => id && setSelected({ id, kind })} />
      </div>
      <section className="mt-4" aria-live="polite">
        {node && selected.kind === 'node' ? (
          <NodeDetail nodeId={node.id} series={series} stealth={state.stealth} />
        ) : edge && selected.kind === 'edge' ? (
          <article className="card">
            <p className="footnote">Link</p>
            <h2 className="serif mt-1 text-3xl">
              {MAP_NODES.find((item) => item.id === edge.source)?.label} → {MAP_NODES.find((item) => item.id === edge.target)?.label}
            </h2>
            <p className="mt-3">
              <span className="font-semibold">{edge.polarity === 'positive' ? 'Positive' : 'Negative'}</span>
              {' · '}
              {edge.lag} lag
              {edge.contested ? ' · Contested, no weight' : ''}
            </p>
            <p className="mt-3 leading-relaxed">{edge.note}</p>
            <EstimateBlock estimate={published.bundle?.estimates?.edges.find((item) => item.edgeId === edge.id) ?? null} method={published.bundle?.estimates?.method ?? ''} ifs={published.bundle?.estimates?.ifs ?? ''} />
          </article>
        ) : (
          <article className="card">
            <h2 className="serif text-2xl">Select a node</h2>
            <p className="mt-2">Its data, sources and assumptions will sit here. Click the canvas background to clear the selection.</p>
          </article>
        )}
      </section>
    </div>
  )
}

function EstimateBlock({ estimate, method, ifs }: { estimate: LinkEstimate | null; method: string; ifs: string }) {
  if (!estimate) {
    return <p className="footnote mt-4">The historical estimate for this link is not in the scheduled file yet. The sign and lag above are the working assumption.</p>
  }
  const computed = estimate.computed
  return (
    <div className="mt-4 border-t border-line pt-4">
      <h3 className="font-semibold">{estimate.status === 'estimated' ? 'Historical estimate' : 'Working assumption kept'}</h3>
      <p className="mt-2 leading-relaxed">{estimate.reason}</p>
      {estimate.proxy ? <p className="footnote mt-2">{estimate.proxy}</p> : null}
      {computed ? (
        <dl className="mt-3 grid gap-2 sm:grid-cols-2">
          <div>
            <dt className="footnote">Lag</dt>
            <dd>{computed.lagYears} year{computed.lagYears === 1 ? '' : 's'}</dd>
          </div>
          <div>
            <dt className="footnote">Correlation</dt>
            <dd>{computed.r}</dd>
          </div>
          <div>
            <dt className="footnote">Beta, with standard error</dt>
            <dd>
              {computed.beta} ± {computed.se}
            </dd>
          </div>
          <div>
            <dt className="footnote">Sample</dt>
            <dd>
              {computed.n} years, {computed.fromYear}–{computed.toYear}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="footnote">Series</dt>
            <dd>
              {computed.source.label} → {computed.target.label}
            </dd>
          </div>
        </dl>
      ) : null}
      <p className="mt-3">Beta is in the units of the two series. A positive beta means they rose and fell together in this sample. {estimate.probabilityNote}</p>
      {method ? <p className="footnote mt-2">{method}</p> : null}
      {ifs ? <p className="footnote mt-2">{ifs}</p> : null}
    </div>
  )
}

function NodeDetail({ nodeId, series, stealth }: { nodeId: string; series: LoadedSeries[]; stealth: boolean }) {
  const node = MAP_NODES.find((item) => item.id === nodeId)
  if (!node) return null
  const attached = series.filter((item) => node.series?.includes(item.code))
  return (
    <article className="card">
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip">Example reading</span>
        <span className="chip">{STEEP_LABEL[node.steep]}</span>
        <span className="chip">{CLA_LABEL[node.cla]}</span>
        <span className="chip">{node.stability}</span>
        {node.shock ? <ShockMark /> : null}
      </div>
      <h2 className="serif mt-3 text-3xl">{node.label}</h2>
      <p className="mt-3 leading-relaxed">{node.summary}</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div>
          <h3 className="font-semibold">Data</h3>
          {attached.length === 0 ? (
            <p className="footnote mt-2">No public series is attached. The reading is qualitative. A figure here would have been invented, so none is shown.</p>
          ) : (
            <ul className="mt-2 grid gap-3">
              {attached.map((item) => {
                const latest = latestPoint(item)
                const unit = item.unit === '%' ? '%' : ''
                return (
                  <li key={item.code}>
                    <p className="font-semibold">
                      {formatStat(latest.value)}
                      {unit} <span className="footnote font-normal">in {latest.year}</span>
                    </p>
                    <p className="footnote">{item.name}</p>
                    <Spark points={item.points} />
                    <p className="footnote mt-1">{item.origin === 'live' ? 'Live series' : 'Cached series'} · {item.note}</p>
                    <a className="text-link" href={seriesHref(item.code)} target="_blank" rel="noreferrer">
                      Open the series
                    </a>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
        <div>
          <h3 className="font-semibold">Assumptions</h3>
          <ul className="mt-2 grid gap-2">
            {node.assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="font-semibold">Sources</h3>
          <ul className="mt-2 grid gap-2">
            {node.sources.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-4">
        {node.stability === 'stable' && node.probability ? (
          <p className="leading-relaxed">{node.probability}</p>
        ) : (
          <p>Probability withheld. This structure is {node.stability === 'contested' ? 'contested' : 'still emerging'}.</p>
        )}
      </div>
      {node.worldview ? (
        <div className="mt-4">{stealth ? <HiddenNote label="Worldview" /> : <Layer title="Worldview" text={node.worldview} />}</div>
      ) : null}
      {node.myth ? <div className="mt-3">{stealth ? <HiddenNote label="Myth and metaphor" /> : <Layer title="Myth and metaphor" text={node.myth} />}</div> : null}
    </article>
  )
}

function Layer({ title, text }: { title: string; text: string }) {
  return (
    <section>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 leading-relaxed">{text}</p>
    </section>
  )
}
