import { stripSecrets } from './secrets.mjs'

const PROVIDERS = new Set(['openai', 'anthropic', 'gemini', 'openrouter', 'compatible'])

function fail(statusCode, message) {
  const error = new Error(message)
  error.statusCode = statusCode
  throw error
}

export function assertSafeBase(raw) {
  let url
  try {
    url = new URL(raw)
  } catch {
    fail(400, 'The base URL is not a URL.')
  }
  if (url.protocol !== 'https:') fail(400, 'The base URL has to be https.')
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, '')
  if (host === 'metadata.google.internal' || host.startsWith('169.254.')) {
    fail(400, 'That host is not allowed.')
  }
  return url
}

function scrub(text, apiKey) {
  let out = String(text || '')
  if (apiKey) out = out.split(apiKey).join('[key]')
  return out.slice(0, 300)
}

async function readProvider(response, apiKey) {
  const json = await response.json().catch(() => ({}))
  if (response.status === 401 || response.status === 403) {
    fail(401, 'The provider rejected this key. Nothing was saved.')
  }
  if (!response.ok) {
    const message = json.error?.message || json.error?.status || `The provider returned ${response.status}.`
    fail(502, scrub(message, apiKey))
  }
  return json
}

async function callProvider({ provider, apiKey, model, prompt, baseUrl }) {
  const signal = AbortSignal.timeout(25000)
  if (provider === 'anthropic') {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal,
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: model || 'claude-3-5-haiku-latest',
        max_tokens: 700,
        messages: [{ role: 'user', content: prompt }],
      }),
    })
    const json = await readProvider(response, apiKey)
    return (json.content || []).map((part) => part.text || '').join('\n')
  }
  if (provider === 'gemini') {
    const chosen = model || 'gemini-flash-latest'
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(chosen)}:generateContent`,
      {
        method: 'POST',
        signal,
        headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      },
    )
    const json = await readProvider(response, apiKey)
    return (json.candidates?.[0]?.content?.parts || []).map((part) => part.text || '').join('\n')
  }
  const compatible = provider === 'compatible'
  const openRouter = provider === 'openrouter'
  if (provider !== 'openai' && !openRouter && !compatible) fail(400, 'Choose a provider from the list.')
  let endpoint = 'https://api.openai.com/v1/chat/completions'
  if (openRouter) endpoint = 'https://openrouter.ai/api/v1/chat/completions'
  if (compatible) {
    if (!baseUrl) fail(400, 'An OpenAI-compatible provider needs a base URL.')
    const url = assertSafeBase(baseUrl)
    const base = url.toString().replace(/\/$/, '')
    endpoint = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`
  }
  const headers = { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` }
  if (openRouter) {
    headers['http-referer'] = 'https://app.cuspforesight.com'
    headers['x-title'] = 'Izindlela'
  }
  const response = await fetch(endpoint, {
    method: 'POST',
    signal,
    headers,
    body: JSON.stringify({
      model: model || (openRouter ? 'openai/gpt-4o-mini' : 'gpt-4o-mini'),
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 700,
    }),
  })
  const json = await readProvider(response, apiKey)
  return json.choices?.[0]?.message?.content || ''
}

export async function completeRequest(input) {
  const provider = String(input?.provider || '')
  const apiKey = String(input?.apiKey || '')
  const model = String(input?.model || '').slice(0, 120)
  const prompt = String(input?.prompt || '')
  const baseUrl = String(input?.baseUrl || '')
  if (!PROVIDERS.has(provider)) return { status: 400, body: { error: 'Choose a provider from the list.' } }
  if (!apiKey.trim()) return { status: 400, body: { error: 'Paste a key in settings first. The pilot does not ship one.' } }
  if (apiKey.length > 400) return { status: 400, body: { error: 'That key is longer than expected.' } }
  if (!prompt.trim()) return { status: 400, body: { error: 'The sensing prompt was empty.' } }
  if (prompt.length > 6000) return { status: 400, body: { error: 'The prompt is too long for this pilot.' } }
  try {
    const text = await callProvider({ provider, apiKey, model, prompt, baseUrl })
    if (!String(text).trim()) return { status: 502, body: { error: 'The provider returned an empty reply.' } }
    return { status: 200, body: stripSecrets({ text: String(text).slice(0, 8000), provider }) }
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      return { status: 504, body: { error: 'The provider did not answer in time.' } }
    }
    const status = error?.statusCode === 400 || error?.statusCode === 401 ? error.statusCode : 502
    return { status, body: { error: scrub(error instanceof Error ? error.message : 'The provider call failed.', apiKey) } }
  }
}
