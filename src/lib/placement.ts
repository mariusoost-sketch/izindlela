import type { AimId, ForesightProject, LlmSettings, PlacementSource, ScopeId } from '../types'

const AIMS: AimId[] = ['orient', 'anticipate', 'choose', 'transform']
const SCOPES: ScopeId[] = ['organisation', 'sector', 'national', 'regional']

export type Placement = { scope: ScopeId; aim: AimId }

export function placementText(project: Pick<ForesightProject, 'question' | 'title' | 'context'>): string {
  return [project.question, project.title, project.context].filter((part) => part.trim()).join('\n')
}

export function inferPlacement(text: string): Placement {
  const hay = text.toLowerCase()
  return { scope: inferScope(hay), aim: inferAim(hay) }
}

function has(hay: string, pattern: RegExp): boolean {
  return pattern.test(hay)
}

function inferScope(hay: string): ScopeId {
  if (has(hay, /south[- ]east asia|southeast asia|west africa|southern africa|latin america|middle east|cross[- ]border|several countries|multiple countries|\bregion\b|\bregional\b|\bcontinent\b|\basean\b|\bsadc\b|\beu\b|european union/)) {
    return 'regional'
  }
  if (has(hay, /our (organisation|organization|firm|company|team|ngo)|this (organisation|organization|firm|company)|the company\b|the firm\b/)) {
    return 'organisation'
  }
  if (has(hay, /\bsector\b|\bindustr(y|ies)\b/)) return 'sector'
  if (has(hay, /\bcountry\b|\bnation\b|\bnational\b|\brepublic\b|\bgovernment\b|\bministry\b|\bsouth africa\b/)) return 'national'
  if (has(hay, /\basia\b|\bafrica\b|\beurope\b|\bpacific\b/)) return 'regional'
  return 'national'
}

function inferAim(hay: string): AimId {
  if (has(hay, /what would have to be true|preferred future|\btransform/)) return 'transform'
  if (has(hay, /\bshould we\b|\bdecide\b|\bdecision\b|\bchoose\b|which option|trade-off|tradeoff/)) return 'choose'
  if (has(hay, /what is happening|understand the present|make sense of|how does .+ now|\borient\b/)) return 'orient'
  if (has(hay, /\bcould\b|\bmight\b|\bplausible\b|future of|\bby 20(2|3|4|5)\d|\bwhat if\b|\banticipat/)) return 'anticipate'
  return 'anticipate'
}

const SCOPE_WORD: Record<ScopeId, string> = {
  organisation: 'organisational',
  sector: 'sectoral',
  national: 'national',
  regional: 'regional',
}

const AIM_WORD: Record<AimId, string> = {
  orient: 'orienting',
  anticipate: 'anticipatory',
  choose: 'decision-focused',
  transform: 'transformational',
}

export function placementLine(scope: ScopeId, aim: AimId): string {
  return `The portal reads this as a ${SCOPE_WORD[scope]}, ${AIM_WORD[aim]} question.`
}

export function placementGuide(scope: ScopeId, aim: AimId): string {
  const aimHint: Record<AimId, string> = {
    orient: 'understand the present system before imagining a future',
    anticipate: 'prepare for plausible change, without treating a story as a forecast',
    choose: 'inform a decision that has to be taken',
    transform: 'serve a preferred future the client has named',
  }
  return `Placement for this project, kept inside the analysis and not offered as a menu: the system is ${SCOPE_WORD[scope]}, and the aim is to ${aimHint[aim]}. Let that guide what you draft.`
}

export function parsePlacementReply(text: string): Placement | null {
  const fenced = text.replace(/```(?:json)?/gi, '')
  const start = fenced.indexOf('{')
  const end = fenced.lastIndexOf('}')
  if (start < 0 || end <= start) return null
  try {
    const parsed = JSON.parse(fenced.slice(start, end + 1)) as { scope?: unknown; aim?: unknown }
    if (!SCOPES.includes(parsed.scope as ScopeId) || !AIMS.includes(parsed.aim as AimId)) return null
    return { scope: parsed.scope as ScopeId, aim: parsed.aim as AimId }
  } catch {
    return null
  }
}

export function isPlacementSource(value: unknown): value is PlacementSource {
  return value === 'stated' || value === 'heuristic' || value === 'model'
}

export async function inferPlacementWithModel(text: string, llm: LlmSettings): Promise<Placement | null> {
  if (!llm.key.trim()) return null
  const { completeInBrowser } = await import('./suggest')
  const prompt = [
    'Classify one foresight question.',
    'Reply with JSON only, no markdown: {"scope":"organisation|sector|national|regional","aim":"orient|anticipate|choose|transform"}',
    'scope is how wide the system is. aim is what the work is for: orient means understand the present, anticipate means prepare for plausible change, choose means inform a decision, transform means shift toward a preferred future.',
    'Do not give advice.',
    '',
    text.slice(0, 2000),
  ].join('\n')
  const result = await completeInBrowser({
    provider: llm.provider,
    model: llm.model,
    apiKey: llm.key,
    baseUrl: llm.baseUrl,
    prompt,
  })
  if (!result.ok) return null
  return parsePlacementReply(result.text)
}
