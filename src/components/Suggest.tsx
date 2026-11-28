import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { runBrowserModel } from '../lib/webllm'
import { acceptDraft, type DraftItem } from '../lib/projects'
import {
  beginSuggest,
  clearSuggest,
  finishSuggest,
  readSuggest,
  subscribeSuggest,
  updateSuggestItems,
} from '../lib/suggest-store'
import { completeInBrowser, failureCopy, parseStageDraft, readableFallback, stagePromptFor } from '../lib/suggest'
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
  const record = useSyncExternalStore(
    subscribeSuggest,
    () => readSuggest(project.id, stage),
    () => null,
  )
  const [now, setNow] = useState(() => Date.now())
  const drafting = record?.phase === 'drafting'
  const hasKey = Boolean(state.llm.key.trim())

  useEffect(() => {
    if (!drafting) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [drafting, record?.startedAt])

  const elapsed = record ? Math.max(0, Math.round((now - record.startedAt) / 1000)) : 0

  function remember(local: boolean) {
    const projectId = project.id
    const prompt = stagePromptFor(stage, project)
    const llm = state.llm
    beginSuggest(projectId, stage, async (report) => {
      try {
        const result = local
          ? await runBrowserModel(prompt, report)
          : await completeInBrowser({
              provider: llm.provider,
              model: llm.model,
              apiKey: llm.key,
              baseUrl: llm.baseUrl,
              prompt,
              stage,
              onAttempt: ({ model, attempt }) => report(`Asking ${model}… (attempt ${attempt})`),
            })
        if (!result.ok) {
          finishSuggest(projectId, stage, {
            phase: 'error',
            statusText: '',
            model: '',
            items: [],
            raw: '',
            error: result.error,
            provider: '',
          })
          return
        }
        const drafts = parseStageDraft(stage, result.text)
        const model = result.provider.replace(/^gemini · /, '')
        if (!drafts.length) {
          const fallback = readableFallback(result.text)
          if (fallback.json && !fallback.prose) {
            finishSuggest(projectId, stage, {
              phase: 'error',
              statusText: '',
              model,
              items: [],
              raw: '',
              error: "The model's reply couldn't be turned into draft items. Retry.",
              provider: result.provider,
            })
            return
          }
          finishSuggest(projectId, stage, {
            phase: 'raw',
            statusText: '',
            model,
            items: [],
            raw: fallback.prose,
            error: 'The reply is shown as text. It is AI-drafted evidence, not a forecast. Nothing was written into the project.',
            provider: result.provider,
          })
          return
        }
        finishSuggest(projectId, stage, {
          phase: 'ready',
          statusText: '',
          model,
          items: drafts,
          raw: '',
          error: '',
          provider: result.provider,
        })
      } catch (error) {
        finishSuggest(projectId, stage, {
          phase: 'error',
          statusText: '',
          model: '',
          items: [],
          raw: '',
          error: error instanceof Error ? error.message : 'The suggestion stopped before a reply arrived.',
          provider: '',
        })
      }
    })
  }

  function onSuggest() {
    if (drafting) return
    if (!hasKey) {
      finishSuggest(project.id, stage, {
        phase: 'no-key',
        statusText: '',
        model: '',
        items: [],
        raw: '',
        error: failureCopy('no-key'),
        provider: 'no-key',
      })
      return
    }
    remember(false)
  }

  function accept(item: DraftItem) {
    if (project.kind === 'example') {
      finishSuggest(project.id, stage, {
        phase: 'error',
        statusText: '',
        model: record?.model ?? '',
        items: record?.items ?? [],
        raw: record?.raw ?? '',
        error: 'The example is a read-only template. Start your own project to keep a suggestion.',
        provider: record?.provider ?? '',
      })
      return
    }
    updateProject((current) => acceptDraft(current, item))
    const next = (record?.items ?? []).filter((entry) => entry.id !== item.id)
    if (!next.length) clearSuggest(project.id, stage)
    else updateSuggestItems(project.id, stage, next)
  }

  function edit(id: string, patch: Partial<Pick<DraftItem, 'heading' | 'detail' | 'note'>>) {
    updateSuggestItems(
      project.id,
      stage,
      (record?.items ?? []).map((item) => (item.id === id ? { ...item, ...patch } : item)),
    )
  }

  return (
    <section className="card mt-6 border-t-4 border-t-cusp" aria-label="Draft with AI">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold">Draft with AI</h2>
          <p className="footnote mt-1">A suggestion is AI-drafted evidence, not a forecast. Accept, edit, or dismiss each one.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={onSuggest} disabled={drafting}>
            {drafting ? 'Drafting…' : 'Suggest'}
          </button>
          {record?.phase === 'error' ? (
            <button type="button" className="btn" onClick={onSuggest}>
              Retry
            </button>
          ) : null}
        </div>
      </div>
      {!hasKey ? <p className="footnote mt-3">No key in this browser. A click explains the choices and sends nothing.</p> : null}
      {state.llm.provider === 'gemini' || state.llm.provider === 'openrouter' ? (
        <p className="footnote mt-2">Gemini and OpenRouter are called directly from this browser. The key is not sent to this site.</p>
      ) : (
        <p className="footnote mt-2">This provider uses the server proxy. GitHub Pages has none, so use Gemini or OpenRouter here, or run the Docker host.</p>
      )}
      {drafting ? (
        <p className="mt-3" role="status">
          {record?.statusText || 'Starting…'} · {elapsed}s
        </p>
      ) : null}
      {record?.phase === 'ready' && record.model ? <p className="mt-3">Answered by {record.model}.</p> : null}
      {record?.phase === 'error' || record?.phase === 'no-key' || record?.phase === 'raw' ? (
        <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
          <p className="leading-relaxed" role={record.phase === 'error' ? 'alert' : 'status'}>
            {record.error}
          </p>
          <button type="button" className="btn-quiet" onClick={() => clearSuggest(project.id, stage)}>
            Dismiss
          </button>
        </div>
      ) : null}
      {record?.phase === 'no-key' ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn" disabled={drafting} onClick={() => remember(true)}>
            Draft in this browser
          </button>
          <Link className="btn-quiet no-underline" to="/settings">
            Open Settings
          </Link>
        </div>
      ) : null}
      {record?.raw ? <pre className="mt-3 whitespace-pre-wrap rounded-xl bg-paper p-3 text-sm">{record.raw}</pre> : null}
      {record?.items.length ? (
        <ul className="mt-4 grid gap-3">
          {record.items.map((item) => (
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
                <button
                  type="button"
                  className="btn-quiet"
                  onClick={() => {
                    const next = record.items.filter((entry) => entry.id !== item.id)
                    if (!next.length && !record.raw) clearSuggest(project.id, stage)
                    else updateSuggestItems(project.id, stage, next)
                  }}
                >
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
