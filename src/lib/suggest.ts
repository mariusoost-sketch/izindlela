import { proxyUrl } from './adapters/llm'
import { BROWSER_GEMINI_ATTEMPTS, BROWSER_GEMINI_RETRY_MS, BROWSER_GEMINI_TIMEOUT_MS, browserGeminiChain, completeGemini } from './gemini-models'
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
    'Do not write the words “AI-drafted evidence”. The page adds that label. Put a real heading in heading.',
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
    'Draft a client sentence for what good looks like and a short context a newcomer could read. detail holds the sentence. kind must be exactly "good" or "context".',
  frame:
    'Draft the frame, one item per line. For a CLA reading, layer is litany, systemic, worldview, or myth, and detail is the reading. kind must be exactly "boundary-in", "boundary-out", "actor", or "cla".',
  scan:
    'Draft up to five candidate signals. heading is a short title, detail is the summary, note is a source a person could open, steep is social|technological|economic|environmental|political, cla is litany|systemic|worldview|myth. Include one sentence of uncertainty in the detail. Do not invent a precise number. kind must be exactly "signal".',
  map:
    'Draft forces and links. For a force, heading is the name, detail is how it acts, note is an assumption. For a link, source and target are node headings, polarity is positive or negative, lag is short, medium, or long, and detail says why the link is only a working assumption. Existing nodes: ' +
    '' +
    ' kind must be exactly "node" or "edge".',
  explore:
    'Draft up to three scenario logics. heading is the pathway name, detail is the logic in a few sentences, note is assumptions separated by newlines. These are plausible stories to stress, not predictions. kind must be exactly "scenario".',
  envision:
    'Draft workshop notes from inside a life, not a podium. One item for each field. detail is the note. kind must be exactly "workshop". field must be exactly "mustBeTrue", "dayInLife", or "underneath".',
  design:
    'Draft up to three options a client could hold. heading is the title, detail is the move, note is the first evidence to watch. Do not recommend one. kind must be exactly "option".',
  adapt:
    'Draft up to four indicators or signposts. heading is the name, detail is what would surprise the story, note is where a person would read it. These are things to watch, not forecasts. kind must be exactly "indicator".',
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

const SYNONYM: Record<string, DraftApply> = {
  good: 'good',
  'good-looks-like': 'good',
  'what-good-looks-like': 'good',
  context: 'context',
  'boundary-in': 'boundary-in',
  'in-scope': 'boundary-in',
  inside: 'boundary-in',
  in: 'boundary-in',
  'boundary-out': 'boundary-out',
  'out-of-scope': 'boundary-out',
  outside: 'boundary-out',
  out: 'boundary-out',
  actor: 'actor',
  person: 'actor',
  cla: 'cla',
  layer: 'cla',
  signal: 'signal',
  node: 'node',
  force: 'node',
  edge: 'edge',
  link: 'edge',
  scenario: 'scenario',
  workshop: 'workshop',
  option: 'option',
  indicator: 'indicator',
}

const LIST_KEYS = ['items', 'options', 'scenarios', 'indicators', 'signals', 'nodes', 'edges', 'data', 'notes', 'workshops', 'drafts', 'results']

const FIELD_HEADING: Record<string, string> = {
  mustBeTrue: 'Must be true',
  dayInLife: 'A day in the life',
  underneath: 'Underneath',
}

export function parseStageDraft(stage: StageId, text: string): DraftItem[] {
  const items = itemList(readJson(text))
  const drafts: DraftItem[] = []
  for (const item of items) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue
    const row = item as Record<string, unknown>
    const resolved = resolveItem(stage, row)
    const detail = stripDraftLabel(textOf(row.detail) || textOf(row.summary) || textOf(row.text))
    let heading = stripDraftLabel(textOf(row.heading) || textOf(row.title))
    if (!heading) heading = resolved.apply === 'workshop' && FIELD_HEADING[resolved.field] ? FIELD_HEADING[resolved.field] : shortHeading(detail)
    const note = stripDraftLabel(textOf(row.note) || (resolved.apply === 'signal' ? textOf(row.source) : ''))
    if (!heading && !detail && !note) continue
    drafts.push({
      id: `draft-${drafts.length + 1}`,
      heading,
      detail,
      note,
      apply: resolved.apply,
      extra: {
        steep: textOf(row.steep),
        cla: textOf(row.cla),
        layer: textOf(row.layer),
        polarity: textOf(row.polarity),
        lag: textOf(row.lag),
        source: textOf(row.source),
        target: textOf(row.target),
        field: resolved.field,
        assumptions: textOf(row.note),
      },
    })
    if (drafts.length >= 5) break
  }
  return drafts
}

function resolveItem(stage: StageId, row: Record<string, unknown>): { apply: DraftApply; field: string } {
  const allowed = KINDS[stage]
  const kindToken = normalizeToken(row.kind)
  const fieldFromField = workshopField(normalizeToken(row.field))
  const fieldFromKind = workshopField(kindToken)
  const field = fieldFromField || fieldFromKind
  if (allowed.length === 1) return { apply: allowed[0], field }
  const mapped = SYNONYM[kindToken]
  if (mapped && allowed.includes(mapped)) return { apply: mapped, field }
  return { apply: allowed[0], field }
}

function workshopField(token: string): string {
  const compact = token.replace(/-/g, '')
  if (compact === 'mustbetrue') return 'mustBeTrue'
  if (compact === 'dayinlife') return 'dayInLife'
  if (compact === 'underneath') return 'underneath'
  return ''
}

