import { useEffect, useState } from 'react'
import { httpClient } from '@/shared/api/httpClient'

/** An <img> can't send the bearer token, so private images (e.g. a commercial ad that isn't
 *  published yet — audit 🟡 2026-12-03) are fetched as a blob and shown via an object URL, the same
 *  pattern as the private profile photos. */
export function useAuthenticatedImage(path: string | null | undefined): string | null {
  const [state, setState] = useState<{ path: string; url: string } | null>(null)

  useEffect(() => {
    if (!path) return
    let cancelled = false
    let objectUrl: string | null = null
    httpClient
      .getBlob(path)
      .then(({ blob }) => {
        if (cancelled) return
        objectUrl = URL.createObjectURL(blob)
        setState({ path, url: objectUrl })
      })
      .catch(() => {
        // Missing/forbidden image: the caller just shows its empty frame.
      })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [path])

  // Never show the previous ad's image while the new one loads.
  return state && state.path === path ? state.url : null
}
