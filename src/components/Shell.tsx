import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { STAGES } from '../data/stages'
import { signOutLive } from '../lib/adapters/auth'
import { useApp } from '../state/app-context'
import { AgentPanel } from './AgentPanel'
import { Mark } from './Mark'

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `block rounded-xl px-3 py-2 no-underline ${isActive ? 'bg-azure text-navy' : 'text-navy hover:bg-wash'}`

export function Shell() {
  const { state, project, leave, switchProject, deleteProject } = useApp()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const dialog = useRef<HTMLDialogElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    mainRef.current?.scrollTo(0, 0)
  }, [pathname])

  if (!project) return null

  async function onLeave() {
    await signOutLive()
    leave()
    navigate('/')
  }

  return (
    <div className="shell flex h-dvh flex-col bg-paper text-navy">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="no-print shrink-0 border-b border-line bg-paper">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
          <Link to="/project" className="flex items-center gap-2 font-semibold no-underline">
            <Mark />
            <span className="serif text-xl">Izindlela</span>
          </Link>
          <label className="min-w-0">
            <span className="sr-only">Project</span>
            <select aria-label="Project" className="max-w-[16rem]" value={project.id} onChange={(event) => switchProject(event.target.value)}>
              {state.projects.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Link to="/report" className="btn no-underline">
              Report
            </Link>
            <Link to="/project/new" className="btn-quiet no-underline">
              New project
            </Link>
            {confirmDelete ? (
              <>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    const last = state.projects.length <= 1
                    deleteProject(project.id)
                    setConfirmDelete(false)
                    if (last) navigate('/')
                  }}
                >
                  Delete this project
                </button>
                <button type="button" className="btn-quiet" onClick={() => setConfirmDelete(false)}>
                  Keep it
                </button>
              </>
            ) : (
              <button type="button" className="btn-quiet" onClick={() => setConfirmDelete(true)}>
                Delete
              </button>
            )}
            <span className="chip">Your project</span>
            {state.stealth ? (
              <Link to="/settings" className="chip no-underline">
                Stealth on
              </Link>
            ) : null}
            <span className="footnote hidden sm:inline">{state.session?.name}</span>
            <button type="button" className="btn-quiet" onClick={() => void onLeave()}>
              Leave
            </button>
          </div>
        </div>
        <p className="bg-wash px-4 py-2 text-sm leading-relaxed text-navy">
          This project is stored in this browser. Public series follow the country you set. Suggestions are AI-drafted evidence, not forecasts.
        </p>
      </header>
      <div className="no-print flex gap-2 overflow-x-auto border-b border-line px-3 py-2 lg:hidden">
        {STAGES.map((stage) => (
          <NavLink key={stage.id} to={stage.path} end={stage.path === '/project'} className={linkClass}>
            <span className="whitespace-nowrap text-sm font-semibold">{stage.name}</span>
          </NavLink>
        ))}
        <NavLink to="/report" className={linkClass}>
          <span className="whitespace-nowrap text-sm font-semibold">Report</span>
        </NavLink>
        <NavLink to="/project/claims" className={linkClass}>
          <span className="whitespace-nowrap text-sm font-semibold">Claims</span>
        </NavLink>
        <NavLink to="/settings" className={linkClass}>
          <span className="whitespace-nowrap text-sm font-semibold">Settings</span>
        </NavLink>
      </div>
      <div className="flex min-h-0 flex-1">
        <nav aria-label="Primary" className="no-print hidden w-64 shrink-0 overflow-y-auto border-r border-line px-3 py-4 lg:block">
          <p className="eyebrow px-3">Event Horizon</p>
          <ol className="mt-3 grid gap-1">
            {STAGES.map((stage) => (
              <li key={stage.id}>
                <NavLink to={stage.path} end={stage.path === '/project'} className={linkClass}>
                  <span className="footnote">{stage.n}</span>
                  <span className="block font-semibold">{stage.name}</span>
                </NavLink>
              </li>
            ))}
          </ol>
          <div className="mt-6 grid gap-1 border-t border-line pt-4">
            <NavLink to="/report" className={linkClass}>
              <span className="block font-semibold">Report</span>
              <span className="footnote">The whole project</span>
            </NavLink>
            <NavLink to="/project/claims" className={linkClass}>
              <span className="block font-semibold">Claims ledger</span>
              <span className="footnote">Meant to be public</span>
            </NavLink>
            <NavLink to="/settings" className={linkClass}>
              <span className="block font-semibold">Settings</span>
            </NavLink>
          </div>
        </nav>
        <main ref={mainRef} id="main" className="min-w-0 flex-1 overflow-y-auto px-4 py-6 pb-24 md:px-8 xl:pb-8">
          <Outlet />
          <footer className="no-print mt-16 border-t border-line pt-4 footnote">© Marius Oosthuizen</footer>
        </main>
        <aside aria-label="Agent panel" className="no-print hidden w-80 shrink-0 overflow-y-auto border-l border-line xl:block">
          <AgentPanel />
        </aside>
      </div>
      <button type="button" className="btn no-print fixed right-4 bottom-4 z-30 shadow-none xl:hidden" onClick={() => dialog.current?.showModal()}>
        Agents
      </button>
      <dialog ref={dialog} className="no-print" aria-labelledby="agent-dialog-title" onClick={(event) => { if (event.target === dialog.current) dialog.current?.close() }}>
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <h2 id="agent-dialog-title" className="serif text-2xl">
            Agents
          </h2>
          <button type="button" className="btn-quiet" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
        <div className="max-h-[70dvh] overflow-y-auto">
          <AgentPanel />
        </div>
      </dialog>
    </div>
  )
}