function normalizeToken(value: unknown): string {
  return textOf(value)
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
}

export function geminiResponseSchema(stage: StageId): Record<string, unknown> {
  const properties: Record<string, unknown> = {
    heading: { type: 'STRING' },
    detail: { type: 'STRING' },
    note: { type: 'STRING' },
    kind: { type: 'STRING', enum: KINDS[stage] },
  }
  if (stage === 'envision') properties.field = { type: 'STRING', enum: ['mustBeTrue', 'dayInLife', 'underneath'] }
  if (stage === 'scan' || stage === 'frame' || stage === 'map') {
    properties.steep = { type: 'STRING' }
    properties.cla = { type: 'STRING' }
    properties.layer = { type: 'STRING' }
  }
  if (stage === 'map') {
    properties.source = { type: 'STRING' }
    properties.target = { type: 'STRING' }
    properties.polarity = { type: 'STRING', enum: ['positive', 'negative'] }
    properties.lag = { type: 'STRING', enum: ['short', 'medium', 'long'] }
  }
  return {
    type: 'OBJECT',
    properties: {
      items: {
        type: 'ARRAY',
        items: { type: 'OBJECT', properties, required: ['kind', 'detail'] },
      },
    },
    required: ['items'],
  }
}

const PROSE_KEYS = ['heading', 'title', 'detail', 'summary', 'text', 'note']

export function readableFallback(text: string): { json: boolean; prose: string } {
  const stripped = text.replace(/```(?:json)?/gi, '').trim()
  const parsed = readJson(stripped)
  if (!parsed) return { json: false, prose: stripped }
  return { json: true, prose: collectProse(parsed).trim() }
}

function collectProse(value: unknown, depth = 0): string {
  if (depth > 6 || !value || typeof value !== 'object') return ''
  if (Array.isArray(value)) return value.map((item) => collectProse(item, depth + 1)).filter(Boolean).join('\n\n')
  const record = value as Record<string, unknown>
  const lines = PROSE_KEYS.flatMap((key) => (typeof record[key] === 'string' && record[key].trim() ? [record[key].trim()] : []))
  const nested = Object.entries(record)
    .filter(([key]) => !PROSE_KEYS.includes(key))
    .map(([, item]) => collectProse(item, depth + 1))
    .filter(Boolean)
  return [...lines, ...nested].join('\n\n')
}

function textOf(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function stripDraftLabel(value: string): string {
  return value.replace(/^ai-drafted evidence\s*:?\s*/i, '').trim()
}

function shortHeading(detail: string): string {
  const sentence = detail.split(/(?<=[.!?])\s/)[0]?.replace(/[.!?]+$/, '').trim() || ''
  if (!sentence) return ''
  return sentence.length <= 72 ? sentence : `${sentence.slice(0, 69).trim()}…`
}

function itemList(value: unknown): unknown[] {
  if (Array.isArray(value)) return value
  if (!value || typeof value !== 'object') return []
  const record = value as Record<string, unknown>
  for (const key of LIST_KEYS) {
    if (Array.isArray(record[key])) return record[key] as unknown[]
  }
  for (const item of Object.values(record)) {
    if (Array.isArray(item)) return item
  }
  return []
}

function readJson(text: string): unknown {
  const stripped = text.replace(/```(?:json)?/gi, '').trim()
  try {
    return JSON.parse(stripped) as unknown
  } catch {
    const objectAt = stripped.indexOf('{')
    const arrayAt = stripped.indexOf('[')
    const arrayFirst = arrayAt >= 0 && (objectAt < 0 || arrayAt < objectAt)
    const start = arrayFirst ? arrayAt : objectAt
    if (start < 0) return null
    const end = stripped.lastIndexOf(arrayFirst ? ']' : '}')
    if (end <= start) return null
    try {
      return JSON.parse(stripped.slice(start, end + 1)) as unknown
    } catch {
      return null
    }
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
  stage?: StageId
  onAttempt?: (info: { model: string; attempt: number }) => void
}): Promise<CompleteResult> {
  const apiKey = input.apiKey.trim()
  if (!apiKey) return { ok: false, error: failureCopy('no-key'), reason: 'no-key' }
  try {
    if (input.provider === 'gemini') return await callGemini(input.model, apiKey, input.prompt, input.onAttempt, input.stage)
    if (input.provider === 'openrouter') return await callOpenRouter(input.model, apiKey, input.prompt)
    return await callProxy(input.provider, input.model, apiKey, input.baseUrl, input.prompt)
  } catch {
    return { ok: false, error: failureCopy('unreachable'), reason: 'unreachable' }
  }
}

async function callGemini(
  model: string,
  apiKey: string,
  prompt: string,
  onAttempt?: (info: { model: string; attempt: number }) => void,
  stage?: StageId,
): Promise<CompleteResult> {
  const result = await completeGemini({
    apiKey,
    models: browserGeminiChain(model),
    prompt,
    attempts: BROWSER_GEMINI_ATTEMPTS,
    timeoutMs: BROWSER_GEMINI_TIMEOUT_MS,
    retryMs: BROWSER_GEMINI_RETRY_MS,
    json: true,
    schema: stage ? geminiResponseSchema(stage) : undefined,
    onAttempt,
  })
  if (!result.ok) {
    const reason = result.status === 401 || result.status === 403 ? 'bad-key' : 'other'
    return { ok: false, error: failureCopy(reason, scrubKey(result.detail, apiKey)), reason }
  }
  return { ok: true, text: result.text, provider: `gemini · ${result.model}` }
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
