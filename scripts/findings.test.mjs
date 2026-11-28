import assert from 'node:assert/strict'
import test from 'node:test'
import { buildFindings } from './findings.mjs'

test('a findings record never keeps a key', () => {
  const record = buildFindings({
    retrievedAt: '2026-11-28T00:00:00.000Z',
    llm: { status: 'ok', provider: 'gemini', model: 'gemini-2.5-flash', detail: '', apiKey: 'sk-test-secret' },
    text: 'Evidence about unemployment.',
    counts: { worldBank: 1 },
  })
  assert.equal(JSON.stringify(record).includes('sk-test-secret'), false)
  assert.equal(record.label, 'Evidence')
  assert.equal(record.text, 'Evidence about unemployment.')
})
