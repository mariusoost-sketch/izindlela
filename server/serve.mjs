import { createReadStream, existsSync, statSync } from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { handleApi } from './api.mjs'
import { readJson } from './body.mjs'

const root = path.resolve('dist')
const port = Number(process.env.PORT || 4179)
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon',
  '.map': 'application/json',
}

function send(res, status, body, contentType) {
  res.writeHead(status, {
    'content-type': contentType,
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  res.end(body)
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', 'http://localhost')
  if (url.pathname.startsWith('/api/')) {
    try {
      const body = await readJson(req)
      const result = await handleApi(req.method || 'GET', url.pathname, { body, query: url.searchParams })
      if (!result) return send(res, 404, JSON.stringify({ error: 'Not found.' }), 'application/json; charset=utf-8')
      return send(res, result.status, JSON.stringify(result.body), 'application/json; charset=utf-8')
    } catch (error) {
      const status = error?.statusCode || 400
      return send(res, status, JSON.stringify({ error: error instanceof Error ? error.message : 'Bad request.' }), 'application/json; charset=utf-8')
    }
  }

  const pathname = decodeURIComponent(url.pathname)
  const rel = pathname.replace(/^\/+/, '')
  const file = path.resolve(root, rel)
  const inside = file === root || file.startsWith(root + path.sep)
  const asset = path.extname(pathname) !== ''
  let target = inside && existsSync(file) && statSync(file).isFile() ? file : ''
  if (!target && inside && !asset) target = path.join(root, 'index.html')
  if (!target || !existsSync(target)) return send(res, 404, 'Not found', 'text/plain; charset=utf-8')
  res.writeHead(200, { 'content-type': types[path.extname(target)] || 'application/octet-stream', 'x-content-type-options': 'nosniff' })
  createReadStream(target).pipe(res)
})

server.listen(port, '0.0.0.0', () => {
  console.log(`Izindlela listening on ${port}`)
})
