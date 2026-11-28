import { useEffect, useState } from 'react'
import { loadPublished, type PublishedBundle } from './published'

export function usePublished(): { status: 'loading' | 'ready'; bundle: PublishedBundle | null } {
  const [status, setStatus] = useState<'loading' | 'ready'>('loading')
  const [bundle, setBundle] = useState<PublishedBundle | null>(null)
  useEffect(() => {
    let cancel = false
    loadPublished().then((value) => {
      if (cancel) return
      setBundle(value)
      setStatus('ready')
    })
    return () => {
      cancel = true
    }
  }, [])
  return { status, bundle }
}
