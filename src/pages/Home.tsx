import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ImportProjectFile } from '../components/ImportProjectFile'
import { StageStrip } from '../components/StageStrip'
import { Suggest } from '../components/Suggest'
import { CHARTER } from '../data/project'
import { STAGES } from '../data/stages'
import { buildExport, download, exportName } from '../lib/export'
import { inferPlacement, inferPlacementWithModel, placementLine, placementText } from '../lib/placement'
import { countryName, COUNTRIES, stageLabel } from '../lib/projects'
import { usePageTitle } from '../lib/title'
import { useApp } from '../state/app-context'

export function Home() {
  const app = useApp()
  const { project, state, updateProject } = app
  usePageTitle('Locate')
  const [importMessage, setImportMessage] = useState('')
  if (!project) return null

  return (
    <div>
      <p className="eyebrow">01 · Locate</p>
      <label className="field mt-3">
        <span>Foresight question</span>
        <textarea
          value={project.question}
          onChange={(event) => updateProject((item) => ({ ...item, question: event.target.value }))}
          onBlur={() => void reread(project, state.llm, updateProject)}
        />
      </label>
      <p className="footnote mt-3">{placementLine(project.scope, project.aim)}</p>
      <p className="footnote mt-1">{project.context || 'No context yet.'}</p>
      <div className="mt-6">
        <StageStrip current="locate" />
      </div>
      <section className="mt-8 grid gap-4 lg:grid-cols-2">
          <label className="field">
            <span>Title</span>
            <input
              value={project.title}
              onChange={(event) => updateProject((item) => ({ ...item, title: event.target.value }))}
              onBlur={() => void reread(project, state.llm, updateProject)}
            />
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
            <textarea
              value={project.context}
              onChange={(event) => updateProject((item) => ({ ...item, context: event.target.value, client: event.target.value || 'No client named yet.' }))}
              onBlur={() => void reread(project, state.llm, updateProject)}
            />
          </label>
          <label className="field lg:col-span-2">
            <span>What good looks like</span>
            <textarea value={project.goodLooksLike} onChange={(event) => updateProject((item) => ({ ...item, goodLooksLike: event.target.value }))} placeholder="In the client’s words." />
          </label>
        </section>
      <section className="mt-10 grid gap-4 lg:grid-cols-2">
        <article className="card">
          <h2 className="serif text-2xl">What good looks like</h2>
          <p className="serif mt-3 text-xl italic">“{project.goodLooksLike || 'Not written yet.'}”</p>
          <p className="footnote mt-3">
            Horizon {project.horizon}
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
              <p className="mt-1 leading-relaxed">{stage.sentence}</p>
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
          <Link to="/report" className="btn no-underline">
            See the whole project
          </Link>
          <Link to="/project/new" className="btn-quiet no-underline">
            Start another project
          </Link>
        </div>
        <ImportProjectFile label="Import a project JSON" onResult={setImportMessage} />
        {importMessage ? <p className="mt-3">{importMessage}</p> : null}
      </section>
    </div>
  )
}

async function reread(
  project: NonNullable<ReturnType<typeof useApp>['project']>,
  llm: ReturnType<typeof useApp>['state']['llm'],
  updateProject: ReturnType<typeof useApp>['updateProject'],
) {
  if (project.placementSource === 'stated') return
  const heuristic = inferPlacement(placementText(project))
  updateProject((item) => (item.placementSource === 'stated' ? item : { ...item, ...heuristic, placementSource: 'heuristic' }))
  const modelled = await inferPlacementWithModel(placementText(project), llm)
  if (!modelled) return
  updateProject((item) => (item.placementSource === 'stated' ? item : { ...item, ...modelled, placementSource: 'model' }))
}
