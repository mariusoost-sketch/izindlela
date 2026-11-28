import { useState } from 'react'
import { LayerList } from '../components/Bits'
import { StageStrip } from '../components/StageStrip'
import { Suggest } from '../components/Suggest'
import { INDICATORS, scoreAll, shiftWord } from '../lib/model'
import { NEUTRAL_DRIVERS } from '../lib/projects'
import { usePageTitle } from '../lib/title'
import { useApp, useProject } from '../state/app-context'
import { activeDrivers } from '../state/drivers'
import { DRIVER_IDS, type DriverId } from '../types'

const DRIVER_COPY: Record<DriverId, { label: string; hint: string }> = {
  energy: { label: 'Energy reliability', hint: 'Higher means a grid people can plan a week around.' },
  pathways: { label: 'Reach of youth pathways', hint: 'Higher means the route extends beyond the already connected.' },
  fiscal: { label: 'Fiscal room', hint: 'Higher means more room to fund a transition without a debt scare.' },
  climate: { label: 'Climate and water pressure', hint: 'Higher means more frequent shocks.' },
  trust: { label: 'Institutional trust', hint: 'Higher means a belief that a public promise can be kept.' },
}

export function Explore() {
  const project = useProject()
  const { state, setScenario, setDriver, resetDrivers, updateProject } = useApp()
  const [name, setName] = useState('')
  const [logic, setLogic] = useState('')
  const [assumptions, setAssumptions] = useState('')
  usePageTitle('Explore')
  const scenarios = project.scenarios
  const scenario = scenarios.find((item) => item.id === project.scenarioId) ?? scenarios[0]
  const drivers = activeDrivers(project)
  const base = scenario ? scoreAll(scenario.drivers) : scoreAll(drivers)
  const now = scoreAll(drivers)

  function move(id: DriverId, value: number) {
    setDriver({ ...drivers, [id]: value })
  }

  return (
    <div>
      <StageStrip current="explore" />
      <header className="mt-6 max-w-3xl">
        <p className="eyebrow">05 · Explore</p>
        <h1 className="serif mt-2 text-4xl md:text-5xl">Explore</h1>
        <p className="lede mt-3">Pathways, side by side. They are plausible stories for the room to stress, not futures the project predicts.</p>
      </header>
      <Suggest stage="explore" />
      {project.kind === 'own' ? (
        <form
          className="card mt-4 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            if (!name.trim() && !logic.trim()) return
            const id = crypto.randomUUID()
            updateProject((item) => ({
              ...item,
              scenarioId: item.scenarioId || id,
              scenarios: [
                ...item.scenarios,
                {
                  id,
                  name: name.trim() || 'Untitled pathway',
                  gist: logic.trim(),
                  pathway: '',
                  clientTest: 'Held up against the project question. Not a forecast.',
                  assumptions: assumptions.split('\n').map((line) => line.trim()).filter(Boolean),
                  drivers: { ...NEUTRAL_DRIVERS },
                  layers: [],
                  origin: 'own',
                },
              ],
            }))
            setName('')
            setLogic('')
            setAssumptions('')
            setScenario(id)
          }}
        >
          <h2 className="font-semibold">Add a pathway</h2>
          <label className="field">
            <span>Name</span>
            <input value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="field">
            <span>Logic</span>
            <textarea value={logic} onChange={(event) => setLogic(event.target.value)} placeholder="The story, not a prediction." />
          </label>
          <label className="field">
            <span>Assumptions, one line each</span>
            <textarea value={assumptions} onChange={(event) => setAssumptions(event.target.value)} />
          </label>
          <button type="submit" className="btn w-fit">
            Add pathway
          </button>
        </form>
      ) : null}
      {!scenario ? <p className="card mt-4">No pathways yet. Add one, or accept a suggestion. The stress-test waits until a story is in the room.</p> : null}
      {scenario ? (
      <>
      <div className="mt-6 flex gap-2 overflow-x-auto lg:hidden" role="tablist" aria-label="Scenarios">
        {scenarios.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={item.id === scenario.id} className="btn-quiet whitespace-nowrap" onClick={() => setScenario(item.id)}>
            {item.name}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-3 xl:grid-cols-4">
        {scenarios.map((item) => {
          const selected = item.id === scenario.id
          return (
            <article key={item.id} className={`card flex h-full flex-col ${selected ? 'border-azure bg-wash xl:bg-white' : ''}`}>
              <h2 className="serif text-2xl">{item.name}</h2>
              <p className="mt-2 leading-relaxed">{item.gist}</p>
              <p className="footnote mt-3">{item.pathway}</p>
              <p className="mt-3">
                <span className="font-semibold">Against the client’s sentence. </span>
                {item.clientTest}
              </p>
              <button type="button" className="btn mt-auto w-full" aria-pressed={selected} onClick={() => setScenario(item.id)}>
                {selected ? 'Stressing this pathway' : 'Stress this pathway'}
              </button>
            </article>
          )
        })}
      </div>
      <section className="mt-8 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]" aria-labelledby="stress-heading">
        <div className="card">
          <h2 id="stress-heading" className="serif text-3xl">
            Assumptions stress-test
          </h2>
          <p className="mt-2 leading-relaxed">
            Illustrative sensitivity inside “{scenario.name}”. The sliders are the assumptions this pathway is standing on. The index moves so the room can see a direction. Cite the sources, not the index.
          </p>
          <div className="mt-4 grid gap-2">
            {DRIVER_IDS.map((id) => (
              <label key={id} className="field">
                <span>
                  {DRIVER_COPY[id].label}: {drivers[id]}
                </span>
                <span className="footnote mt-1 font-normal">{DRIVER_COPY[id].hint}</span>
                <input type="range" min={0} max={100} value={drivers[id]} onChange={(event) => move(id, Number(event.target.value))} />
              </label>
            ))}
          </div>
          <button type="button" className="btn-quiet mt-2" onClick={resetDrivers}>
            Return to this pathway’s assumptions
          </button>
          <h3 className="mt-5 font-semibold">Assumptions in the story</h3>
          <ul className="mt-2 grid gap-2">
            {scenario.assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <ul className="grid gap-3">
            {INDICATORS.map((indicator) => {
              const value = now[indicator.id]
              const delta = value - base[indicator.id]
              return (
                <li key={indicator.id} className="card">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="font-semibold">{indicator.label}</h3>
                    <span className="serif text-3xl">{value}</span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper">
                    <div className="h-full bg-navy" style={{ width: `${value}%` }} />
                  </div>
                  <p className="footnote mt-2">
                    {shiftWord(delta)} ({delta > 0 ? '+' : ''}
                    {delta} on the illustration). Compared with this pathway’s starting assumptions.
                  </p>
                </li>
              )
            })}
          </ul>
          <details className="card mt-3">
            <summary className="cursor-pointer font-semibold">Show the weights in this illustration</summary>
            <div className="mt-3 overflow-x-auto">
              <table className="data min-w-[640px]">
                <thead>
                  <tr>
                    <th>Indicator</th>
                    {DRIVER_IDS.map((id) => (
                      <th key={id}>{DRIVER_COPY[id].label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {INDICATORS.map((indicator) => (
                    <tr key={indicator.id}>
                      <th scope="row">{indicator.label}</th>
                      {DRIVER_IDS.map((id) => (
                        <td key={id}>{indicator.weights[id] ?? 0}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="footnote mt-3">A positive weight means a higher slider raises the index. Climate pressure is signed the other way. Reliability is not cleanliness: the ecological index does not score the carbon of the grid.</p>
          </details>
        </div>
      </section>
      <section className="card mt-4 border-t-4 border-t-navy">
        <h2 className="serif text-2xl">Where a probability is warranted</h2>
        <p className="mt-3 leading-relaxed">
          {project.kind === 'example'
            ? 'The demographic structure is stable. People who will turn 15 before 2035 are already born. It is very likely — a directional probability, not a computed percentage — that a large cohort will be seeking first work through the early 2030s. Confirm the count in the UN World Population Prospects before a real project cites one.'
            : 'A probability belongs only where the causal structure is stable. These pathways are stories to stress. They are not forecasts, and the sliders are not a model of this country.'}
        </p>
        <p className="mt-3 leading-relaxed">The sliders do not move that probability. They illustrate pathways, absorption and the compact, where the structure is contested and a probability is withheld.</p>
        <p className="footnote mt-3">
          Links that have annual series also carry a lagged regression on the map. Where the sample is thin, the working assumption stays, and it is labelled as an assumption. International Futures (IFs) is a next step. This pilot does not call it.
        </p>
      </section>
      <section className="mt-6">
        <h2 className="serif text-3xl">Depths of this pathway</h2>
        <div className="mt-3">
          <LayerList layers={scenario.layers} stealth={state.stealth} />
        </div>
      </section>
      </>
      ) : null}
    </div>
  )
}
