import { Link } from 'react-router-dom'
import { AGENTS } from '../data/agents'
import { stageById } from '../data/stages'
import { useApp } from '../state/app-context'

export function AgentPanel() {
  const { state } = useApp()
  return (
    <div className="p-4">
      <p className="eyebrow">Agents</p>
      <h2 className="serif mt-1 text-2xl">Evidence, held lightly</h2>
      <p className="footnote mt-2">
        These are example records of what each agent would bring into the room. They are not a live run. A sensing check, if you choose to make one, lives in Settings.
      </p>
      <p className="mt-3 text-sm font-semibold">Agents sense. People judge.</p>
      {state.lastSense ? (
        <article className="card mt-4">
          <p className="chip">Latest sensing check · evidence</p>
          <p className="footnote mt-2">
            {new Date(state.lastSense.at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })} · {state.lastSense.provider}
          </p>
          <p className="mt-2 whitespace-pre-wrap leading-relaxed">{state.lastSense.text}</p>
        </article>
      ) : null}
      <ol className="mt-4 grid gap-3">
        {AGENTS.map((agent) => {
          const stage = stageById(agent.stage)
          return (
            <li key={agent.id} className="card">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-semibold">{agent.name}</h3>
                <span className="chip">Example record</span>
              </div>
              <p className="footnote mt-1">{agent.mandate}</p>
              <p className="mt-3 leading-relaxed">{agent.found}</p>
              <p className="footnote mt-3">
                <span className="font-semibold text-navy">Uncertainty. </span>
                {agent.uncertainty}
              </p>
              <p className="footnote mt-2">
                <span className="font-semibold text-navy">Waiting on a person. </span>
                {agent.awaiting}
              </p>
              <Link to={stage.path} className="text-link mt-3 inline-block">
                Open {stage.name}
              </Link>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
