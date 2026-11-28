import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { parseImport } from '../lib/export'
import { activeProject, blankProject, EXAMPLE_ID, exampleProject, signalNotes } from '../lib/projects'
import type { ForesightProject, WorkState } from '../types'
import { AppContext, type AppContextValue } from './app-context'
import { DEFAULT_MODELS, STORAGE_KEY, loadState } from './initial'

function mapActive(current: WorkState, recipe: (project: ForesightProject) => ForesightProject): WorkState {
  return {
    ...current,
    projects: current.projects.map((project) => (project.id === current.activeId ? recipe(project) : project)),
  }
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorkState>(() => loadState())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state])

  const project = activeProject(state)

  const api = useMemo<AppContextValue>(
    () => ({
      state,
      project,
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
        setState((current) =>
          mapActive(current, (item) => {
            const note = signalNotes(item, id)
            return { ...item, signalNotes: { ...item.signalNotes, [id]: { ...note, starred: !note.starred } } }
          }),
        ),
      dismissSignal: (id) =>
        setState((current) =>
          mapActive(current, (item) => {
            const note = signalNotes(item, id)
            return { ...item, signalNotes: { ...item.signalNotes, [id]: { ...note, dismissed: true } } }
          }),
        ),
      restoreSignal: (id) =>
        setState((current) =>
          mapActive(current, (item) => {
            const note = signalNotes(item, id)
            return { ...item, signalNotes: { ...item.signalNotes, [id]: { ...note, dismissed: false } } }
          }),
        ),
      addComment: (id, text) =>
        setState((current) =>
          mapActive(current, (item) => {
            const note = signalNotes(item, id)
            const comment = {
              id: crypto.randomUUID(),
              author: current.session?.name || 'Pilot colleague',
              text: text.trim(),
              at: new Date().toISOString().slice(0, 10),
            }
            return { ...item, signalNotes: { ...item.signalNotes, [id]: { ...note, comments: [...note.comments, comment] } } }
          }),
        ),
      setWorkshop: (patch) => setState((current) => mapActive(current, (item) => ({ ...item, workshop: { ...item.workshop, ...patch } }))),
      judgeOption: (id, judgement) =>
        setState((current) =>
          mapActive(current, (item) => {
            const held = { ...item.held }
            if (!judgement) delete held[id]
            else held[id] = judgement
            return { ...item, held }
          }),
        ),
      setLearningLog: (learningLog) => setState((current) => mapActive(current, (item) => ({ ...item, learningLog }))),
      setScenario: (scenarioId) => setState((current) => mapActive(current, (item) => ({ ...item, scenarioId, drivers: null }))),
      setDriver: (drivers) => setState((current) => mapActive(current, (item) => ({ ...item, drivers }))),
      resetDrivers: () => setState((current) => mapActive(current, (item) => ({ ...item, drivers: null }))),
      addClaim: (claim) =>
        setState((current) =>
          mapActive(current, (item) => ({
            ...item,
            claims: [
              {
                ...claim,
                id: crypto.randomUUID(),
                authorLabel: current.session?.name || 'Pilot colleague',
                example: false,
                confidence: claim.structure === 'stable' ? claim.confidence : null,
              },
              ...item.claims,
            ],
          })),
        ),
      setLocate: (aim, scope) =>
        setState((current) =>
          mapActive(current, (item) => (item.kind === 'example' ? { ...item, gridAim: aim, gridScope: scope } : { ...item, aim, scope })),
        ),
      setLastSense: (text, provider) =>
        setState((current) => ({
          ...current,
          lastSense: { at: new Date().toISOString(), provider, text: text.slice(0, 8000) },
        })),
      importWork: (raw) => {
        try {
          const parsed = parseImport(raw)
          if (parsed.kind === 'legacy') {
            setState((current) => {
              const projects = current.projects.map((item) =>
                item.id === EXAMPLE_ID
                  ? {
                      ...item,
                      signalNotes: parsed.document.signals,
                      workshop: parsed.document.workshop,
                      held: parsed.document.held,
                      learningLog: parsed.document.learningLog,
                      scenarioId: parsed.document.scenarioId,
                      drivers: parsed.document.drivers,
                      claims: parsed.document.addedClaims,
                      gridAim: parsed.document.locateAim,
                      gridScope: parsed.document.locateScope,
                    }
                  : item,
              )
              return { ...current, activeId: EXAMPLE_ID, projects, stealth: parsed.document.stealth, region: parsed.document.region }
            })
            return null
          }
          setState((current) => {
            const incoming = { ...parsed.project, kind: 'own' as const, id: parsed.project.id === EXAMPLE_ID ? crypto.randomUUID() : parsed.project.id }
            const exists = current.projects.some((item) => item.id === incoming.id)
            const projects = exists ? current.projects.map((item) => (item.id === incoming.id ? incoming : item)) : [...current.projects, incoming]
            return { ...current, projects, activeId: incoming.id }
          })
          return null
        } catch (error) {
          return error instanceof Error ? error.message : 'The file could not be read.'
        }
      },
      resetWork: () =>
        setState((current) => ({
          ...current,
          projects: current.projects.map((item) => (item.id === EXAMPLE_ID ? exampleProject() : item)),
        })),
      replaceWork: (work) => setState(work),
      updateProject: (recipe) => setState((current) => mapActive(current, recipe)),
      createProject: (input) => {
        const created = blankProject(input)
        setState((current) => ({ ...current, projects: [...current.projects, created], activeId: created.id }))
        return created.id
      },
      switchProject: (id) =>
        setState((current) => (current.projects.some((item) => item.id === id) ? { ...current, activeId: id } : current)),
      deleteProject: (id) =>
        setState((current) => {
          if (id === EXAMPLE_ID) return current
          const projects = current.projects.filter((item) => item.id !== id)
          const activeId = current.activeId === id ? EXAMPLE_ID : current.activeId
          return { ...current, projects, activeId }
        }),
    }),
    [state, project],
  )

  return <AppContext.Provider value={api}>{children}</AppContext.Provider>
}
