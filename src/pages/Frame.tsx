import { LayerList } from '../components/Bits'
import { StageStrip } from '../components/StageStrip'
import { Suggest } from '../components/Suggest'
import { PROSPERITY } from '../data/project'
import { countryName } from '../lib/projects'
import { usePageTitle } from '../lib/title'
import { useApp, useProject } from '../state/app-context'
import type { ClaLayer } from '../types'

function lines(value: string): string[] {
  return value.split('\n')
}

export function Frame() {
  const project = useProject()
  const { state, updateProject } = useApp()
  usePageTitle('Frame')
  const own = project.kind === 'own'
  return (
    <div>
      <StageStrip current="frame" />
      <header className="mt-6 max-w-3xl">
        <p className="eyebrow">02 · Frame</p>
        <h1 className="serif mt-2 text-4xl md:text-5xl">Frame</h1>
        <p className="lede mt-3">The question, the boundaries, and what good looks like in the client’s own words.</p>
      </header>
      <Suggest stage="frame" />
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <article className="card">
          <h2 className="serif text-2xl">The question</h2>
          {own ? (
            <label className="field mt-3">
              <span>Question</span>
              <textarea value={project.question} onChange={(event) => updateProject((item) => ({ ...item, question: event.target.value }))} />
            </label>
          ) : (
            <p className="serif mt-3 text-2xl">{project.question}</p>
          )}
          <dl className="mt-4 grid gap-3">
            <div>
              <dt className="footnote">Horizon</dt>
              {own ? (
                <input value={project.horizon} onChange={(event) => updateProject((item) => ({ ...item, horizon: event.target.value }))} />
              ) : (
                <dd>{project.horizon}</dd>
              )}
            </div>
            <div>
              <dt className="footnote">Waypoint</dt>
              {own ? (
                <input value={project.waypoint} onChange={(event) => updateProject((item) => ({ ...item, waypoint: event.target.value }))} placeholder="Optional" />
              ) : (
                <dd>{project.waypoint}</dd>
              )}
            </div>
            <div>
              <dt className="footnote">Context</dt>
              <dd>{project.context || project.client}</dd>
            </div>
            <div>
              <dt className="footnote">Place</dt>
              <dd>{countryName(project.country)}</dd>
            </div>
          </dl>
        </article>
        <article className="card bg-wash">
          <h2 className="serif text-2xl">What good looks like</h2>
          {own ? (
            <label className="field mt-3">
              <span>In the client’s words</span>
              <textarea value={project.goodLooksLike} onChange={(event) => updateProject((item) => ({ ...item, goodLooksLike: event.target.value }))} placeholder="Write the sentence this method is in service of." />
            </label>
          ) : (
            <p className="serif mt-3 text-2xl italic">“{project.goodLooksLike}”</p>
          )}
          <p className="footnote mt-3">Client-defined. The rest of the method is in service of this sentence.</p>
        </article>
      </div>
      {own ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <label className="field">
            <span>Inside the frame, one line each</span>
            <textarea value={project.boundariesIn.join('\n')} onChange={(event) => updateProject((item) => ({ ...item, boundariesIn: lines(event.target.value) }))} placeholder="What the system includes" />
          </label>
          <label className="field">
            <span>Outside the frame, one line each</span>
            <textarea value={project.boundariesOut.join('\n')} onChange={(event) => updateProject((item) => ({ ...item, boundariesOut: lines(event.target.value) }))} placeholder="What the system leaves out" />
          </label>
          <label className="field lg:col-span-2">
            <span>Who is in the system, one line each</span>
            <textarea value={project.actors.join('\n')} onChange={(event) => updateProject((item) => ({ ...item, actors: lines(event.target.value) }))} />
          </label>
          {project.cla.map((layer) => (
            <label key={layer.id} className="field">
              <span>{layerName(layer.id)}</span>
              <textarea
                value={layer.text}
                onChange={(event) =>
                  updateProject((item) => ({
                    ...item,
                    cla: item.cla.map((entry) => (entry.id === layer.id ? { ...entry, text: event.target.value } : entry)),
                  }))
                }
              />
            </label>
          ))}
        </div>
      ) : (
        <>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <article className="card">
              <h2 className="font-semibold">Inside the frame</h2>
              <ul className="mt-3 grid gap-2">
                {project.boundariesIn.filter(Boolean).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
            <article className="card">
              <h2 className="font-semibold">Outside the frame</h2>
              <ul className="mt-3 grid gap-2">
                {project.boundariesOut.filter(Boolean).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          </div>
          <section className="mt-8">
            <h2 className="serif text-3xl">Who is in the system</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {project.actors.filter(Boolean).map((actor) => (
                <li key={actor} className="chip">
                  {actor}
                </li>
              ))}
            </ul>
          </section>
          <section className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <h2 className="serif text-3xl">Four depths</h2>
              <p className="footnote mt-2">Causal Layered Analysis, read against this question. Worldview and myth are for reflexive clients, and can be covered.</p>
              <div className="mt-4">
                <LayerList layers={project.cla} stealth={state.stealth} />
              </div>
            </div>
            <article className="card h-fit">
              <h2 className="serif text-2xl">Inclusive Prosperity</h2>
              <p className="mt-2 leading-relaxed">A lens for this project because it is transformational development. It reads the client’s sentence. It does not replace it.</p>
              <ul className="mt-4 grid gap-3">
                {PROSPERITY.map((item) => (
                  <li key={item.name}>
                    <span className="font-semibold">{item.name}. </span>
                    {item.text}
                  </li>
                ))}
              </ul>
            </article>
          </section>
        </>
      )}
      {own && project.cla.some((layer) => layer.text.trim()) ? (
        <section className="mt-8">
          <h2 className="serif text-3xl">Four depths</h2>
          <div className="mt-4">
            <LayerList layers={project.cla.filter((layer) => layer.text.trim())} stealth={state.stealth} />
          </div>
        </section>
      ) : null}
    </div>
  )
}

function layerName(id: ClaLayer): string {
  if (id === 'litany') return 'Litany'
  if (id === 'systemic') return 'Systemic causes'
  if (id === 'worldview') return 'Worldview'
  return 'Myth and metaphor'
}
