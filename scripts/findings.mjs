import { stripSecrets } from '../server/secrets.mjs'

export function buildFindings({ retrievedAt, llm, text, counts }) {
  return stripSecrets({
    retrievedAt,
    label: 'Evidence',
    llm: {
      status: llm.status,
      provider: llm.provider ?? null,
      model: llm.model ?? null,
      detail: llm.detail ?? '',
    },
    text,
    counts,
  })
}
