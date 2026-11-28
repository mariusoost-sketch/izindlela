import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { parseImport } from '../lib/export'
import type { WorkState } from '../types'
import { AppContext, type AppContextValue } from './app-context'
import { DEFAULT_MODELS, STORAGE_KEY, initialState, loadState, seedInteractions } from './initial'

function interaction(state: WorkState, id: string) {
  return state.signals[id] ?? { starred: false, dismissed: false, comments: [] }
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorkState>(() => loadState())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const api = useMemo<AppContextValue>(
    () => ({
      state,
      enter: (name) =>
        setState((current) => ({
          ...current,
          session: { mode: 'demo', name: name.trim() || 'Pilot colleague', userId: 'demo' },
        })),
      leave: () => setState((current) => ({ ...current, session: null })),
      adoptSession: (session) => setState((current) => ({ ...current, session })),
      setStealth: (stealth) => setState((current) => ({ ...current, stealth })),
      setRegion: (region) => setState((current) => ({ ...current, region })),
      setProvider: (provider) =>
        setState((current) => ({
          ...current,
          llm: {
            ...current.llm,
            provider,
            model: current.llm.model === DEFAULT_MODELS[current.llm.provider] ? DEFAULT_MODELS[provider] : current.llm.model,
          },
        })),
      setModel: (model) => setState((current) => ({ ...current, llm: { ...current.llm, model } })),
      setBaseUrl: (baseUrl) => setState((current) => ({ ...current, llm: { ...current.llm, baseUrl } })),
      setKey: (key) => setState((current) => ({ ...current, llm: { ...current.llm, key } })),
      forgetKey: () => setState((current) => ({ ...current, llm: { ...current.llm, key: '' } })),
      toggleStar: (id) =>
        setState((current) => {
          const item = interaction(current, id)
          return { ...current, signals: { ...current.signals, [id]: { ...item, starred: !item.starred } } }
        }),
      dismissSignal: (id) =>
        setState((current) => {
          const item = interaction(current, id)
          return { ...current, signals: { ...current.signals, [id]: { ...item, dismissed: true } } }
        }),
      restoreSignal: (id) =>
        setState((current) => {
          const item = interaction(current, id)
          return { ...current, signals: { ...current.signals, [id]: { ...item, dismissed: false } } }
        }),
      addComment: (id, text) =>
        setState((current) => {
          const item = interaction(current, id)
          const comment = {
            id: crypto.randomUUID(),
            author: current.session?.name || 'Pilot colleague',
            text: text.trim(),
            at: new Date().toISOString().slice(0, 10),
          }
          return {
            ...current,
            signals: { ...current.signals, [id]: { ...item, comments: [...item.comments, comment] } },
          }
        }),
      setWorkshop: (patch) => setState((current) => ({ ...current, workshop: { ...current.workshop, ...patch } })),
      judgeOption: (id, judgement) =>
        setState((current) => {
          const held = { ...current.held }
          if (!judgement) delete held[id]
          else held[id] = judgement
          return { ...current, held }
        }),
      setLearningLog: (learningLog) => setState((current) => ({ ...current, learningLog })),
      setScenario: (scenarioId) => setState((current) => ({ ...current, scenarioId, drivers: null })),
      setDriver: (drivers) => setState((current) => ({ ...current, drivers })),
      resetDrivers: () => setState((current) => ({ ...current, drivers: null })),
      addClaim: (claim) =>
        setState((current) => ({
          ...current,
          addedClaims: [
            {
              ...claim,
              id: crypto.randomUUID(),
              authorLabel: current.session?.name || 'Pilot colleague',
              example: false,
              confidence: claim.structure === 'stable' ? claim.confidence : null,
            },
            ...current.addedClaims,
          ],
        })),
      setLocate: (locateAim, locateScope) => setState((current) => ({ ...current, locateAim, locateScope })),
      setLastSense: (text, provider) =>
        setState((current) => ({
          ...current,
          lastSense: { at: new Date().toISOString(), provider, text: text.slice(0, 8000) },
        })),
      importWork: (raw) => {
        try {
          const work = parseImport(raw)
          setState((current) => ({ ...current, ...work, llm: current.llm, session: current.session }))
          return null
        } catch (error) {
          return error instanceof Error ? error.message : 'The file could not be read.'
        }
      },
      resetWork: () =>
        setState((current) => ({
          ...initialState(),
          session: current.session,
          region: current.region,
          llm: current.llm,
          signals: seedInteractions(),
        })),
      replaceWork: (work) => setState(work),
    }),
    [state],
  )

  return <AppContext.Provider value={api}>{children}</AppContext.Provider>
}
