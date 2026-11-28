import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { inferPlacement, inferPlacementWithModel } from '../lib/placement'
import { COUNTRIES } from '../lib/projects'
import { useApp } from '../state/app-context'

export function NewProjectForm({ includeName }: { includeName: boolean }) {
  const { state, enter, createProject } = useApp()
  const navigate = useNavigate()
  const [name, setName] = useState(state.session?.name || 'Pilot colleague')
  const [question, setQuestion] = useState('')
  const [title, setTitle] = useState('')
  const [context, setContext] = useState('')
  const [country, setCountry] = useState('')
  const [custom, setCustom] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!question.trim()) {
      setError('Write the foresight question first.')
      return
    }
    const code = country === 'other' ? custom.trim().toUpperCase() : country
    if (country === 'other' && !/^[A-Z]{3}$/.test(code)) {
      setError('A World Bank country code is three letters, such as IDN.')
      return
    }
    setBusy(true)
    setError('')
    const text = [question, title, context].filter((part) => part.trim()).join('\n')
    let placement = inferPlacement(text)
    let source: 'heuristic' | 'model' = 'heuristic'
    if (state.llm.key.trim()) {
      const modelled = await inferPlacementWithModel(text, state.llm)
      if (modelled) {
        placement = modelled
        source = 'model'
      }
    }
    if (includeName) enter(name)
    createProject({
      question,
      title,
      context,
      country: code,
      scope: placement.scope,
      aim: placement.aim,
      placementSource: source,
    })
    setBusy(false)
    navigate('/project')
  }

  return (
    <form onSubmit={(event) => void onSubmit(event)} className="start-form card border-t-4 border-t-cusp" aria-labelledby="new-project-heading">
      <h2 id="new-project-heading" className="serif text-3xl">
        Start your own project
      </h2>
      <p className="mt-2 leading-relaxed">A blank project, stored in this browser. It walks all eight stages. No account is created.</p>
      {includeName ? (
        <label className="field mt-3">
          <span>What should we call you in this browser?</span>
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} autoComplete="name" />
        </label>
      ) : null}
      <label className="field mt-3">
        <span>Foresight question</span>
        <textarea value={question} onChange={(event) => setQuestion(event.target.value)} required maxLength={600} placeholder="What could the future of work in Southeast Asia look like by 2040?" />
      </label>
      <details className="mt-3">
        <summary className="cursor-pointer font-semibold">Title, context, or country</summary>
        <label className="field mt-3">
          <span>Title, if you want one</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} />
        </label>
        <label className="field mt-3">
          <span>Context</span>
          <textarea value={context} onChange={(event) => setContext(event.target.value)} maxLength={800} placeholder="Who the work is for." />
        </label>
        <label className="field mt-3">
          <span>Country for public series</span>
          <select value={country} onChange={(event) => setCountry(event.target.value)}>
            {COUNTRIES.map((item) => (
              <option key={item.code || 'none'} value={item.code}>
                {item.name}
              </option>
            ))}
            <option value="other">Other World Bank code</option>
          </select>
        </label>
        {country === 'other' ? (
          <label className="field mt-3">
            <span>World Bank country code</span>
            <input value={custom} onChange={(event) => setCustom(event.target.value.toUpperCase())} maxLength={3} placeholder="IDN" />
          </label>
        ) : null}
      </details>
      {error ? (
        <p className="mt-3" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn mt-4 w-full" disabled={busy}>
        {busy ? 'Reading the question…' : 'Start this project'}
      </button>
    </form>
  )
}
