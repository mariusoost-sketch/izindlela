import type { ProviderId } from '../../types'

export type SenseResponse = { ok: true; text: string; provider: string } | { ok: false; error: string }

export function proxyUrl(): string {
  const configured = import.meta.env.VITE_LLM_PROXY_URL?.replace(/\/$/, '')
  if (configured) return `${configured}/api/complete`
  return '/api/complete'
}

export function sensingPrompt(question: string, guide = ''): string {
  return [
    'You are a sensing agent in the Izindlela foresight portal.',
    'Return evidence a person could check. Do not recommend a strategy. Do not assign a probability unless you can say the causal structure is stable, and say so explicitly when it is not.',
    'If you are unsure of a figure, say so. Do not invent one.',
    '',
    `Project question: ${question}`,
    guide,
    '',
    'Name up to five pieces of evidence this scan should not ignore. For each: a source a person could open, a STEEP tag, a CLA layer (litany, systemic, worldview, or myth), and one sentence of uncertainty.',
    'Close by labelling the reply as evidence, not a forecast.',
  ].join('\n')
}

export async function runSensing(input: {
  provider: ProviderId
  model: string
  apiKey: string
  baseUrl: string
  prompt: string
}): Promise<SenseResponse> {
  if (!input.apiKey.trim()) {
    return { ok: false, error: 'Paste a key first. This pilot does not ship one, and the example evidence stays in place.' }
  }
  try {
    const response = await fetch(proxyUrl(), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        provider: input.provider,
        model: input.model,
        apiKey: input.apiKey,
        baseUrl: input.baseUrl,
        prompt: input.prompt,
      }),
    })
    const type = response.headers.get('content-type') || ''
    if (!type.includes('json')) {
      return {
        ok: false,
        error:
          'This host has no sensing proxy. On a static host, deploy workers/llm-proxy.js and set VITE_LLM_PROXY_URL. The key stayed in this browser. The example evidence is unchanged.',
      }
    }
    const body = (await response.json()) as { text?: string; error?: string; provider?: string }
    if (!response.ok || !body.text) {
      return { ok: false, error: body.error || 'The sensing check did not return evidence.' }
    }
    return { ok: true, text: body.text, provider: body.provider || input.provider }
  } catch {
    return {
      ok: false,
      error: 'The sensing proxy could not be reached. The key was not stored on a server. The example evidence is unchanged.',
    }
  }
}
