import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StageStrip } from '../components/StageStrip'
import { Suggest } from '../components/Suggest'
import { LEARNING_QUESTIONS } from '../data/options'
import { usePageTitle } from '../lib/title'
import { useApp, useProject } from '../state/app-context'

export function Adapt() {
  const project = useProject()
  const { setLearningLog, updateProject } = useApp()
  const [name, setName] = useState('')
  const [surprise, setSurprise] = useState('')
  const [where, setWhere] = useState('')
  usePageTitle('Adapt & learn')
  return (
    <div>
      <StageStrip current="adapt" />
      <header className="mt-6 max-w-3xl">
        <p className="eyebrow">08 · Adapt & learn</p>
        <h1 className="serif mt-2 text-4xl md:text-5xl">Adapt & learn</h1>
        <p className="lede mt-3">A review every six months. A person reopens the claims. An agent may prepare the evidence. The agent does not close the claim.</p>
      </header>
      <Suggest stage="adapt" />
      {project.kind === 'own' ? (
        <form
          className="card mt-4 grid gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            if (!name.trim()) return
            updateProject((item) => ({
              ...item,
              indicators: [...item.indicators, { id: crypto.randomUUID(), name: name.trim(), surprise: surprise.trim(), where: where.trim(), next: 'Next review', origin: 'own' }],
            }))
            setName('')
            setSurprise('')
            setWhere('')
          }}
        >
          <h2 className="font-semibold">Add an indicator</h2>
          <label className="field">
            <span>Signpost</span>
            <input value={name} onChange={(event) => setName(event.target.value)} required />
          </label>
          <label className="field">
            <span>Would surprise us if</span>
            <textarea value={surprise} onChange={(event) => setSurprise(event.target.value)} />
          </label>
          <label className="field">
            <span>Where it is read</span>
            <input value={where} onChange={(event) => setWhere(event.target.value)} />
          </label>
          <button type="submit" className="btn w-fit">
            Add indicator
          </button>
        </form>
      ) : null}
      <section className="mt-8">
        <h2 className="serif text-3xl">Signposts</h2>
        <p className="footnote mt-2">What would surprise the story we are currently willing to tell.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="data min-w-[720px]">
            <thead>
              <tr>
                <th>Signpost</th>
                <th>Would surprise us if</th>
                <th>Where it is read</th>
                <th>Next look</th>
              </tr>
            </thead>
            <tbody>
              {project.indicators.map((item) => (
                <tr key={item.id}>
                  <th scope="row">{item.name}</th>
                  <td>{item.surprise}</td>
                  <td>{item.where}</td>
                  <td>{item.next}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="mt-8 grid gap-4 lg:grid-cols-2">
        <article className="card">
          <h2 className="serif text-2xl">Questions to keep in the room</h2>
          <ul className="mt-3 grid gap-3">
            {LEARNING_QUESTIONS.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
        </article>
        <article className="card">
          <h2 className="serif text-2xl">Learning log</h2>
          {project.learningLog.trim() ? null : <p className="footnote mt-2">Empty until someone writes. The log stays in this browser.</p>}
          <label className="field mt-3">
            <span>What did the room learn, and what would change its mind?</span>
            <textarea value={project.learningLog} onChange={(event) => setLearningLog(event.target.value)} placeholder="A date, a surprise, and the claim it touches." />
          </label>
        </article>
      </section>
      <p className="mt-6 flex flex-wrap gap-4">
        <Link to="/report" className="btn no-underline">
          See the whole project
        </Link>
        <Link to="/project/claims" className="text-link">
          Open the claims ledger
        </Link>
      </p>
    </div>
  )
}
