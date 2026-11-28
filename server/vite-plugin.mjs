import { handleApi } from './api.mjs'
import { readJson } from './body.mjs'

export default function izindlelaApi() {
  return {
    name: 'izindlela-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url || '/', 'http://localhost')
        if (!url.pathname.startsWith('/api/')) return next()
        try {
          const body = await readJson(req)
          const result = await handleApi(req.method || 'GET', url.pathname, { body, query: url.searchParams })
          if (!result) return next()
          res.statusCode = result.status
          res.setHeader('content-type', 'application/json; charset=utf-8')
          res.end(JSON.stringify(result.body))
        } catch (error) {
          res.statusCode = error?.statusCode || 400
          res.setHeader('content-type', 'application/json; charset=utf-8')
          res.end(JSON.stringify({ error: error instanceof Error ? error.message : 'Bad request.' }))
        }
      })
    },
  }
}
