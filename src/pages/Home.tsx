import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StageStrip } from '../components/StageStrip'
import { Suggest } from '../components/Suggest'
import { AIMS, CHARTER, GRID, IN_FRAME, PROSPERITY, SCOPES } from '../data/project'
import { STAGES } from '../data/stages'
import { buildExport, download, exportName } from '../lib/export'
import { aimLabel, countryName, COUNTRIES, locateAim, locateScope, scopeLabel, stageLabel } from '../lib/projects'
import { usePageTitle } from '../lib/title'
import { useApp } from '../state/app-context'
import type { AimId, ScopeId } from '../types'

function mark(projectScope: ScopeId, projectAim: AimId, scope: ScopeId, aim: AimId): string | null {
  if (scope === projectScope && aim === projectAim) return 'This project'
  if (projectScope === 'national' && projectAim === 'transform') {
    const extra = IN_FRAME.find((item) => item.scope === scope && item.aim === aim)
    return extra ? extra.label : null
  }
  return null
}

export function Home() {
  const app = useApp()
  const { project, state, setLocate, updateProject, importWork } = app
  usePageTitle('Locate')
  const aim = locateAim(project)
  const scope = locateScope(project)
  const homeCell = aim === project.aim && scope === project.scope
  const showProsperity = project.kind === 'example' ? homeCell : aim === 'transform' && (scope === 'national' || scope === 'regional')
  const own = project.kind === 'own'
  const [importMessage, setImportMessage] = useState('')

  return (
    <div>
      <p className="eyebrow">01 · Locate</p>
      {own ? (
        <label className="field mt-3">
          <span>Foresight question</span>
          <textarea value={project.question} onChange={(event) => updateProject((item) => ({ ...item, question: event.target.value }))} />
        </label>
      ) : (
        <h1 className="serif mt-2 max-w-4xl text-4xl leading-tight md:text-5xl">{project.question}</h1>
      )}
      <p className="footnote mt-3">{own ? project.context || 'No context yet.' : project.client}</p>
      <div className="mt-6">
        <StageStrip current="locate" />
      </div>
      <section className="mt-10" aria-labelledby="topo-heading">
        <h2 id="topo-heading" className="serif text-3xl">
          Topography of foresight
        </h2>
        <p className="lede mt-2 max-w-3xl">
          Scope across, aim down. This project sits at {scopeLabel(project.scope).toLowerCase()} scope and a {aimLabel(project.aim).toLowerCase()} aim.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="data min-w-[680px]">
            <caption className="sr-only">Topography of foresight. Scope across, aim down.</caption>
            <thead>
              <tr>
                <th scope="col">Aim</th>
                {SCOPES.map((item) => (
                  <th key={item.id} scope="col">
                    {item.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {AIMS.map((row) => (
                <tr key={row.id}>
                  <th scope="row">
                    <span className="block text-base font-semibold normal-case tracking-normal text-navy">{row.label}</span>
                    <span className="footnote font-normal normal-case tracking-normal">{row.hint}</span>
                  </th>
                  {SCOPES.map((column) => {
                    const label = mark(project.scope, project.aim, column.id, row.id)
                    const selected = aim === row.id && scope === column.id
                    return (
                      <td key={column.id}>
                        <button
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setLocate(row.id, column.id)}
                          className={`min-h-16 w-full rounded-xl border px-2 py-2 text-left ${selected ? 'border-navy bg-azure' : 'border-line bg-white'}`}
                        >
                          <span className="block text-sm font-semibold">{label ?? 'Open'}</span>
                        </button>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <article className="card mt-4 max-w-3xl">
          <p className="footnote">
            {aimLabel(aim)} · {scopeLabel(scope)}
          </p>
          <p className="mt-2 leading-relaxed">
            {project.kind === 'example'
              ? GRID[aim][scope]
              : `${AIMS.find((item) => item.id === aim)?.hint}. ${scopeLabel(scope)} is the system this project will walk.`}
          </p>
          {showProsperity ? (
            <div className="mt-4">
              <h3 className="font-semibold">Inclusive Prosperity, as a reading of the client’s sentence</h3>
              <p className="footnote mt-1">Used when the work is a transformational reading of a society. If the client rejects a dimension, the dimension goes. The sentence stays.</p>
              <ul className="mt-3 grid gap-2">
                {PROSPERITY.map((item) => (
                  <li key={item.name}>
                    <span className="font-semibold">{item.name}. </span>
                    {item.text}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="footnote mt-3">Inclusive Prosperity stays with transformational-development work. It does not travel to the cell you are looking at.</p>
          )}
        </article>
      </section>
      {own ? (
        <section className="mt-8 grid gap-4 lg:grid-cols-2">
          <label className="field">
            <span>Title</span>
            <input value={project.title} onChange={(event) => updateProject((item) => ({ ...item, title: event.target.value }))} />
          </label>
          <label className="field">
            <span>Country for public series</span>
            <select value={COUNTRIES.some((item) => item.code === project.country) ? project.country : project.country ? 'other' : ''} onChange={(event) => updateProject((item) => ({ ...item, country: event.target.value === 'other' ? item.country : event.target.value }))}>
              {COUNTRIES.map((item) => (
                <option key={item.code || 'none'} value={item.code}>
                  {item.name}
                </option>
              ))}
              <option value="other">Other code</option>
            </select>
          </label>
          {!COUNTRIES.some((item) => item.code === project.country) && project.country ? (
            <label className="field">
              <span>World Bank code</span>
              <input value={project.country} maxLength={3} onChange={(event) => updateProject((item) => ({ ...item, country: event.target.value.toUpperCase() }))} />
            </label>
          ) : null}
          <label className="field lg:col-span-2">
            <span>Context</span>
            <textarea value={project.context} onChange={(event) => updateProject((item) => ({ ...item, context: event.target.value, client: event.target.value || 'No client named yet.' }))} />
          </label>
          <label className="field lg:col-span-2">
            <span>What good looks like</span>
            <textarea value={project.goodLooksLike} onChange={(event) => updateProject((item) => ({ ...item, goodLooksLike: event.target.value }))} placeholder="In the client’s words." />
          </label>
        </section>
      ) : null}
      <section className="mt-10 grid gap-4 lg:grid-cols-2">
        <article className="card">
          <h2 className="serif text-2xl">What good looks like</h2>
          <p className="serif mt-3 text-xl italic">“{project.goodLooksLike || 'Not written yet.'}”</p>
          <p className="footnote mt-3">
            {own ? 'Your sentence.' : 'Example client sentence.'} Horizon {project.horizon}
            {project.waypoint ? `, with a waypoint in ${project.waypoint}` : ''}. Place: {countryName(project.country)}.
          </p>
        </article>
        <article className="card">
          <h2 className="serif text-2xl">Epistemic charter</h2>
          <ul className="mt-3 grid gap-2">
            {CHARTER.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </article>
      </section>
      <Suggest stage="locate" />
      <section className="mt-10">
        <h2 className="serif text-3xl">Where the work is</h2>
        <ol className="mt-4 grid gap-3 md:grid-cols-2">
          {STAGES.map((stage) => (
            <li key={stage.id} className="card">
              <p className="footnote">
                {stage.n} · {stageLabel(project, stage.id)}
              </p>
              <h3 className="mt-1 font-semibold">{stage.name}</h3>
              <p className="mt-1 leading-relaxed">{own ? stage.sentence : stage.note}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="card mt-8">
        <h2 className="serif text-2xl">Take this project with you</h2>
        <p className="mt-2 leading-relaxed">A versioned JSON file. It has the question, the stages, and the notes. It does not have a model key.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={() => download(exportName(project), JSON.stringify(buildExport(state), null, 2), 'application/json')}>
            Export JSON
          </button>
          <Link to="/project/new" className="btn-quiet no-underline">
            Start another project
          </Link>
        </div>
        <label className="field mt-4">
          <span>Import a project JSON</span>
          <input
            type="file"
            accept="application/json"
            onChange={async (event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (!file) return
              try {
                const raw = JSON.parse(await file.text()) as unknown
                const error = importWork(raw)
                setImportMessage(error ?? 'Imported. This browser switched to that project. The file had no model key.')
              } catch {
                setImportMessage('That file is not JSON.')
              }
            }}
          />
        </label>
        {importMessage ? <p className="mt-3">{importMessage}</p> : null}
      </section>
    </div>
  )
}
