import assert from 'node:assert/strict'
import test from 'node:test'
import { completeRequest } from './complete.mjs'
import { stripSecrets } from './secrets.mjs'

test('a sensing call without a key is refused', async () => {
  const result = await completeRequest({ provider: 'openai', apiKey: '', model: 'gpt-4o-mini', prompt: 'Evidence only.' })
  assert.equal(result.status, 400)
  assert.match(result.body.error, /key/i)
})

test('the metadata address is blocked before any network call', async () => {
  const result = await completeRequest({
    provider: 'compatible',
    apiKey: 'test-key',
    model: 'local',
    prompt: 'Evidence only.',
    baseUrl: 'https://169.254.169.254/latest',
  })
  assert.equal(result.status, 400)
  assert.match(result.body.error, /not allowed/i)
})

test('an http base URL is refused', async () => {
  const result = await completeRequest({
    provider: 'compatible',
    apiKey: 'test-key',
    model: 'local',
    prompt: 'Evidence only.',
    baseUrl: 'http://llm.internal/v1',
  })
  assert.equal(result.status, 400)
})

test('secrets are stripped from a saved document', () => {
  const clean = stripSecrets({
    version: 1,
    llm: { provider: 'openai', key: 'sk-test-secret' },
    note: 'keep',
    nested: { apiKey: 'sk-test-secret', text: 'evidence' },
  })
  assert.equal(JSON.stringify(clean).includes('sk-test-secret'), false)
  assert.equal(clean.note, 'keep')
  assert.equal(clean.nested.text, 'evidence')
})
