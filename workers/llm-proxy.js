import { completeRequest } from '../server/complete.mjs'

export default {
  async fetch(request, env) {
    const allowed = env?.ALLOWED_ORIGIN || ''
    const origin = request.headers.get('origin') || ''
    const corsOrigin = allowed || origin || '*'
    const headers = {
      'access-control-allow-origin': corsOrigin,
      'access-control-allow-headers': 'content-type',
      'access-control-allow-methods': 'POST, OPTIONS',
      vary: 'origin',
    }
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
    const url = new URL(request.url)
    if (url.pathname !== '/api/complete') return new Response('Not found', { status: 404, headers })
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers })
    let body = {}
    try {
      body = await request.json()
    } catch {
      body = {}
    }
    const result = await completeRequest(body)
    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
    })
  },
}
