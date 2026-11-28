import { completeRequest } from './complete.mjs'
import { readWorkspace, storageMode, upsertWorkspace } from './db.mjs'

export async function handleApi(method, pathname, { body, query }) {
  if (pathname === '/api/health' && method === 'GET') {
    return { status: 200, body: { ok: true, service: 'izindlela', storage: storageMode() } }
  }
  if (pathname === '/api/complete' && method === 'POST') return completeRequest(body)
  if (pathname === '/api/workspace' && method === 'PUT') return upsertWorkspace(body?.ownerId, body?.document)
  if (pathname === '/api/workspace' && method === 'GET') return readWorkspace(query.get('ownerId') || '')
  return null
}
