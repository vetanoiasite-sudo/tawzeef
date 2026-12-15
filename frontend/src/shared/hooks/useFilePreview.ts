import { useState } from 'react'
import { httpClient } from '@/shared/api/httpClient'
import { ApiError } from '@/shared/api/types'

export type FilePreviewState = {
  url: string
  fileName: string
  contentType: string
}

/** Fetches an authenticated file (via httpClient.getBlob, same as every private upload in this
 * app) and hands back an object URL to show in <FilePreviewModal> — the viewer replaces the old
 * "force a save-to-disk download just to see the file" pattern everywhere it used to exist
 * (2026-11-25 product decision: view inline first, download stays available as a secondary
 * action inside the modal). */
export function useFilePreview() {
  const [preview, setPreview] = useState<FilePreviewState | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | undefined>()

  async function open(path: string) {
    setIsLoading(true)
    setError(undefined)
    try {
      const { blob, fileName } = await httpClient.getBlob(path)
      const url = URL.createObjectURL(blob)
      setPreview({ url, fileName, contentType: blob.type })
    } catch (e) {
      // 2026-12-15 (E2E): the server says why ("المتقدم ده معهوش سيرة ذاتية…", CV limit reached…)
      // — show that instead of a generic "try again" that can never work.
      setError(e instanceof ApiError && e.messages[0] ? e.messages[0] : 'مقدرناش نفتح الملف — جرّب تاني.')
    } finally {
      setIsLoading(false)
    }
  }

  function close() {
    if (preview) URL.revokeObjectURL(preview.url)
    setPreview(null)
  }

  return { preview, isLoading, error, open, close }
}
