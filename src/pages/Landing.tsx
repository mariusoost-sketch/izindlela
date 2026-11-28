import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mark } from '../components/Mark'
import { NewProjectForm } from '../components/NewProjectForm'
import { CHARTER } from '../data/project'
import { STAGES } from '../data/stages'
import { usePageTitle } from '../lib/title'
import { useApp } from '../state/app-context'

export function Landing() {
  const { state, enter } = useApp()
  const navigate = useNavigate()
  const [name, setName] = useState('Pilot colleague')
  usePageTitle('Izindlela')

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    enter(name)
    navigate('/project')
  }

  return (
    <div className="min-h-dvh bg-paper text-navy">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <div className="flex items-center gap-3">
          <Mark />
          <span className="text-sm font-semibold tracking-wide">CUSP · Event Horizon</span>
        </div>
        <span className="footnote">Pilot</span>
      </header>
      <main className="mx-auto grid max-w-6xl gap-10 px-5 pb-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow">A strategic foresight portal</p>
          <h1 className="serif mt-3 text-6xl leading-none md:text-7xl">Izindlela</h1>
          <p className="footnote mt-2">The paths. isiZulu, said roughly ee-zin-dleh-lah.</p>
          <p className="serif mt-6 text-3xl italic" lang="zu">
            Indlela ibuzwa kwabaphambili
          </p>
          <p className="mt-2 text-lg">The way is asked from those who have walked it.</p>
          <p className="lede mt-6 max-w-xl">
            Izindlela is a working room for the Event Horizon method. Eight stages, from where a question sits in the world to what would change our mind. Causal Layered Analysis runs through every stage.
          </p>
          <p className="mt-4 max-w-xl leading-relaxed">
            This pilot is for colleagues, collaborators and clients. It opens on one example, South Africa 2040: inclusive growth pathways. You can walk the whole method with no account and no model key. What you star, comment and write stays in this browser.
          </p>
          <ol className="mt-8 grid gap-3 sm:grid-cols-2">
            {STAGES.map((stage) => (
              <li key={stage.id} className="border-l-2 border-cusp pl-3">
                <span className="footnote">{stage.n}</span>
                <span className="block font-semibold">{stage.name}</span>
                <span className="footnote">{stage.sentence}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="lg:col-span-5">
          <form onSubmit={onSubmit} className="card border-t-4 border-t-navy">
            <h2 className="serif text-3xl">Enter the pilot</h2>
            <p className="mt-2 leading-relaxed">Demo entrance. No account is created. Live sign-in waits until Supabase is configured.</p>
            <label className="field mt-5">
              <span>What should we call you in this browser?</span>
              <span className="footnote mt-1 font-normal">Used on comments and on claims you record. Stored locally.</span>
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={80} autoComplete="name" />
            </label>
            <button type="submit" className="btn mt-5 w-full">
              Enter with example data
            </button>
            {state.session ? (
              <p className="mt-4">
                <Link to="/project" className="text-link">
                  Continue as {state.session.name}
                </Link>
              </p>
            ) : null}
            <p className="footnote mt-4">Demo mode. The live database is off until this build is given a Supabase or Postgres configuration.</p>
          </form>
          <ul className="mt-4 grid gap-3">
            {CHARTER.map((line) => (
              <li key={line} className="card py-3">
                {line}
              </li>
            ))}
          </ul>
          <div className="mt-4">
            <NewProjectForm includeName />
          </div>
          <p className="mt-4">
            <Link to="/claims" className="text-link">
              Read the public claims ledger
            </Link>
          </p>
        </div>
      </main>
      <footer className="mx-auto max-w-6xl px-5 pb-8 footnote">© Marius Oosthuizen</footer>
    </div>
  )
}
