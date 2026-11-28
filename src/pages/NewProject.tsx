import { NewProjectForm } from '../components/NewProjectForm'
import { usePageTitle } from '../lib/title'

export function NewProject() {
  usePageTitle('Start a project')
  return (
    <div className="mx-auto max-w-3xl">
      <p className="eyebrow">A project of your own</p>
      <h1 className="serif mt-2 text-4xl md:text-5xl">Start a project</h1>
      <p className="lede mt-3">The example stays in the switcher. This form opens a blank walk through all eight stages.</p>
      <div className="mt-6">
        <NewProjectForm includeName={false} />
      </div>
    </div>
  )
}
