import { PROJECT } from '../../data/project'
import type { PublicDocument } from '../../types'
import { getSupabase, supabaseConfigured } from './supabase'

export type StorageKind = 'off' | 'postgres' | 'supabase' | 'static'

export type Health = { storage: StorageKind; service: string }

export async function readHealth(): Promise<Health> {
  if (supabaseConfigured()) return { storage: 'supabase', service: 'supabase' }
  try {
    const response = await fetch('/api/health')
    const text = await response.text()
    const json = JSON.parse(text) as { service?: string; storage?: StorageKind }
    if (json.service === 'izindlela') {
      return { storage: json.storage === 'postgres' ? 'postgres' : 'off', service: 'izindlela' }
    }
  } catch {
    /* A static host returns HTML, or nothing. */
  }
  return { storage: 'static', service: 'static' }
}

export async function pushDocument(
  kind: StorageKind,
  ownerId: string,
  document: PublicDocument,
): Promise<{ ok: true } | { ok: false; reason: string }> {
  if (kind === 'postgres') return pushPostgres(ownerId, document)
  if (kind === 'supabase') return pushSupabase(ownerId, document)
  return { ok: false, reason: 'Demo mode keeps this work in the browser. No database is configured.' }
}

export async function pullDocument(
  kind: StorageKind,
  ownerId: string,
): Promise<{ ok: true; document: PublicDocument } | { ok: false; reason: string }> {
  if (kind === 'postgres') return pullPostgres(ownerId)
  if (kind === 'supabase') return pullSupabase(ownerId)
  return { ok: false, reason: 'There is no remote copy to load. This browser is the record.' }
}

async function pushPostgres(ownerId: string, document: PublicDocument) {
  try {
    const response = await fetch('/api/workspace', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ownerId, document }),
    })
    const body = (await response.json()) as { error?: string }
    if (!response.ok) return { ok: false as const, reason: body.error || 'The host database refused the save.' }
    return { ok: true as const }
  } catch {
    return { ok: false as const, reason: 'The host database could not be reached.' }
  }
}

async function pullPostgres(ownerId: string) {
  try {
    const response = await fetch(`/api/workspace?ownerId=${encodeURIComponent(ownerId)}`)
    const body = (await response.json()) as { error?: string; document?: PublicDocument }
    if (!response.ok || !body.document) return { ok: false as const, reason: body.error || 'No saved copy was found.' }
    return { ok: true as const, document: body.document }
  } catch {
    return { ok: false as const, reason: 'The host database could not be reached.' }
  }
}

async function pushSupabase(ownerId: string, document: PublicDocument) {
  const client = getSupabase()
  if (!client) return { ok: false as const, reason: 'Supabase is not configured in this build.' }
  const { error } = await client.from('workspace').upsert({
    project_id: PROJECT.id,
    owner_id: ownerId,
    document,
    updated_at: new Date().toISOString(),
  })
  if (error) return { ok: false as const, reason: error.message }
  if (document.addedClaims.length) {
    const rows = document.addedClaims.map((claim) => ({
      id: claim.id,
      project_id: PROJECT.id,
      statement: claim.statement,
      called_on: claim.calledOn,
      horizon: claim.horizon,
      confidence: claim.confidence,
      structure: claim.structure,
      outcome: claim.outcome,
      outcome_note: claim.outcomeNote,
      author_label: claim.authorLabel,
      example: false,
      owner_id: ownerId,
    }))
    const claimWrite = await client.from('public_claim').upsert(rows)
    if (claimWrite.error) return { ok: false as const, reason: claimWrite.error.message }
  }
  return { ok: true as const }
}

async function pullSupabase(ownerId: string) {
  const client = getSupabase()
  if (!client) return { ok: false as const, reason: 'Supabase is not configured in this build.' }
  const { data, error } = await client
    .from('workspace')
    .select('document')
    .eq('project_id', PROJECT.id)
    .eq('owner_id', ownerId)
    .maybeSingle()
  if (error) return { ok: false as const, reason: error.message }
  if (!data?.document) return { ok: false as const, reason: 'No saved copy was found for this account.' }
  return { ok: true as const, document: data.document as PublicDocument }
}
