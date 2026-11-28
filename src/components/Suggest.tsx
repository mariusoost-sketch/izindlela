import { useState } from 'react'
import { Link } from 'react-router-dom'
import { runBrowserModel } from '../lib/webllm'
import { acceptDraft, type DraftItem } from '../lib/projects'
import { completeInBrowser, failureCopy, parseStageDraft, stagePromptFor, type CompleteReason } from '../lib/suggest'
import { useApp, useProject } from '../state/app-context'
import type { StageId } from '../types'

const LABELS: Record<string, string> = {
  good: 'What good looks like',
  context: 'Context',
  'boundary-in': 'Inside the frame',
  'boundary-out': 'Outside the frame',
  actor: 'Who is in the system',
  cla: 'CLA reading',
  signal: 'Candidate signal',
  node: 'Map node',
  edge: 'Map link',
  scenario: 'Scenario logic',
  workshop: 'Workshop note',
  option: 'Design option',
  indicator: 'Indicator',
}

export function Suggest({ stage }: { stage: StageId }) {
  const project = useProject()
  const { state, updateProject } = useApp()
  const [busy, setBusy] = useState(false)
  const [reason, setReason] = useState<CompleteReason | ''>('')
  const [message, setMessage] = useState('')
  const [progress, setProgress] = useState('')
  const [items, setItems] = useState<DraftItem[]>([])
  const [raw, setRaw] = useState('')
  const hasKey = Boolean(state.llm.key.trim())

  async function draft(local: boolean) {
    setBusy(true)
    setMessage('')
    setReason('')
    setProgress('')
    setRaw('')
    const prompt = stagePromptFor(stage, project)
    const result = local
      ? await runBrowserModel(prompt, setProgress)
      : await completeInBrowser({
          provider: state.llm.provider,
          model: state.llm.model,
          apiKey: state.llm.key,
          baseUrl: state.llm.baseUrl,
          prompt,
        })
    setBusy(false)
    if (!result.ok) {
      const next = 'reason' in result ? result.reason : 'other'
      setReason(next === 'no-key' || next === 'bad-key' || next === 'quota' || next === 'unreachable' || next === 'empty' ? next : 'other')
      setMessage(result.error)
      setItems([])
      return
    }
    const drafts = parseStageDraft(stage, result.text)
    if (!drafts.length) {
      setRaw(result.text)
      setMessage('The reply came back as prose. It is labelled as AI-drafted evidence, not a forecast. Nothing was written into the project.')
      setItems([])
      return
    }
    setItems(drafts)
  }

  function onSuggest() {
    if (!hasKey) {
      setItems([])
      setRaw('')
      setReason('no-key')
      setMessage(failureCopy('no-key'))
      return
    }
    void draft(false)
  }

  function accept(item: DraftItem) {
    if (project.kind === 'example') {
      setMessage('The example is a read-only template. Start your own project to keep a suggestion. Reset restores the template.')
      return
    }
    updateProject((current) => acceptDraft(current, item))
    setItems((current) => current.filter((entry) => entry.id !== item.id))
  }

  function edit(id: string, patch: Partial<Pick<DraftItem, 'heading' | 'detail' | 'note'>>) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  return (
    <section className="card mt-6 border-t-4 border-t-cusp" aria-label="Draft with AI">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Draft with AI</h2>
          <p className="footnote mt-1">A suggestion is AI-drafted evidence, not a forecast. Accept, edit, or dismiss each one.</p>
        </div>
        <button type="button" className="btn" onClick={onSuggest} disabled={busy}>
          {busy ? 'Drafting…' : 'Suggest'}
        </button>
      </div>
      {!hasKey ? <p className="footnote mt-3">No key in this browser. A click explains the choices and sends nothing.</p> : null}
      {state.llm.provider === 'gemini' || state.llm.provider === 'openrouter' ? (
        <p className="footnote mt-2">Gemini and OpenRouter are called directly from this browser. The key is not sent to this site.</p>
      ) : (
        <p className="footnote mt-2">This provider uses the server proxy. GitHub Pages has none, so use Gemini or OpenRouter here, or run the Docker host.</p>
      )}
      {message ? (
        <p className="mt-3 leading-relaxed" role={reason === 'bad-key' || reason === 'quota' ? 'alert' : 'status'}>
          {message}
        </p>
      ) : null}
      {reason === 'no-key' ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn" disabled={busy} onClick={() => void draft(true)}>
            Draft in this browser
          </button>
          <Link className="btn-quiet no-underline" to="/settings">
            Open Settings
          </Link>
        </div>
      ) : null}
      {progress ? <p className="footnote mt-3">{progress}</p> : null}
      {raw ? <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-paper p-3 text-sm">{raw}</pre> : null}
      {items.length ? (
        <ul className="mt-4 grid gap-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-xl border border-line bg-paper p-3">
              <p className="chip">AI-drafted evidence, not a forecast · {LABELS[item.apply] ?? item.apply}</p>
              <label className="field mt-3">
                <span>Heading</span>
                <input value={item.heading} onChange={(event) => edit(item.id, { heading: event.target.value })} />
              </label>
              <label className="field mt-3">
                <span>Draft</span>
                <textarea value={item.detail} onChange={(event) => edit(item.id, { detail: event.target.value })} />
              </label>
              {item.note ? (
                <label className="field mt-3">
                  <span>Source or note</span>
                  <textarea value={item.note} onChange={(event) => edit(item.id, { note: event.target.value })} />
                </label>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn" onClick={() => accept(item)}>
                  Accept
                </button>
                <button type="button" className="btn-quiet" onClick={() => setItems((current) => current.filter((entry) => entry.id !== item.id))}>
                  Dismiss
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
