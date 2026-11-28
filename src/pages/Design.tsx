import { useState } from 'react'
import { StageStrip } from '../components/StageStrip'
import { Suggest } from '../components/Suggest'
import { usePageTitle } from '../lib/title'
import { useApp, useProject } from '../state/app-context'
import type { Judgement } from '../types'

export function Design() {
  const project = useProject()
  const { judgeOption, updateProject } = useApp()
  const [title, setTitle] = useState('')
  const [move, setMove] = useState('')
  usePageTitle('Design')
  const options = project.options
  const held = options.filter((option) => project.held[option.id] === 'held')
  const parked = options.filter((option) => project.held[option.id] === 'parked')

  function set(id: string, judgement: Judgement) {
    judgeOption(id, project.held[id] === judgement ? null : judgement)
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
      <Suggest stage="design" />
      {project.kind === 'own' ? (
        <form
          className="card mt-4 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            if (!title.trim()) return
            updateProject((item) => ({
              ...item,
              options: [
                ...item.options,
                { id: crypto.randomUUID(), title: title.trim(), move: move.trim(), holders: '', asks: '', watch: '', stop: '', origin: 'own' },
              ],
            }))
            setTitle('')
            setMove('')
          }}
        >
          <h2 className="font-semibold">Add an option</h2>
          <label className="field">
            <span>Title</span>
            <input value={title} onChange={(event) => setTitle(event.target.value)} required />
          </label>
          <label className="field">
            <span>The move</span>
            <textarea value={move} onChange={(event) => setMove(event.target.value)} />
          </label>
          <button type="submit" className="btn w-fit">
            Add option
          </button>
        </form>
      ) : null}
      <p className="mt-6 leading-relaxed" aria-live="polite">
        {held.length + parked.length === 0
          ? 'No judgement recorded in this browser yet.'
          : `Held for the next conversation: ${held.length}. Parked: ${parked.length}.`}
      </p>
      <ol className="mt-6 grid gap-5">
        {options.map((option, index) => {
          const judgement = project.held[option.id]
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
