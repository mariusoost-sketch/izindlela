import { Link } from 'react-router-dom'
import { STAGES } from '../data/stages'
import { stageLabel } from '../lib/projects'
import { useApp } from '../state/app-context'
import type { StageId } from '../types'

export function StageStrip({ current }: { current: StageId }) {
  const { project } = useApp()
  if (!project) return null
  return (
    <nav aria-label="Method progress" className="overflow-x-auto">
      <ol className="flex min-w-[52rem] gap-2">
        {STAGES.map((stage) => {
          const active = stage.id === current
          return (
            <li key={stage.id} className="min-w-0 flex-1">
              <Link
                to={stage.path}
                aria-current={active ? 'step' : undefined}
                className={`block rounded-xl border px-3 py-2 no-underline ${active ? 'border-azure bg-azure text-navy' : 'border-line bg-white text-navy'}`}
              >
                <span className="footnote block">{stage.n}</span>
                <span className="block font-semibold">{stage.name}</span>
                <span className="footnote block">{stageLabel(project, stage.id)}</span>
              </Link>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
