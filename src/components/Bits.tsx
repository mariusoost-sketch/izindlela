import type { ReactNode } from 'react'
import { CLA_LABEL } from '../lib/labels'
import type { ClaLayer } from '../types'

export function ShockMark() {
  return (
    <span className="shock-mark">
      <span aria-hidden="true">● </span>Shock
    </span>
  )
}

export function HiddenNote({ label }: { label: string }) {
  return (
    <div className="rounded-xl border border-dashed border-line bg-wash px-4 py-3">
      <h3 className="font-semibold">{label}</h3>
      <p className="footnote mt-1">
        Covered. Stealth mode is on for this project. The litany and the system stay visible. Turn it off in Settings when the room is ready for this layer.
      </p>
    </div>
  )
}

export function LayerList({
  layers,
  stealth,
}: {
  layers: { id: ClaLayer; text: string }[]
  stealth: boolean
}) {
  return (
    <ol className="grid gap-3">
      {layers.map((layer, index) => {
        const hidden = stealth && (layer.id === 'worldview' || layer.id === 'myth')
        return (
          <li key={layer.id} className="card">
            <p className="footnote">
              {index + 1}. {CLA_LABEL[layer.id]}
            </p>
            {hidden ? <p className="mt-2">Covered while stealth mode is on.</p> : <p className="mt-2 leading-relaxed">{layer.text}</p>}
          </li>
        )
      })}
    </ol>
  )
}

export function Empty({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="card border-dashed">
      <h2 className="serif text-2xl">{title}</h2>
      <div className="mt-2 leading-relaxed">{children}</div>
    </div>
  )
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: ReactNode
}) {
  return (
    <label className="field">
      <span>{label}</span>
      {hint ? <span className="footnote mt-1 font-normal">{hint}</span> : null}
      {children}
    </label>
  )
}
