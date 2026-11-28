import { useEffect, useState, type FormEvent } from 'react'
import { Field } from '../components/Bits'
import { liveSession, sendMagicLink, signOutLive } from '../lib/adapters/auth'
import { listJobs } from '../lib/adapters/jobs'
import { sensingPrompt } from '../lib/adapters/llm'
import { completeInBrowser } from '../lib/suggest'
import { runBrowserModel } from '../lib/webllm'
import { pullDocument, pushDocument, readHealth, type Health } from '../lib/adapters/store'
import { supabaseConfigured } from '../lib/adapters/supabase'
import { buildExport, claimsCsv, download, exportName, mapCsv, signalsCsv, toPublicDocument } from '../lib/export'
import { usePageTitle } from '../lib/title'
import { useApp } from '../state/app-context'
import { DEFAULT_MODELS, REGIONS } from '../state/initial'
import type { ProviderId, Session } from '../types'

const PROVIDERS: { id: ProviderId; label: string }[] = [
  { id: 'openai', label: 'OpenAI' },
  { id: 'anthropic', label: 'Anthropic' },
  { id: 'gemini', label: 'Gemini' },
  { id: 'openrouter', label: 'OpenRouter' },
  { id: 'compatible', label: 'OpenAI-compatible' },
]

export function Settings() {
  const app = useApp()
  const { state, project } = app
  const [showKey, setShowKey] = useState(false)
  const [senseError, setSenseError] = useState('')
  const [sensing, setSensing] = useState(false)
  const [health, setHealth] = useState<Health | null>(null)
  const [storeMessage, setStoreMessage] = useState('')
  const [importMessage, setImportMessage] = useState('')
  const [email, setEmail] = useState('')
  const [authMessage, setAuthMessage] = useState('')
  const [live, setLive] = useState<Session | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [localBusy, setLocalBusy] = useState(false)
  const [localProgress, setLocalProgress] = useState('')
  const [localError, setLocalError] = useState('')
  usePageTitle('Settings')

  useEffect(() => {
    let cancel = false
    readHealth().then((value) => {
      if (!cancel) setHealth(value)
    })
    liveSession().then((value) => {
      if (!cancel) setLive(value)
    })
    return () => {
      cancel = true
    }
  }, [])

  async function onSense() {
    setSensing(true)
    setSenseError('')
    const result = await completeInBrowser({
      provider: state.llm.provider,
      model: state.llm.model,
      apiKey: state.llm.key,
      baseUrl: state.llm.baseUrl,
      prompt: sensingPrompt(project.question),
    })
    setSensing(false)
    if (!result.ok) {
      setSenseError(result.error)
      return
    }
    app.setLastSense(result.text, result.provider)
  }

  async function onMagic(event: FormEvent) {
    event.preventDefault()
    const result = await sendMagicLink(email)
    setAuthMessage(result.ok ? 'If that address can receive mail, a link is on its way.' : result.reason)
  }

  async function onPush() {
    if (!health) return
    const result = await pushDocument(health.storage, state.session?.userId || 'demo', toPublicDocument(project, state))
    setStoreMessage(result.ok ? 'A copy was saved. The model key was not included.' : result.reason)
  }

  async function onPull() {
    if (!health) return
    const result = await pullDocument(health.storage, state.session?.userId || 'demo')
    if (!result.ok) {
      setStoreMessage(result.reason)
      return
    }
    const error = app.importWork({ work: result.document })
    setStoreMessage(error ?? 'The saved copy replaced the work in this browser. Your key was kept.')
  }

  const jobs = listJobs(health?.storage ?? 'off')

  return (
    <div className="max-w-3xl">
      <p className="eyebrow">Settings</p>
      <h1 className="serif mt-2 text-4xl">Settings</h1>
      <p className="lede mt-3">Keys, a hosting placeholder, stealth, and a way to take the work with you.</p>

      <section className="card mt-8">
        <h2 className="serif text-2xl">Model key</h2>
        <p className="mt-2 leading-relaxed">
          Bring your own key. It stays in this browser. Gemini is the default, and on GitHub Pages the browser calls Gemini and OpenRouter directly. The key is not written into an export, a log, or a commit. Other providers still use the server proxy, which Docker and a self-hosted Node process provide. This pilot ships no key.
        </p>
        <div className="mt-4 grid gap-4">
          <Field label="Provider">
            <select
              value={state.llm.provider}
              onChange={(event) => app.setProvider(event.target.value as ProviderId)}
            >
              {PROVIDERS.map((provider) => (
                <option key={provider.id} value={provider.id}>
                  {provider.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Model" hint="Names change. Edit this if the provider rejects the starting point.">
            <input value={state.llm.model} onChange={(event) => app.setModel(event.target.value)} placeholder={DEFAULT_MODELS[state.llm.provider]} />
          </Field>
          {state.llm.provider === 'compatible' ? (
            <Field label="Base URL" hint="https, including /v1 if the provider uses it, without a key in the address.">
              <input type="url" value={state.llm.baseUrl} onChange={(event) => app.setBaseUrl(event.target.value)} placeholder="https://llm.example.gov/v1" />
            </Field>
          ) : null}
          <Field label="API key" hint="Stored locally. Left out of every export.">
            <input type={showKey ? 'text' : 'password'} value={state.llm.key} autoComplete="off" onChange={(event) => app.setKey(event.target.value)} />
          </Field>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-quiet" onClick={() => setShowKey((value) => !value)}>
              {showKey ? 'Hide key' : 'Show key'}
            </button>
            <button type="button" className="btn-quiet" onClick={app.forgetKey}>
              Forget key
            </button>
            <button type="button" className="btn" onClick={() => void onSense()} disabled={sensing}>
              {sensing ? 'Sensing…' : 'Run a sensing check'}
            </button>
          </div>
          {senseError ? <p role="alert">{senseError}</p> : null}
          {!state.llm.key ? <p className="footnote">No key in this browser. Suggest on each stage will say so and send nothing. The local model below is the fallback.</p> : null}
          {state.llm.provider === 'gemini' || state.llm.provider === 'openrouter' ? (
            <p className="footnote">This provider is called from the browser. A bad key or an empty quota is reported on the stage, and the key stays here.</p>
          ) : (
            <p className="footnote">This provider needs the proxy at /api/complete. GitHub Pages does not run it.</p>
          )}
        </div>
      </section>

      <section className="card mt-4">
        <h2 className="serif text-2xl">In this browser, no key</h2>
        <p className="mt-2 leading-relaxed">
          A small open model, SmolLM2 360M, can run here through WebLLM. It loads only when you ask. Nothing is sent to a provider, and no key is used. The reply is evidence for the room to judge.
        </p>
        <button
          type="button"
          className="btn mt-4"
          disabled={localBusy}
          onClick={() => {
            setLocalBusy(true)
            setLocalError('')
            setLocalProgress('')
            void runBrowserModel(sensingPrompt(project.question), setLocalProgress).then((result) => {
              setLocalBusy(false)
              if (!result.ok) setLocalError(result.error)
              else app.setLastSense(result.text, result.provider)
            })
          }}
        >
          {localBusy ? 'Loading the local model…' : 'Run a sensing check in this browser'}
        </button>
        {localProgress ? (
          <p className="footnote mt-3" role="status">
            {localProgress}
          </p>
        ) : null}
        {localError ? (
          <p className="mt-3" role="alert">
            {localError}
          </p>
        ) : null}
        <p className="footnote mt-3">
          The daily job on GitHub uses a different path. Add a repository secret named GEMINI_API_KEY under Settings, Secrets and variables, Actions. The workflow reads it and does not commit it. If the secret is absent, the job still refreshes the public series.
        </p>
      </section>

      <section className="card mt-4">
        <h2 className="serif text-2xl">Hosting region</h2>
        <p className="footnote mt-2">Placeholder. This pilot does not route data by region yet. The choice is recorded in this browser so a later host can honour it.</p>
        <Field label="Intended region">
          <select value={state.region} onChange={(event) => app.setRegion(event.target.value)}>
            {REGIONS.map((region) => (
              <option key={region.id} value={region.id}>
                {region.label}
              </option>
            ))}
          </select>
        </Field>
        <p className="footnote mt-3">Default: EU — Frankfurt (placeholder). The intended public host is app.cuspforesight.com. DNS is not configured from this pilot.</p>
      </section>

      <section className="card mt-4">
        <h2 className="serif text-2xl">Stealth mode</h2>
        <p className="mt-2 leading-relaxed">Covers worldview and myth for this project. The litany and the system stay visible. Notes you have written are kept and covered, not deleted.</p>
        <button type="button" role="switch" aria-checked={state.stealth} className="btn-quiet mt-4" onClick={() => app.setStealth(!state.stealth)}>
          {state.stealth ? 'Stealth is on' : 'Stealth is off'}
        </button>
      </section>

      <section className="card mt-4">
        <h2 className="serif text-2xl">Take the work with you</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn" onClick={() => download(exportName(project), JSON.stringify(buildExport(state), null, 2), 'application/json')}>
            Export JSON
          </button>
          <button type="button" className="btn-quiet" onClick={() => download('izindlela-signals.csv', signalsCsv(project), 'text/csv')}>
            Signals CSV
          </button>
          <button type="button" className="btn-quiet" onClick={() => download('izindlela-claims.csv', claimsCsv(project), 'text/csv')}>
            Claims CSV
          </button>
          <button type="button" className="btn-quiet" onClick={() => download('izindlela-map.csv', mapCsv(project), 'text/csv')}>
            Map CSV
          </button>
        </div>
        <Field label="Import a JSON export" hint="A key inside the file is ignored. Your current key stays.">
          <input
            type="file"
            accept="application/json"
            onChange={async (event) => {
              const file = event.target.files?.[0]
              if (!file) return
              try {
                const raw = JSON.parse(await file.text()) as unknown
                const error = app.importWork(raw)
                setImportMessage(error ?? 'Imported. The file is now a project in this browser. Any key inside it was ignored, and your current key stayed.')
              } catch {
                setImportMessage('That file is not JSON.')
              }
            }}
          />
        </Field>
        {importMessage ? <p className="footnote mt-2">{importMessage}</p> : null}
      </section>

      <section className="card mt-4">
        <h2 className="serif text-2xl">Live services</h2>
        <p className="mt-2">
          Mode:{' '}
          <strong>
            {health == null ? 'Checking…' : health.storage === 'off' || health.storage === 'static' ? 'Demo, in this browser' : health.storage === 'postgres' ? 'Postgres on this host' : 'Supabase'}
          </strong>
        </p>
        {health && (health.storage === 'postgres' || health.storage === 'supabase') ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn" onClick={() => void onPush()}>
              Save a copy
            </button>
            <button type="button" className="btn-quiet" onClick={() => void onPull()}>
              Load the saved copy
            </button>
          </div>
        ) : (
          <p className="footnote mt-2">No database is attached. Stars, comments and notes remain in this browser. The README explains Supabase and a sovereign Postgres.</p>
        )}
        {storeMessage ? <p className="mt-3">{storeMessage}</p> : null}
        {supabaseConfigured() ? (
          <form onSubmit={(event) => void onMagic(event)} className="mt-4">
            <Field label="Email a sign-in link" hint="Uses Supabase Auth. The anon key is public by design. The service role key must never be put in this app.">
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
            </Field>
            <button type="submit" className="btn mt-3">
              Send a link
            </button>
          </form>
        ) : (
          <p className="footnote mt-3">Live sign-in is off. Set the Supabase URL and anon key at build time to enable it.</p>
        )}
        {authMessage ? <p className="mt-2">{authMessage}</p> : null}
        {live && state.session?.mode !== 'supabase' ? (
          <button type="button" className="btn-quiet mt-3" onClick={() => app.adoptSession(live)}>
            Use the live session ({live.name})
          </button>
        ) : null}
        {state.session?.mode === 'supabase' ? (
          <button
            type="button"
            className="btn-quiet mt-3"
            onClick={() => {
              void signOutLive()
              app.leave()
            }}
          >
            Sign out of the live session
          </button>
        ) : null}
      </section>

      <section className="card mt-4">
        <h2 className="serif text-2xl">Scheduled agent jobs</h2>
        <ul className="mt-3 grid gap-3">
          {jobs.map((job) => (
            <li key={job.id}>
              <p className="font-semibold">
                {job.name} · {job.cadence}
              </p>
              <p className="footnote">
                {job.status === 'declared' ? 'Declared' : 'Not scheduled'}. {job.note}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="card mt-4">
        <h2 className="serif text-2xl">Reset this browser</h2>
        <p className="mt-2">Restores the South Africa 2040 template. Projects you started stay in the switcher. Your name and your key stay.</p>
        {confirmReset ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="btn"
              onClick={() => {
                app.resetWork()
                setConfirmReset(false)
              }}
            >
              Reset the example work
            </button>
            <button type="button" className="btn-quiet" onClick={() => setConfirmReset(false)}>
              Keep my notes
            </button>
          </div>
        ) : (
          <button type="button" className="btn-quiet mt-3" onClick={() => setConfirmReset(true)}>
            Reset the example work
          </button>
        )}
      </section>
    </div>
  )
}
