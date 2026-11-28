import { useState, type FormEvent } from 'react'
import { Field } from '../components/Bits'
import type { LedgerClaim } from '../data/claims'
import { claimRows } from '../lib/projects'
import { CONFIDENCE_LABEL, OUTCOME_LABEL, STRUCTURE_LABEL, formatCalled } from '../lib/labels'
import { usePageTitle } from '../lib/title'
import { useApp } from '../state/app-context'
import type { Confidence, Outcome, Structure } from '../types'

type Filter = 'all' | 'open' | 'closed' | 'withdrawn'

export function Claims({ canRecord }: { canRecord: boolean }) {
  const { project, addClaim } = useApp()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  const url = `${window.location.origin}${base}/#/claims`
  usePageTitle('Claims ledger')

  const rows: LedgerClaim[] = project ? claimRows(project) : []
  const visible = rows.filter((claim) => {
    if (filter === 'open' && claim.outcome !== 'open') return false
    if (filter === 'closed' && (claim.outcome === 'open' || claim.outcome === 'withdrawn')) return false
    if (filter === 'withdrawn' && claim.outcome !== 'withdrawn') return false
    if (query && !`${claim.statement} ${claim.outcomeNote}`.toLowerCase().includes(query.toLowerCase())) return false
    return true
  })

  return (
    <div>
      <p className="eyebrow">Public ledger</p>
      <h1 className="serif mt-2 text-4xl md:text-5xl">Claims ledger</h1>
      <p className="lede mt-3 max-w-3xl">
        Written to be read by people who were not in the room. A claim says what was called, when, with what confidence, and what became of it. Agents do not close a claim. A person does.
      </p>
      <p className="footnote mt-3">Example rows are marked. They are a demonstration of the ledger’s discipline, not a historical record of a real engagement.</p>
      <p className="mt-4 max-w-3xl">
        <span className="font-semibold">Public address. </span>
        <span className="break-all">{url}</span>
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {(
          [
            ['all', 'All'],
            ['open', 'Open'],
            ['closed', 'Closed'],
            ['withdrawn', 'Withdrawn'],
          ] as const
        ).map(([id, label]) => (
          <button key={id} type="button" className="btn-quiet" aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {label}
          </button>
        ))}
      </div>
      <label className="field mt-3 max-w-md">
        <span>Search the ledger</span>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      {visible.length === 0 ? (
        <p className="card mt-4">No claim matches this view.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="data min-w-[960px]">
            <thead>
              <tr>
                <th>Claim</th>
                <th>Called</th>
                <th>Horizon</th>
                <th>Confidence</th>
                <th>Structure</th>
                <th>Outcome</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((claim) => (
                <tr key={claim.id}>
                  <th scope="row">
                    {claim.statement}
                    <span className="footnote mt-1 block font-normal normal-case tracking-normal">
                      {claim.example ? 'Example' : 'Recorded in this browser'} · {claim.authorLabel}
                    </span>
                  </th>
                  <td>{formatCalled(claim.calledOn)}</td>
                  <td>{claim.horizon}</td>
                  <td>{claim.confidence ? CONFIDENCE_LABEL[claim.confidence] : 'Withheld'}</td>
                  <td>{STRUCTURE_LABEL[claim.structure]}</td>
                  <td>{OUTCOME_LABEL[claim.outcome]}</td>
                  <td>{claim.outcomeNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {canRecord ? <RecordForm onAdd={addClaim} /> : <p className="footnote mt-6">Recording a claim is done inside the pilot, by a person.</p>}
    </div>
  )
}

function RecordForm({
  onAdd,
}: {
  onAdd: (claim: {
    statement: string
    calledOn: string
    horizon: string
    structure: Structure
    confidence: Confidence | null
    outcome: Outcome
    outcomeNote: string
  }) => void
}) {
  const [statement, setStatement] = useState('')
  const [calledOn, setCalledOn] = useState(() => new Date().toISOString().slice(0, 10))
  const [horizon, setHorizon] = useState('')
  const [structure, setStructure] = useState<Structure>('unstable')
  const [confidence, setConfidence] = useState<Confidence>('moderate')
  const [outcome, setOutcome] = useState<Outcome>('open')
  const [outcomeNote, setOutcomeNote] = useState('')
  const [saved, setSaved] = useState(false)

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    onAdd({
      statement: statement.trim(),
      calledOn,
      horizon: horizon.trim(),
      structure,
      confidence: structure === 'stable' ? confidence : null,
      outcome,
      outcomeNote: outcomeNote.trim(),
    })
    setStatement('')
    setHorizon('')
    setOutcomeNote('')
    setSaved(true)
  }

  return (
    <form onSubmit={onSubmit} className="card mt-8 max-w-3xl">
      <h2 className="serif text-2xl">Record a claim</h2>
      <p className="footnote mt-2">A person enters this. Confidence is available only when you mark the structure as stable. Otherwise it is withheld.</p>
      <div className="mt-4 grid gap-4">
        <Field label="The sentence that was called" hint="One claim. Specific enough to revisit.">
          <textarea value={statement} onChange={(event) => setStatement(event.target.value)} required maxLength={500} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Called on">
            <input type="date" value={calledOn} onChange={(event) => setCalledOn(event.target.value)} required />
          </Field>
          <Field label="Horizon">
            <input value={horizon} onChange={(event) => setHorizon(event.target.value)} required placeholder="2030" />
          </Field>
        </div>
        <fieldset>
          <legend className="font-semibold">Structure</legend>
          <label className="mt-2 mr-4 inline-flex items-center gap-2">
            <input type="radio" name="structure" checked={structure === 'unstable'} onChange={() => setStructure('unstable')} />
            Unstable — withhold confidence
          </label>
          <label className="inline-flex items-center gap-2">
            <input type="radio" name="structure" checked={structure === 'stable'} onChange={() => setStructure('stable')} />
            Stable enough for a direction
          </label>
        </fieldset>
        {structure === 'stable' ? (
          <Field label="Confidence">
            <select value={confidence} onChange={(event) => setConfidence(event.target.value as Confidence)}>
              <option value="low">Low</option>
              <option value="moderate">Moderate</option>
              <option value="high">High</option>
            </select>
          </Field>
        ) : (
          <p className="footnote">Confidence withheld.</p>
        )}
        <Field label="Outcome">
          <select value={outcome} onChange={(event) => setOutcome(event.target.value as Outcome)}>
            {Object.entries(OUTCOME_LABEL).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Note">
          <textarea value={outcomeNote} onChange={(event) => setOutcomeNote(event.target.value)} maxLength={800} />
        </Field>
      </div>
      <button type="submit" className="btn mt-4">
        Add to the ledger
      </button>
      {saved ? <p className="footnote mt-3">Recorded in this browser. Export it from Settings if it should leave this machine.</p> : null}
    </form>
  )
}
