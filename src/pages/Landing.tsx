import { Link } from 'react-router-dom'
import { Mark } from '../components/Mark'
import { NewProjectForm } from '../components/NewProjectForm'
import { CHARTER } from '../data/project'
import { usePageTitle } from '../lib/title'
import { useApp } from '../state/app-context'

export function Landing() {
  const { state, project } = useApp()
  usePageTitle('Izindlela')

  return (
    <div className="min-h-dvh bg-paper text-navy">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <div className="flex items-center gap-3">
          <Mark />
          <span className="text-sm font-semibold tracking-wide">CUSP · Event Horizon</span>
        </div>
        <span className="footnote">Pilot</span>
      </header>
      <main className="mx-auto grid max-w-6xl items-start gap-6 px-5 pb-12 lg:grid-cols-2">
        <NewProjectForm includeName />
        <div>
          <p className="eyebrow">A strategic foresight portal</p>
          <h1 className="serif mt-2 text-5xl leading-none md:text-6xl">Izindlela</h1>
          <p className="footnote mt-2">The paths. isiZulu, said roughly ee-zin-dleh-lah.</p>
          <p className="serif mt-4 text-2xl italic" lang="zu">
            Indlela ibuzwa kwabaphambili
          </p>
          <p className="mt-1">The way is asked from those who have walked it.</p>
          <p className="lede mt-4 max-w-xl">
            Eight stages, from the question to what would change our mind. No account and no model key. What you write stays in this browser.
          </p>
          {state.session && project ? (
            <p className="mt-4">
              <Link to="/project" className="text-link">
                Continue {project.title}
              </Link>
            </p>
          ) : null}
          <ul className="mt-4 grid gap-2">
            {CHARTER.map((line) => (
              <li key={line} className="text-sm leading-relaxed">
                {line}
              </li>
            ))}
          </ul>
          <p className="mt-4">
            <Link to="/claims" className="text-link">
              Read the public claims ledger
            </Link>
          </p>
        </div>
      </main>
      <footer className="mx-auto max-w-6xl px-5 pb-6 footnote">© Marius Oosthuizen</footer>
    </div>
  )
}
