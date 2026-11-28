import { proxyUrl } from './adapters/llm'
import { placementGuide } from './placement'
import { countryName, type DraftApply, type DraftItem } from './projects'
import type { ForesightProject, ProviderId, StageId } from '../types'

export type CompleteReason = 'no-key' | 'bad-key' | 'quota' | 'unreachable' | 'empty' | 'other'

export type CompleteResult = { ok: true; text: string; provider: string } | { ok: false; error: string; reason: CompleteReason }

const DIRECT = new Set<ProviderId>(['gemini', 'openrouter'])

export function providerRoute(provider: ProviderId): 'direct' | 'proxy' {
  return DIRECT.has(provider) ? 'direct' : 'proxy'
}

export function stagePrompt(stage: StageId, project: ForesightProject): string {
  const place = project.country ? countryName(project.country) : 'no single country'
  const lines = [
    'You are a sensing assistant in the Izindlela foresight portal.',
    'Return evidence a person could check. Do not recommend a strategy. This is not a forecast. Do not assign a probability.',
    'If you are unsure of a figure, say so. Do not invent a statistic.',
    'Label the material as AI-drafted evidence.',
    '',
    `Stage: ${stage}`,
    `Question: ${project.question}`,
    `Title: ${project.title}`,
    `Context: ${project.context || 'None given.'}`,
    `Place: ${place}.`,
    placementGuide(project.scope, project.aim),
    `What good looks like, in the client’s words: ${project.goodLooksLike || 'Not written yet.'}`,
    '',
    ASK[stage],
    '',
    'Reply with JSON only, no markdown, in this shape:',
    '{"items":[{"heading":"","detail":"","note":"","kind":"","steep":"social","cla":"litany","polarity":"positive","lag":"medium","source":"","target":"","field":"","layer":"litany"}]}',
    'At most five items. kind must be one of the kinds named above.',
  ]
  return lines.join('\n').slice(0, 6000)
}

const ASK: Record<StageId, string> = {
  locate:
    'Draft a client sentence for what good looks like (kind "good") and a short context a newcomer could read (kind "context"). detail holds the sentence.',
  frame:
    'Draft the frame. kind is boundary-in, boundary-out, actor, or cla. For cla, layer is litany, systemic, worldview, or myth, and detail is the reading. One item per line.',
  scan:
    'Draft up to five candidate signals for this question. kind is signal. heading is a short title, detail is the summary, note is a source a person could open, steep is social|technological|economic|environmental|political, cla is litany|systemic|worldview|myth. Include one sentence of uncertainty in the detail. Do not invent a precise number.',
  map:
    'Draft forces and links. kind node: heading is the force, detail is how it acts, note is an assumption, steep and cla as above. kind edge: source and target are node headings you also drafted or names already in the project, polarity is positive or negative, lag is short, medium, or long, detail says why the link is only a working assumption. Existing nodes: ' +
    '',
  explore:
    'Draft up to three scenario logics. kind is scenario. heading is the pathway name, detail is the logic in a few sentences, note is assumptions separated by newlines. These are plausible stories to stress, not predictions.',
  envision:
    'Draft workshop notes from inside a life, not a podium. kind is workshop. field is mustBeTrue, dayInLife, or underneath. detail is the note. One item for each field.',
  design:
    'Draft up to three options a client could hold. kind is option. heading is the title, detail is the move, note is the first evidence to watch. Do not recommend one.',
  adapt:
    'Draft up to four indicators or signposts. kind is indicator. heading is the name, detail is what would surprise the story, note is where a person would read it. These are things to watch, not forecasts.',
}

export function stagePromptFor(stage: StageId, project: ForesightProject): string {
  const base = stagePrompt(stage, project)
  if (stage !== 'map') return base
  const names = project.nodes.map((node) => node.label).slice(0, 12)
  const known = names.length ? names.join('; ') : 'none yet'
  return base.replace('Existing nodes: ', `Existing nodes: ${known}. `)
}

const KINDS: Record<StageId, DraftApply[]> = {
  locate: ['good', 'context'],
  frame: ['boundary-in', 'boundary-out', 'actor', 'cla'],
  scan: ['signal'],
  map: ['node', 'edge'],
  explore: ['scenario'],
  envision: ['workshop'],
  design: ['option'],
  adapt: ['indicator'],
}

export function parseStageDraft(stage: StageId, text: string): DraftItem[] {
  const parsed = readJson(text)
  const items = Array.isArray(parsed?.items) ? parsed.items : []
  const allowed = new Set(KINDS[stage])
  const drafts: DraftItem[] = []
  for (const item of items) {
    if (!item || typeof item !== 'object') continue
    const row = item as Record<string, unknown>
    const apply = kindToApply(row.kind)
    if (!apply || !allowed.has(apply)) continue
    const heading = textOf(row.heading)
    const detail = textOf(row.detail)
    const note = textOf(row.note)
    if (!heading && !detail && !note) continue
    drafts.push({
      id: `draft-${drafts.length + 1}`,
      heading,
      detail,
      note,
      apply,
      extra: {
        steep: textOf(row.steep),
        cla: textOf(row.cla),
        layer: textOf(row.layer),
        polarity: textOf(row.polarity),
        lag: textOf(row.lag),
        source: textOf(row.source),
        target: textOf(row.target),
        field: textOf(row.field),
        assumptions: textOf(row.note),
      },
    })
    if (drafts.length >= 5) break
  }
  return drafts
}

