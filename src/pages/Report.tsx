import { useEffect, useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { download } from '../lib/export'
import {
  composeReport,
  narrativePrompt,
  parseNarrative,
  reportFooter,
  reportHtml,
  reportMarkdown,
  type ReportLength,
} from '../lib/report'
import { beginSuggest, clearSuggest, finishSuggest, readSuggest, subscribeSuggest } from '../lib/suggest-store'
import { completeInBrowser, failureCopy } from '../lib/suggest'
import { usePageTitle } from '../lib/title'
import { useApp, useProject } from '../state/app-context'

const LENGTHS: { id: ReportLength; label: string; hint: string }[] = [
  { id: 'insight', label: 'Insight', hint: 'One paragraph' },
  { id: 'briefing', label: 'Briefing', hint: 'One or two pages' },
  { id: 'full', label: 'Full study', hint: 'Every stage' },
]

const NOTES_KEY = 'izindlela.report-notes.v1'

function readNotes(): Record<string, string> {
  try {
    const parsed = JSON.parse(localStorage.getItem(NOTES_KEY) || '{}') as unknown
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {}
  } catch {
    return {}
  }
}

function noteKey(projectId: string, length: ReportLength): string {
  return `${projectId}:${length}`
}

export function Report() {
  const project = useProject()
  const { state } = useApp()
  const [length, setLength] = useState<ReportLength>('briefing')
  const [copied, setCopied] = useState('')
  const [notes, setNotes] = useState<Record<string, string>>(() => readNotes())
  const date = new Date().toISOString().slice(0, 10)
  const document = composeReport(project, length, date)
  const narrative = notes[noteKey(project.id, length)] || ''
  const slot = `report:${length}`
  const record = useSyncExternalStore(subscribeSuggest, () => readSuggest(project.id, slot), () => null)
  const [now, setNow] = useState(() => Date.now())
  const drafting = record?.phase === 'drafting'
  usePageTitle('Report')

  useEffect(() => {
    if (!drafting) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [drafting, record?.startedAt])

  const elapsed = record ? Math.max(0, Math.round((now - record.startedAt) / 1000)) : 0

  function saveNote(text: string) {
    const next = { ...readNotes(), [noteKey(project.id, length)]: text }
    localStorage.setItem(NOTES_KEY, JSON.stringify(next))
    setNotes(next)
  }

  function onNarrative() {
    if (drafting) return
    if (!state.llm.key.trim()) {
      finishSuggest(project.id, slot, {
        phase: 'no-key',
        statusText: '',
        model: '',
        items: [],
        raw: '',
        error: failureCopy('no-key'),
        provider: '',
      })
      return
    }
    const prompt = narrativePrompt(length, document)
    const llm = state.llm
    beginSuggest(project.id, slot, async (report) => {
      const result = await completeInBrowser({
        provider: llm.provider,
        model: llm.model,
        apiKey: llm.key,
        baseUrl: llm.baseUrl,
        prompt,
        onAttempt: ({ model, attempt }) => report(`Asking ${model}… (attempt ${attempt})`),
      })
      if (!result.ok) {
        finishSuggest(project.id, slot, { phase: 'error', statusText: '', model: '', items: [], raw: '', error: result.error, provider: '' })
        return
      }
      const prose = parseNarrative(result.text)
      const model = result.provider.replace(/^gemini · /, '')
      finishSuggest(project.id, slot, {
        phase: 'ready',
        statusText: '',
        model,
        items: [],
        raw: prose,
        error: '',
        provider: result.provider,
      })
    })
  }

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(reportMarkdown(document, narrative))
      setCopied('Copied.')
    } catch {
      setCopied('The browser did not allow the copy. Use Download Markdown.')
    }
  }

  return (
    <article className="report mx-auto max-w-3xl">
      <header className="no-print">
        <p className="eyebrow">The whole project</p>
        <h1 className="serif mt-2 text-4xl md:text-5xl">Report</h1>
        <p className="lede mt-3">Built from what this project already holds. It scales from one paragraph to the full study. Nothing here is a forecast.</p>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Report length">
          {LENGTHS.map((item) => (
            <button key={item.id} type="button" className="btn-quiet" aria-pressed={length === item.id} onClick={() => setLength(item.id)}>
              {item.label}
              <span className="footnote ml-2 font-normal">{item.hint}</span>
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={() => window.print()}>
            Print / Save as PDF
          </button>
          <button type="button" className="btn-quiet" onClick={() => download(`${fileBase(project.title, length)}.doc`, reportHtml(document, narrative), 'application/msword')}>
            Download as Word-friendly HTML (.doc)
          </button>
          <button type="button" className="btn-quiet" onClick={() => download(`${fileBase(project.title, length)}.md`, reportMarkdown(document, narrative), 'text/markdown')}>
            Download Markdown
          </button>
          <button type="button" className="btn-quiet" onClick={() => void onCopy()}>
            Copy to clipboard
          </button>
          <button type="button" className="btn" onClick={onNarrative} disabled={drafting}>
            {drafting ? 'Drafting…' : 'AI narrative'}
          </button>
        </div>
        {copied ? <p className="footnote mt-2">{copied}</p> : null}
        {drafting ? (
          <p className="mt-3" role="status">
            {record?.statusText || 'Starting…'} · {elapsed}s
          </p>
        ) : null}
        {record?.phase === 'ready' ? (
          <div className="card mt-4">
            <p className="chip">AI-drafted · not a forecast{record.model ? ` · Answered by ${record.model}` : ''}</p>
            <label className="field mt-3">
              <span>Draft upshot</span>
              <textarea value={record.raw} onChange={(event) => finishSuggest(project.id, slot, { ...record, raw: event.target.value })} />
            </label>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  saveNote(record.raw)
                  clearSuggest(project.id, slot)
                }}
              >
                Accept
              </button>
              <button type="button" className="btn-quiet" onClick={() => clearSuggest(project.id, slot)}>
                Dismiss
              </button>
            </div>
          </div>
        ) : null}
        {record?.phase === 'error' || record?.phase === 'no-key' ? (
          <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
            <p role="alert">{record.error}</p>
            <button type="button" className="btn" onClick={onNarrative}>
              Retry
            </button>
            <button type="button" className="btn-quiet" onClick={() => clearSuggest(project.id, slot)}>
              Dismiss
            </button>
          </div>
        ) : null}
      </header>
      <div className="mt-8">
        <p className="eyebrow">Report · {LENGTHS.find((item) => item.id === length)?.label}</p>
        <h2 className="serif mt-2 text-3xl md:text-4xl">{document.title}</h2>
        <p className="serif mt-4 text-2xl leading-snug">{document.question}</p>
        <p className="footnote mt-2">{document.date}</p>
        {narrative.trim() ? (
          <section className="report-keep mt-8">
            <h3 className="serif text-2xl">AI-drafted upshot</h3>
            <p className="chip mt-2">AI-drafted · not a forecast</p>
            <label className="field mt-3">
              <span className="sr-only">Accepted upshot</span>
              <textarea value={narrative} onChange={(event) => saveNote(event.target.value)} />
            </label>
          </section>
        ) : null}
        {document.sections.map((section) => (
          <section key={section.id} className={`report-keep mt-8 ${section.pageBreak ? 'report-break' : ''}`}>
            <h3 className="serif text-2xl">{section.heading}</h3>
            {section.emptyTo && !section.paragraphs.length && !section.bullets.length ? (
              <p className="mt-2">
                Not yet worked on.{' '}
                <Link className="text-link" to={section.emptyTo}>
                  Open this stage
                </Link>
              </p>
            ) : (
              <>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-3 leading-relaxed">
                    {paragraph}
                  </p>
                ))}
                {section.bullets.length ? (
                  <ul className="mt-3 grid gap-2">
                    {section.bullets.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : null}
              </>
            )}
          </section>
        ))}
      </div>
      <footer className="mt-12 border-t border-line pt-4">
        <p>{reportFooter()}</p>
        <p className="footnote mt-1">
          {document.title} · {document.date}
        </p>
      </footer>
    </article>
  )
}

function fileBase(title: string, length: ReportLength): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40)
  return `izindlela-report-${length}-${slug || 'project'}`
}
