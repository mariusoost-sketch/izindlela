const SECRET_KEYS = new Set(['key', 'apiKey', 'api_key', 'token', 'password', 'secret'])

export function stripSecrets<T>(value: T): T {
  return walk(value) as T
}

function walk(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => walk(item))
  if (!value || typeof value !== 'object') return value
  const out: Record<string, unknown> = {}
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (SECRET_KEYS.has(key)) continue
    out[key] = walk(item)
  }
  return out
}
