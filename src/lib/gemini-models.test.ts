import { describe, expect, it } from 'vitest'
import { backoffMs, completeGemini, geminiChain, geminiFailureKind } from './gemini-models'

describe('gemini model chain', () => {
  it('starts with the alias and then the named flash models', () => {
    expect(geminiChain()).toEqual(['gemini-flash-latest', 'gemini-3.8-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'])
    expect(geminiChain('gemini-2.5-flash')[0]).toBe('gemini-2.5-flash')
    expect(geminiChain('gemini-flash-latest').filter((name) => name === 'gemini-flash-latest')).toHaveLength(1)
  })

  it('does not retry a retired model, and does retry a busy one', () => {
    expect(geminiFailureKind(404, 'models/gemini-2.5-flash is no longer available to new users')).toBe('unavailable')
    expect(geminiFailureKind(503, 'high demand')).toBe('busy')
    expect(geminiFailureKind(429, '')).toBe('busy')
    expect(backoffMs(1)).toBe(1000)
    expect(backoffMs(2)).toBe(2000)
  })

  it('moves from a 404 to the next model without sleeping', async () => {
    const calls: string[] = []
    const sleeps: number[] = []
    const result = await completeGemini({
      apiKey: 'secret-key',
      models: geminiChain('gemini-2.5-flash'),
      prompt: 'Name evidence.',
      fetchImpl: async (url) => {
        calls.push(url)
        if (url.includes('gemini-2.5-flash')) {
          return { ok: false, status: 404, json: async () => ({ error: { message: 'models/gemini-2.5-flash is no longer available to new users' } }) }
        }
        return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: 'Evidence.' }] } }] }) }
      },
      sleep: async (ms) => {
        sleeps.push(ms)
      },
    })
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.model).toBe('gemini-flash-latest')
    expect(sleeps).toEqual([])
    expect(calls).toHaveLength(2)
    expect(JSON.stringify(result).includes('secret-key')).toBe(false)
  })

  it('retries a 503 and then uses the next model', async () => {
    const calls: string[] = []
    const sleeps: number[] = []
    const result = await completeGemini({
      apiKey: 'secret-key',
      models: ['gemini-flash-latest', 'gemini-3.8-flash'],
      prompt: 'Name evidence.',
      fetchImpl: async (url) => {
        calls.push(url)
        if (url.includes('gemini-flash-latest')) return { ok: false, status: 503, json: async () => ({ error: { message: 'high demand' } }) }
        return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: 'Evidence from the next model.' }] } }] }) }
      },
      sleep: async (ms) => {
        sleeps.push(ms)
      },
    })
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.model).toBe('gemini-3.8-flash')
    expect(sleeps).toEqual([1000, 2000])
    expect(calls.filter((url) => url.includes('gemini-flash-latest'))).toHaveLength(3)
  })
})
