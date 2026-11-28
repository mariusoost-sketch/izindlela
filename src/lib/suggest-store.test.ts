import { describe, expect, it } from 'vitest'
import { beginSuggest, clearSuggest, finishSuggest, isSuggesting, readSuggest, updateSuggestItems } from './suggest-store'

describe('suggest store', () => {
  it('keeps a finished draft after the caller would have unmounted', async () => {
    const projectId = 'store-a'
    let release: () => void = () => {}
    beginSuggest(projectId, 'scan', async (report) => {
      report('Asking gemini-3.1-flash-lite… (attempt 1)')
      await new Promise<void>((resolve) => {
        release = resolve
      })
      finishSuggest(projectId, 'scan', {
        phase: 'ready',
        statusText: '',
        model: 'gemini-3.1-flash-lite',
        items: [{ id: 'draft-1', heading: 'A signal', detail: 'Evidence.', note: 'A source', apply: 'signal', extra: {} }],
        raw: '',
        error: '',
        provider: 'gemini · gemini-3.1-flash-lite',
      })
    })
    expect(isSuggesting(projectId, 'scan')).toBe(true)
    expect(readSuggest(projectId, 'scan')?.statusText).toContain('gemini-3.1-flash-lite')
    release()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(isSuggesting(projectId, 'scan')).toBe(false)
    expect(readSuggest(projectId, 'scan')?.phase).toBe('ready')
    expect(readSuggest(projectId, 'scan')?.items).toHaveLength(1)
    clearSuggest(projectId, 'scan')
  })

  it('runs two stages at once', async () => {
    const projectId = 'store-b'
    let releaseScan: () => void = () => {}
    let releaseFrame: () => void = () => {}
    beginSuggest(projectId, 'scan', () => new Promise<void>((resolve) => {
      releaseScan = resolve
    }))
    beginSuggest(projectId, 'frame', () => new Promise<void>((resolve) => {
      releaseFrame = resolve
    }))
    expect(isSuggesting(projectId, 'scan')).toBe(true)
    expect(isSuggesting(projectId, 'frame')).toBe(true)
    releaseFrame()
    await new Promise((resolve) => setTimeout(resolve, 0))
    expect(isSuggesting(projectId, 'frame')).toBe(false)
    expect(isSuggesting(projectId, 'scan')).toBe(true)
    releaseScan()
    await new Promise((resolve) => setTimeout(resolve, 0))
    clearSuggest(projectId, 'scan')
    clearSuggest(projectId, 'frame')
  })

  it('keeps an edited draft in the store', () => {
    const projectId = 'store-c'
    finishSuggest(projectId, 'locate', {
      phase: 'ready',
      statusText: '',
      model: 'gemini-3.1-flash-lite',
      items: [{ id: 'draft-1', heading: 'Before', detail: 'Text', note: '', apply: 'good', extra: {} }],
      raw: '',
      error: '',
      provider: '',
    })
    const current = readSuggest(projectId, 'locate')
    updateSuggestItems(projectId, 'locate', current ? [{ ...current.items[0], heading: 'After' }] : [])
    expect(readSuggest(projectId, 'locate')?.items[0].heading).toBe('After')
    clearSuggest(projectId, 'locate')
  })
})
