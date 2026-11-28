import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { AIMS, SCOPES } from '../data/project'
import { COUNTRIES } from '../lib/projects'
import { useApp } from '../state/app-context'
import type { AimId, ScopeId } from '../types'

export function NewProjectForm({ includeName }: { includeName: boolean }) {
  const { enter, createProject } = useApp()
  const navigate = useNavigate()
  const [name, setName] = useState('Pilot colleague')
  const [question, setQuestion] = useState('')
  const [title, setTitle] = useState('')
  const [context, setContext] = useState('')
  const [scope, setScope] = useState<ScopeId>('regional')
  const [aim, setAim] = useState<AimId>('anticipate')
  const [country, setCountry] = useState('')
  const [custom, setCustom] = useState('')
  const [error, setError] = useState('')

  function onSubmit(event: FormEvent) {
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
    if (includeName) enter(name)
    createProject({ question, title, context, scope, aim, country: code })
    navigate('/project')
  }

  return (
    <form onSubmit={onSubmit} className="card border-t-4 border-t-cusp" aria-labelledby="new-project-heading">
      <h2 id="new-project-heading" className="serif text-3xl">
        Start your own project
      </h2>
      <p className="mt-2 leading-relaxed">
        A blank project, stored in this browser. It walks the same eight stages as the example. The example stays as a template you can reset.
      </p>
      {includeName ? (
        <label className="field mt-4">
          <span>What should we call you in this browser?</span>
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} autoComplete="name" />
        </label>
      ) : null}
      <label className="field mt-4">
        <span>Foresight question</span>
        <textarea value={question} onChange={(event) => setQuestion(event.target.value)} required maxLength={600} placeholder="What could the future of work in Southeast Asia look like by 2040?" />
      </label>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="field">
          <span>Locate scope</span>
          <select value={scope} onChange={(event) => setScope(event.target.value as ScopeId)}>
            {SCOPES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Locate aim</span>
          <select value={aim} onChange={(event) => setAim(event.target.value as AimId)}>
            {AIMS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="field mt-4">
        <span>Title, if you want one</span>
        <span className="footnote mt-1 font-normal">Optional. Otherwise the question is the title.</span>
        <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} />
      </label>
      <label className="field mt-4">
        <span>Context</span>
        <span className="footnote mt-1 font-normal">Optional. Who the work is for, and anything the stages should keep in view.</span>
        <textarea value={context} onChange={(event) => setContext(event.target.value)} maxLength={800} />
      </label>
      <label className="field mt-4">
        <span>Country for public series</span>
        <span className="footnote mt-1 font-normal">Optional. World Bank indicators use this code. A regional question can leave it unset and choose later.</span>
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
      {error ? (
        <p className="mt-3" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn mt-5">
        Start this project
      </button>
    </form>
  )
}
