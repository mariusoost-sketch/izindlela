import { useRef } from 'react'
import { useApp } from '../state/app-context'

export function ImportProjectFile({ onResult, label }: { onResult: (message: string) => void; label: string }) {
  const { importWork } = useApp()
  const busy = useRef(false)

  function take(file: File | undefined) {
    if (!file || busy.current) return
    busy.current = true
    void file
      .text()
      .then((text) => {
        try {
          const error = importWork(JSON.parse(text) as unknown)
          onResult(error ?? 'Imported. This browser switched to that project. The file had no model key.')
        } catch {
          onResult('That file is not JSON.')
        }
      })
      .finally(() => {
        busy.current = false
      })
  }

  function onPick(event: { currentTarget: HTMLInputElement }) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    take(file)
  }

  return (
    <label className="field mt-4">
      <span>{label}</span>
      <span className="footnote mt-1 font-normal">Choosing a file imports it. Pressing Enter in the file dialog is the same as opening the file.</span>
      <input type="file" accept="application/json,.json" onChange={onPick} onInput={onPick} />
    </label>
  )
}
