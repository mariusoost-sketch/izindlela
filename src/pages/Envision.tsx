import { HiddenNote } from '../components/Bits'
import { StageStrip } from '../components/StageStrip'
import { Suggest } from '../components/Suggest'
import { usePageTitle } from '../lib/title'
import { useApp, useProject } from '../state/app-context'

const EXAMPLE = {
  mustBeTrue:
    'Example, for the room to replace. A young person in a township can name a route into work that someone they know has actually walked. A coal region can point to replacement work that has already started. The budget can say no to a new promise without breaking an old one.',
  day: 'Example. It is a Thursday in 2040. The electricity is ordinary. A 23-year-old finishes a shift in a workshop that services the local grid, and the commute is one taxi, not three. Her mother still remembers the years of interruption, and does not organise the week around them.',
  underneath: 'Example. The story underneath is a promise that was mended by being kept in small, public ways. The rainbow is no longer asked to do the work that maintenance should have done.',
}

export function Envision() {
  const project = useProject()
  const { state, setWorkshop } = useApp()
  usePageTitle('Envision')
  const notes = project.workshop
  const example = project.kind === 'example'
  return (
    <div>
      <StageStrip current="envision" />
      <div className="mx-auto max-w-3xl">
      <header className="mt-8">
        <p className="eyebrow">06 · Envision</p>
        <h1 className="serif mt-2 text-4xl md:text-5xl">Envision</h1>
        <p className="lede mt-4">Stay with the question a moment longer than is comfortable. Write from inside a life, not from a podium. {example ? 'The example beside each prompt is not your note.' : 'The fields start empty.'}</p>
      </header>
      <Suggest stage="envision" />
      <ol className="mt-10 grid gap-10">
        <li>
          <p className="eyebrow">01</p>
          <h2 className="serif mt-2 text-3xl">The question, in one breath</h2>
          <p className="serif mt-4 text-2xl leading-snug">{project.question}</p>
        </li>
        <li>
          <p className="eyebrow">02</p>
          <h2 className="serif mt-2 text-3xl">What good looks like</h2>
          <p className="footnote mt-2">In the client’s words.</p>
          <p className="serif mt-4 text-2xl italic leading-snug">“{project.goodLooksLike || 'Not written yet.'}”</p>
        </li>
        <li>
          <p className="eyebrow">03</p>
          <h2 className="serif mt-2 text-3xl">What would have to be true</h2>
          {example ? (
            <blockquote className="mt-4 border-l-2 border-cusp pl-4">
              <p className="footnote">Example</p>
              <p className="mt-1">{EXAMPLE.mustBeTrue}</p>
            </blockquote>
          ) : null}
          {notes.mustBeTrue.trim() ? null : <p className="footnote mt-3">Nothing written in this browser yet.</p>}
          <label className="field mt-3">
            <span>This room’s words</span>
            <textarea value={notes.mustBeTrue} onChange={(event) => setWorkshop({ mustBeTrue: event.target.value })} placeholder="Write what this room would actually say." />
          </label>
        </li>
        <li>
          <p className="eyebrow">04</p>
          <h2 className="serif mt-2 text-3xl">A day in 2040</h2>
          {example ? (
            <blockquote className="mt-4 border-l-2 border-cusp pl-4">
              <p className="footnote">Example</p>
              <p className="mt-1">{EXAMPLE.day}</p>
            </blockquote>
          ) : null}
          {notes.dayInLife.trim() ? null : <p className="footnote mt-3">Nothing written in this browser yet.</p>}
          <label className="field mt-3">
            <span>A day, from inside a life</span>
            <textarea value={notes.dayInLife} onChange={(event) => setWorkshop({ dayInLife: event.target.value })} placeholder="Name a person, a place, and an ordinary hour." />
          </label>
        </li>
        <li>
          <p className="eyebrow">05</p>
          <h2 className="serif mt-2 text-3xl">The story underneath</h2>
          {state.stealth ? (
            <div className="mt-4">
              <HiddenNote label="Myth and metaphor" />
              {notes.underneath.trim() ? <p className="footnote mt-3">Your note is saved in this browser and covered while stealth mode is on.</p> : null}
            </div>
          ) : (
            <>
              {example ? (
                <blockquote className="mt-4 border-l-2 border-cusp pl-4">
                  <p className="footnote">Example</p>
                  <p className="mt-1">{EXAMPLE.underneath}</p>
                </blockquote>
              ) : null}
              {notes.underneath.trim() ? null : <p className="footnote mt-3">Nothing written in this browser yet.</p>}
              <label className="field mt-3">
                <span>The myth this room is standing in</span>
                <textarea value={notes.underneath} onChange={(event) => setWorkshop({ underneath: event.target.value })} placeholder="Name the story, including the one you are tired of." />
              </label>
            </>
          )}
        </li>
      </ol>
      </div>
    </div>
  )
}
