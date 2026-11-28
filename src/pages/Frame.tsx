import { LayerList } from '../components/Bits'
import { StageStrip } from '../components/StageStrip'
import { ACTORS, BOUNDARIES, CLA_FRAME, PROJECT, PROSPERITY } from '../data/project'
import { usePageTitle } from '../lib/title'
import { useApp } from '../state/app-context'

export function Frame() {
  const { state } = useApp()
  usePageTitle('Frame')
  return (
    <div>
      <StageStrip current="frame" />
      <header className="mt-6 max-w-3xl">
        <p className="eyebrow">02 · Frame</p>
        <h1 className="serif mt-2 text-4xl md:text-5xl">Frame</h1>
        <p className="lede mt-3">The question, the boundaries, and what good looks like in the client’s own words.</p>
      </header>
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <article className="card">
          <h2 className="serif text-2xl">The question</h2>
          <p className="serif mt-3 text-2xl">{PROJECT.question}</p>
          <dl className="mt-4 grid gap-3">
            <div>
              <dt className="footnote">Horizon</dt>
              <dd>{PROJECT.horizon}</dd>
            </div>
            <div>
              <dt className="footnote">Waypoint</dt>
              <dd>{PROJECT.waypoint}</dd>
            </div>
            <div>
              <dt className="footnote">Client</dt>
              <dd>{PROJECT.client}</dd>
            </div>
          </dl>
        </article>
        <article className="card bg-wash">
          <h2 className="serif text-2xl">What good looks like</h2>
          <p className="serif mt-3 text-2xl italic">“{PROJECT.goodLooksLike}”</p>
          <p className="footnote mt-3">Client-defined. The rest of the method is in service of this sentence.</p>
        </article>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <article className="card">
          <h2 className="font-semibold">Inside the frame</h2>
          <ul className="mt-3 grid gap-2">
            {BOUNDARIES.in.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
        <article className="card">
          <h2 className="font-semibold">Outside the frame</h2>
          <ul className="mt-3 grid gap-2">
            {BOUNDARIES.out.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </article>
      </div>
      <section className="mt-8">
        <h2 className="serif text-3xl">Who is in the system</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {ACTORS.map((actor) => (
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
            <LayerList layers={CLA_FRAME} stealth={state.stealth} />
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
    </div>
  )
}
