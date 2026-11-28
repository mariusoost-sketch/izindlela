import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Mark } from './Mark'

export function PublicFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-paper text-navy">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link to="/" className="flex items-center gap-2 no-underline">
            <Mark />
            <span className="serif text-xl">Izindlela</span>
          </Link>
          <Link to="/" className="btn-quiet no-underline">
            Enter the pilot
          </Link>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-5xl px-4 py-8">
        {children}
        <footer className="mt-16 border-t border-line pt-4 footnote">© Marius Oosthuizen</footer>
      </main>
    </div>
  )
}