function kindToApply(value: unknown): DraftApply | null {
  const kind = textOf(value)
  const map: Record<string, DraftApply> = {
    good: 'good',
    context: 'context',
    'boundary-in': 'boundary-in',
    'boundary-out': 'boundary-out',
    actor: 'actor',
    cla: 'cla',
    signal: 'signal',
    node: 'node',
    edge: 'edge',
    scenario: 'scenario',
    workshop: 'workshop',
    option: 'option',
    indicator: 'indicator',
  }
  return map[kind] ?? null
}

function textOf(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function readJson(text: string): { items?: unknown[] } | null {
  const fenced = text.replace(/```(?:json)?/gi, '').trim()
  const start = fenced.indexOf('{')
  const end = fenced.lastIndexOf('}')
  if (start < 0 || end <= start) return null
  try {
    return JSON.parse(fenced.slice(start, end + 1)) as { items?: unknown[] }
  } catch {
    return null
  }
}

export function scrubKey(text: string, apiKey: string): string {
  const raw = String(text || '')
  const cleaned = apiKey ? raw.split(apiKey).join('[key]') : raw
  return cleaned.slice(0, 300)
}

export function classifyProviderFailure(status: number, message: string): CompleteReason {
  const lower = message.toLowerCase()
  if (status === 429 || lower.includes('quota') || lower.includes('resource_exhausted') || lower.includes('rate limit')) return 'quota'
  if (status === 401 || status === 403 || lower.includes('api key') || lower.includes('api_key') || lower.includes('permission')) return 'bad-key'
  return 'other'
}

export function failureCopy(reason: CompleteReason, detail = ''): string {
  if (reason === 'no-key') {
    return 'No key in this browser. On GitHub Pages, Suggest calls Gemini or OpenRouter directly with a key you paste in Settings. Nothing was sent.'
  }
  if (reason === 'bad-key') return 'The provider rejected this key. Check it in Settings. Nothing was saved.'
  if (reason === 'quota') return 'This key has no quota left for that model. Nothing was saved, and the key stayed in this browser.'
  if (reason === 'unreachable') return detail || 'The provider could not be reached from this browser. Nothing was saved.'
  if (reason === 'empty') return 'The provider returned an empty reply. Nothing was saved.'
  return detail || 'The suggestion did not come back in a form the page could use. Nothing was saved.'
}

export async function completeInBrowser(input: {
  provider: ProviderId
  model: string
  apiKey: string
  baseUrl: string
  prompt: string
}): Promise<CompleteResult> {
  const apiKey = input.apiKey.trim()
  if (!apiKey) return { ok: false, error: failureCopy('no-key'), reason: 'no-key' }
  try {
    if (input.provider === 'gemini') return await callGemini(input.model, apiKey, input.prompt)
    if (input.provider === 'openrouter') return await callOpenRouter(input.model, apiKey, input.prompt)
    return await callProxy(input.provider, input.model, apiKey, input.baseUrl, input.prompt)
  } catch {
    return { ok: false, error: failureCopy('unreachable'), reason: 'unreachable' }
  }
}

async function callGemini(model: string, apiKey: string, prompt: string): Promise<CompleteResult> {
  const chosen = model.trim() || 'gemini-2.5-flash'
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(chosen)}:generateContent`,
    {
      method: 'POST',
      signal: AbortSignal.timeout(25000),
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    },
  )
  const json = (await response.json().catch(() => ({}))) as { error?: { message?: string; status?: string }; candidates?: { content?: { parts?: { text?: string }[] } }[] }
  if (!response.ok) {
    const message = scrubKey(json.error?.message || json.error?.status || '', apiKey)
    const reason = classifyProviderFailure(response.status, `${message} ${json.error?.status || ''}`)
    return { ok: false, error: failureCopy(reason, message), reason }
  }
  const text = (json.candidates?.[0]?.content?.parts || []).map((part) => part.text || '').join('\n').trim()
  if (!text) return { ok: false, error: failureCopy('empty'), reason: 'empty' }
  return { ok: true, text, provider: 'gemini' }
}

async function callOpenRouter(model: string, apiKey: string, prompt: string): Promise<CompleteResult> {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    signal: AbortSignal.timeout(25000),
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${apiKey}`,
      'http-referer': 'https://cuspforesight.com',
      'x-title': 'Izindlela',
    },
    body: JSON.stringify({
      model: model.trim() || 'openai/gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 900,
    }),
  })
  const json = (await response.json().catch(() => ({}))) as { error?: { message?: string }; choices?: { message?: { content?: string } }[] }
  if (!response.ok) {
    const message = scrubKey(json.error?.message || '', apiKey)
    const reason = classifyProviderFailure(response.status, message)
    return { ok: false, error: failureCopy(reason, message), reason }
  }
  const text = json.choices?.[0]?.message?.content?.trim() || ''
  if (!text) return { ok: false, error: failureCopy('empty'), reason: 'empty' }
  return { ok: true, text, provider: 'openrouter' }
}

async function callProxy(provider: ProviderId, model: string, apiKey: string, baseUrl: string, prompt: string): Promise<CompleteResult> {
  const response = await fetch(proxyUrl(), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ provider, model, apiKey, baseUrl, prompt }),
  })
  const type = response.headers.get('content-type') || ''
  if (!type.includes('json')) {
    return {
      ok: false,
      reason: 'unreachable',
      error:
        'This static host has no sensing proxy. Gemini and OpenRouter are called directly from the browser. Other providers need Docker or a self-hosted proxy. The key stayed in this browser.',
    }
  }
  const body = (await response.json()) as { text?: string; error?: string }
  if (!response.ok || !body.text) {
    const message = scrubKey(body.error || '', apiKey)
    const reason = classifyProviderFailure(response.status, message)
    return { ok: false, error: failureCopy(reason, message), reason }
  }
  return { ok: true, text: body.text, provider }
}
