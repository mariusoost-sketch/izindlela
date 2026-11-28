const SECRET_KEYS = new Set(['key', 'apiKey', 'api_key', 'token', 'password', 'secret'])

export function stripSecrets(value) {
  if (Array.isArray(value)) return value.map((item) => stripSecrets(item))
  if (!value || typeof value !== 'object') return value
  const out = {}
  for (const [key, item] of Object.entries(value)) {
    if (SECRET_KEYS.has(key)) continue
    out[key] = stripSecrets(item)
  }
  return out
}
