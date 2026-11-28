import { useEffect, useState } from 'react'
import { HiddenNote, ShockMark } from '../components/Bits'
import { StageStrip } from '../components/StageStrip'
import { Suggest } from '../components/Suggest'
import { SystemMap } from '../components/SystemMap'
import { Spark } from '../components/Spark'
import { CLA_LABEL, STEEP_LABEL, formatStat } from '../lib/labels'
import type { LinkEstimate } from '../lib/published'
import { latestPoint, loadSeries, seriesHref, type LoadedSeries } from '../lib/series'
import { usePageTitle } from '../lib/title'
import { usePublished } from '../lib/usePublished'
import { useApp, useProject } from '../state/app-context'
import type { ClaLayer, ProjectNode, Steep } from '../types'

export function MapPage() {
  const project = useProject()
  const { state, updateProject } = useApp()
  const nodes = project.nodes
  const edges = project.edges
  const [selected, setSelected] = useState<{ id: string; kind: 'node' | 'edge' }>({ id: nodes[0]?.id ?? '', kind: 'node' })
  const [seriesPack, setSeriesPack] = useState<{ country: string; series: LoadedSeries[] } | null>(null)
  const [label, setLabel] = useState('')
  const [summary, setSummary] = useState('')
  const [steep, setSteep] = useState<Steep>('social')
  const [cla, setCla] = useState<ClaLayer>('systemic')
  const published = usePublished()
  usePageTitle('Map & interpret')

  useEffect(() => {
    if (!project.country) return
    let cancel = false
    const country = project.country
    loadSeries(country).then((result) => {
      if (!cancel) setSeriesPack({ country, series: result.series })
    })
    return () => {
      cancel = true
    }
  }, [project.country])

  const series = seriesPack && seriesPack.country === project.country ? seriesPack.series : []

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(`node-${selected.id}`)?.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
  }, [selected])

  const node = nodes.find((item) => item.id === selected.id)
  const edge = edges.find((item) => item.id === selected.id)

  return (
    <div>
      <StageStrip current="map" />
      <header className="mt-6 max-w-3xl">
        <p className="eyebrow">04 · Map & interpret</p>
        <h1 className="serif mt-2 text-4xl md:text-5xl">Map & interpret</h1>
        <p className="lede mt-3">A working drawing of how the forces act on each other. A solid blue arrow is a positive link. A dashed navy arrow is a negative link. A dotted line is contested and carries no weight.</p>
      </header>
      <Suggest stage="map" />
      {project.kind === 'own' ? (
        <form
          className="card mt-4 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            if (!label.trim()) return
            const id = crypto.randomUUID()
            updateProject((item) => ({
              ...item,
              nodes: [
                ...item.nodes,
                {
                  id,
                  label: label.trim(),
                  summary: summary.trim(),
                  steep,
                  cla,
                  stability: 'emergent',
                  x: 80 + (item.nodes.length % 4) * 180,
                  y: 80 + Math.floor(item.nodes.length / 4) * 150,
                  assumptions: [],
                  sources: [],
                  origin: 'own',
                },
              ],
            }))
            setLabel('')
            setSummary('')
            setSelected({ id, kind: 'node' })
          }}
        >
          <h2 className="font-semibold">Add a node</h2>
          <label className="field">
            <span>Label</span>
            <input value={label} onChange={(event) => setLabel(event.target.value)} required />
          </label>
          <label className="field">
            <span>How it acts</span>
            <textarea value={summary} onChange={(event) => setSummary(event.target.value)} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="field">
              <span>STEEP</span>
              <select value={steep} onChange={(event) => setSteep(event.target.value as Steep)}>
                {Object.entries(STEEP_LABEL).map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>CLA</span>
              <select value={cla} onChange={(event) => setCla(event.target.value as ClaLayer)}>
                {Object.entries(CLA_LABEL).map(([id, name]) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button type="submit" className="btn w-fit">
            Add node
          </button>
        </form>
      ) : null}
      <div className="mt-6 grid gap-4 xl:grid-cols-[240px_1fr]">
        <div>
          <h2 className="font-semibold">Nodes</h2>
          <ul className="mt-2 grid max-h-[640px] gap-1 overflow-y-auto">
            {nodes.map((item) => (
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
        {nodes.length ? (
          <SystemMap nodes={nodes} edges={edges} selectedId={selected.id} onSelect={(id, kind) => id && setSelected({ id, kind })} />
        ) : (
          <p className="card">No nodes yet. Add a force, or accept a suggestion. The drawing stays empty until then.</p>
        )}
      </div>
      <section className="mt-4" aria-live="polite">
        {node && selected.kind === 'node' ? (
          <NodeDetail node={node} series={series} stealth={state.stealth} country={project.country || 'ZAF'} />
        ) : edge && selected.kind === 'edge' ? (
          <article className="card">
            <p className="footnote">Link{edge.origin === 'ai' ? ' · AI-drafted evidence, not a forecast' : ''}</p>
            <h2 className="serif mt-1 text-3xl">
              {nodes.find((item) => item.id === edge.source)?.label} → {nodes.find((item) => item.id === edge.target)?.label}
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

function NodeDetail({ node, series, stealth, country }: { node: ProjectNode; series: LoadedSeries[]; stealth: boolean; country: string }) {
  const attached = series.filter((item) => node.series?.includes(item.code))
  return (
    <article className="card">
      <div className="flex flex-wrap items-center gap-2">
        <span className="chip">{node.origin === 'example' ? 'Example reading' : node.origin === 'ai' ? 'AI-drafted evidence' : 'This project'}</span>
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
                    <a className="text-link" href={seriesHref(item.code, country)} target="_blank" rel="noreferrer">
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
