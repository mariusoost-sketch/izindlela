import { StageStrip } from '../components/StageStrip'
import { OPTIONS } from '../data/options'
import { usePageTitle } from '../lib/title'
import { useApp } from '../state/app-context'
import type { Judgement } from '../types'

export function Design() {
  const { state, judgeOption } = useApp()
  usePageTitle('Design')
  const held = OPTIONS.filter((option) => state.held[option.id] === 'held')
  const parked = OPTIONS.filter((option) => state.held[option.id] === 'parked')

  function set(id: string, judgement: Judgement) {
    judgeOption(id, state.held[id] === judgement ? null : judgement)
  }

  return (
    <div>
      <StageStrip current="design" />
      <div className="mx-auto max-w-3xl">
      <header className="mt-8">
        <p className="eyebrow">07 · Design</p>
        <h1 className="serif mt-2 text-4xl md:text-5xl">Design</h1>
        <p className="lede mt-4">Options the client could hold. People judge. Nothing on this page is a recommendation from an agent.</p>
      </header>
      <p className="mt-6 leading-relaxed" aria-live="polite">
        {held.length + parked.length === 0
          ? 'No judgement recorded in this browser yet.'
          : `Held for the next conversation: ${held.length}. Parked: ${parked.length}.`}
      </p>
      <ol className="mt-6 grid gap-5">
        {OPTIONS.map((option, index) => {
          const judgement = state.held[option.id]
          return (
            <li key={option.id} className="card">
              <p className="footnote">Option {index + 1}</p>
              <h2 className="serif mt-1 text-3xl">{option.title}</h2>
              <p className="mt-3 leading-relaxed">{option.move}</p>
              <dl className="mt-4 grid gap-3">
                <div>
                  <dt className="footnote">Who holds it</dt>
                  <dd>{option.holders}</dd>
                </div>
                <div>
                  <dt className="footnote">What it asks of people</dt>
                  <dd>{option.asks}</dd>
                </div>
                <div>
                  <dt className="footnote">First evidence to watch</dt>
                  <dd>{option.watch}</dd>
                </div>
                <div>
                  <dt className="footnote">What would make the room stop</dt>
                  <dd>{option.stop}</dd>
                </div>
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="btn-quiet" aria-pressed={judgement === 'held'} onClick={() => set(option.id, 'held')}>
                  Hold for the next conversation
                </button>
                <button type="button" className="btn-quiet" aria-pressed={judgement === 'parked'} onClick={() => set(option.id, 'parked')}>
                  Park
                </button>
              </div>
            </li>
          )
        })}
      </ol>
      </div>
    </div>
  )
}
