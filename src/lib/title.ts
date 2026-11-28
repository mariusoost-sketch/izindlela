import { useEffect } from 'react'

export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = title === 'Izindlela' ? title : `${title} · Izindlela`
  }, [title])
}
