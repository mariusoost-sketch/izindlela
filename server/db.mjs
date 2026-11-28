import pg from 'pg'
import { stripSecrets } from './secrets.mjs'

const { Pool } = pg
const PROJECT_ID = 'sa-2040'
let pool

export function storageMode() {
  return process.env.DATABASE_URL ? 'postgres' : 'off'
}

function getPool() {
  if (!process.env.DATABASE_URL) return null
  if (!pool) pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4 })
  return pool
}

function validOwner(ownerId) {
  return /^[A-Za-z0-9._:-]{1,80}$/.test(ownerId || '')
}

function dbError(error) {
  console.error('workspace', error?.code || 'error')
  return {
    status: 500,
    body: { error: 'The database could not complete that. Apply db/migrations/001_core.sql and try again.' },
  }
}

export async function upsertWorkspace(ownerId, document) {
  const db = getPool()
  if (!db) return { status: 501, body: { error: 'DATABASE_URL is not set. Work stays in the browser.' } }
  if (!validOwner(ownerId)) return { status: 400, body: { error: 'The owner id is not valid.' } }
  if (!document || typeof document !== 'object') return { status: 400, body: { error: 'The document was empty.' } }
  const clean = stripSecrets(document)
  const text = JSON.stringify(clean)
  if (text.length > 1_000_000) return { status: 413, body: { error: 'That document is too large.' } }
  try {
    await db.query(
      `insert into workspace (project_id, owner_id, document)
       values ($1, $2, $3::jsonb)
       on conflict (project_id, owner_id)
       do update set document = excluded.document, updated_at = now()`,
      [PROJECT_ID, ownerId, text],
    )
    for (const claim of clean.addedClaims || []) {
      await db.query(
        `insert into public_claim (
           id, project_id, statement, called_on, horizon, confidence, structure, outcome, outcome_note, author_label, example, owner_id
         ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,false,$11)
         on conflict (id) do update set
           statement = excluded.statement,
           horizon = excluded.horizon,
           confidence = excluded.confidence,
           structure = excluded.structure,
           outcome = excluded.outcome,
           outcome_note = excluded.outcome_note,
           author_label = excluded.author_label`,
        [
          claim.id,
          PROJECT_ID,
          claim.statement,
          claim.calledOn,
          claim.horizon,
          claim.confidence,
          claim.structure,
          claim.outcome,
          claim.outcomeNote || '',
          claim.authorLabel || ownerId,
          ownerId,
        ],
      )
    }
    return { status: 200, body: { ok: true } }
  } catch (error) {
    return dbError(error)
  }
}

export async function readWorkspace(ownerId) {
  const db = getPool()
  if (!db) return { status: 501, body: { error: 'DATABASE_URL is not set. This browser is the record.' } }
  if (!validOwner(ownerId)) return { status: 400, body: { error: 'The owner id is not valid.' } }
  try {
    const result = await db.query('select document from workspace where project_id = $1 and owner_id = $2', [PROJECT_ID, ownerId])
    if (!result.rows[0]) return { status: 404, body: { error: 'No saved copy for this browser yet.' } }
    return { status: 200, body: { document: result.rows[0].document } }
  } catch (error) {
    return dbError(error)
  }
}
