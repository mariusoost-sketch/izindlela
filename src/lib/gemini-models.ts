export const GEMINI_DEFAULT = 'gemini-flash-latest'

export const GEMINI_FALLBACKS = ['gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'] as const

export type GeminiResult =
  | { ok: true; model: string; text: string; detail: string; status: number }
  | { ok: false; model: string | null; text: string; detail: string; status: number }

type FetchLike = (url: string, init: RequestInit) => Promise<Pick<Response, 'ok' | 'status' | 'json'>>

export function geminiChain(override = ''): string[] {
  const named = String(override || '').trim()
  const ordered = named && named !== GEMINI_DEFAULT ? [named, GEMINI_DEFAULT, ...GEMINI_FALLBACKS] : [GEMINI_DEFAULT, ...GEMINI_FALLBACKS]
  const seen = new Set<string>()
  const chain: string[] = []
  for (const name of ordered) {
    if (!name || seen.has(name)) continue
    seen.add(name)
    chain.push(name)
  }
  return chain
}

export function geminiFailureKind(status: number, message = ''): 'unavailable' | 'busy' | 'rejected' | 'other' {
  const text = String(message || '')
  if (status === 404 || /no longer available/i.test(text)) return 'unavailable'
  if (status === 503 || status === 429) return 'busy'
  if (status === 401 || status === 403) return 'rejected'
  return 'other'
}

export function backoffMs(attempt: number): number {
  return 1000 * 2 ** Math.max(0, attempt - 1)
}

function scrub(text: string, apiKey: string): string {
  let out = String(text || '')
  if (apiKey) out = out.split(apiKey).join('[key]')
  return out.slice(0, 220)
}

function replyText(json: { candidates?: { content?: { parts?: { text?: string }[] } }[] }): string {
  const parts = json?.candidates?.[0]?.content?.parts || []
  return parts.map((part) => part.text || '').join('\n').trim()
}

export async function completeGemini(input: {
  apiKey: string
  models: string[]
  prompt: string
  fetchImpl?: FetchLike
  sleep?: (ms: number) => Promise<void>
}): Promise<GeminiResult> {
  const fetchImpl = input.fetchImpl ?? fetch
  const sleep = input.sleep ?? ((ms: number) => new Promise((resolve) => setTimeout(resolve, ms)))
  const notes: string[] = []
  let lastModel = input.models[0] || null
  for (const model of input.models) {
    lastModel = model
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      let response: Pick<Response, 'ok' | 'status' | 'json'>
      try {
        response = await fetchImpl(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
          method: 'POST',
          signal: AbortSignal.timeout(25000),
          headers: { 'content-type': 'application/json', 'x-goog-api-key': input.apiKey },
          body: JSON.stringify({ contents: [{ parts: [{ text: input.prompt }] }] }),
        })
      } catch (error) {
        const timedOut = error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError')
        if (attempt < 3) {
          await sleep(backoffMs(attempt))
          continue
        }
        notes.push(`${model}: ${timedOut ? 'timed out' : 'could not be reached'}`)
        break
      }
      const json = (await response.json().catch(() => ({}))) as {
        error?: { message?: string; status?: string }
        candidates?: { content?: { parts?: { text?: string }[] } }[]
      }
      if (response.ok) {
        const text = replyText(json)
        if (!text) {
          notes.push(`${model}: empty reply`)
          break
        }
        return { ok: true, model, text, detail: '', status: 200 }
      }
      const message = scrub(json?.error?.message || json?.error?.status || '', input.apiKey)
      const kind = geminiFailureKind(response.status, message)
      if (kind === 'rejected') {
        return { ok: false, model, text: '', detail: 'The provider rejected this key. Nothing was saved.', status: response.status }
      }
      if (kind === 'unavailable') {
        notes.push(`${model}: no longer available`)
        break
      }
      if (kind === 'busy' && attempt < 3) {
        await sleep(backoffMs(attempt))
        continue
      }
      notes.push(`${model}: ${response.status}${message ? ` ${message}` : ''}`.trim())
      break
    }
  }
  return {
    ok: false,
    model: lastModel,
    text: '',
    detail: notes.join('; ').slice(0, 500) || 'The model step failed.',
    status: 503,
  }
}
