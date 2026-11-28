import { AIMS, CHARTER, GRID, IN_FRAME, PROJECT, PROSPERITY, SCOPES } from '../data/project'
import { STAGES } from '../data/stages'
import { usePageTitle } from '../lib/title'
import { useApp } from '../state/app-context'
import type { AimId, ScopeId } from '../types'
import { StageStrip } from '../components/StageStrip'

function mark(scope: ScopeId, aim: AimId): string | null {
  if (scope === PROJECT.scope && aim === PROJECT.aim) return 'This project'
  const extra = IN_FRAME.find((item) => item.scope === scope && item.aim === aim)
  return extra ? extra.label : null
}

export function Home() {
  const { state, setLocate } = useApp()
  usePageTitle('Locate')
  const aim = state.locateAim ?? PROJECT.aim
  const scope = state.locateScope ?? PROJECT.scope
  const onProject = aim === PROJECT.aim && scope === PROJECT.scope

  return (
    <div>
      <p className="eyebrow">01 · Locate</p>
      <h1 className="serif mt-2 max-w-4xl text-4xl leading-tight md:text-5xl">{PROJECT.question}</h1>
      <p className="footnote mt-3">{PROJECT.client}</p>
      <div className="mt-6">
        <StageStrip current="locate" />
      </div>
      <section className="mt-10" aria-labelledby="topo-heading">
        <h2 id="topo-heading" className="serif text-3xl">
          Topography of foresight
        </h2>
        <p className="lede mt-2 max-w-3xl">Scope across, aim down. The horizon is at the top. This project sits at national scope and a transform aim.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="data min-w-[680px]">
            <caption className="sr-only">Topography of foresight. Scope across, aim down.</caption>
            <thead>
              <tr>
                <th scope="col">Aim</th>
                {SCOPES.map((item) => (
                  <th key={item.id} scope="col">
                    {item.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {AIMS.map((row) => (
                <tr key={row.id}>
                  <th scope="row">
                    <span className="block text-base font-semibold normal-case tracking-normal text-navy">{row.label}</span>
                    <span className="footnote font-normal normal-case tracking-normal">{row.hint}</span>
                  </th>
                  {SCOPES.map((column) => {
                    const label = mark(column.id, row.id)
                    const selected = aim === row.id && scope === column.id
                    return (
                      <td key={column.id}>
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setLocate(row.id, column.id)}
                          className={`min-h-16 w-full rounded-xl border px-2 py-2 text-left ${selected ? 'border-navy bg-azure' : 'border-line bg-white'}`}
                        >
                          <span className="block text-sm font-semibold">{label ?? 'Open'}</span>
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <article className="card mt-4 max-w-3xl">
          <p className="footnote">
            {AIMS.find((item) => item.id === aim)?.label} · {SCOPES.find((item) => item.id === scope)?.label}
          </p>
          <p className="mt-2 leading-relaxed">{GRID[aim][scope]}</p>
          {onProject ? (
            <div className="mt-4">
              <h3 className="font-semibold">Inclusive Prosperity, as a reading of the client’s sentence</h3>
              <p className="footnote mt-1">Used because this is a transformational-development project. If the client rejects a dimension, the dimension goes. The sentence stays.</p>
              <ul className="mt-3 grid gap-2">
                {PROSPERITY.map((item) => (
                  <li key={item.name}>
                    <span className="font-semibold">{item.name}. </span>
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="footnote mt-3">Inclusive Prosperity stays with transformational-development work. It does not travel to the cell you are looking at.</p>
          )}
        </article>
      </section>
      <section className="mt-10 grid gap-4 lg:grid-cols-2">
        <article className="card">
          <h2 className="serif text-2xl">What good looks like</h2>
          <p className="serif mt-3 text-xl italic">“{PROJECT.goodLooksLike}”</p>
          <p className="footnote mt-3">Example client sentence. Horizon {PROJECT.horizon}, with a waypoint in {PROJECT.waypoint}.</p>
        </article>
        <article className="card">
          <h2 className="serif text-2xl">Epistemic charter</h2>
          <ul className="mt-3 grid gap-2">
            {CHARTER.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </article>
      </section>
      <section className="mt-10">
        <h2 className="serif text-3xl">Where the work is</h2>
        <ol className="mt-4 grid gap-3 md:grid-cols-2">
          {STAGES.map((stage) => (
            <li key={stage.id} className="card">
              <p className="footnote">
                {stage.n} · {stage.state}
              </p>
              <h3 className="mt-1 font-semibold">{stage.name}</h3>
              <p className="mt-1 leading-relaxed">{stage.note}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
