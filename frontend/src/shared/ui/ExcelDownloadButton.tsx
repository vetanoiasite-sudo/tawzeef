import { useState } from 'react'
import { httpClient } from '@/shared/api/httpClient'
import { ApiError } from '@/shared/api/types'
import { Button } from '@/shared/ui/Button'
import { useToast } from '@/shared/ui/useToast'

type Query = Record<string, string | number | boolean | undefined>

/**
 * 2026-12-10 (product owner): "تنزيل Excel" on the office's lists. Downloads the server-built
 * .xlsx for the SAME filters the screen is showing (all pages, not only the visible one). Anyone
 * who can see the screen can download it; the server records every download in the audit log.
 */
export function ExcelDownloadButton({
  path,
  query,
  label = 'تنزيل Excel',
  variant = 'secondary',
  disabled,
}: {
  /** e.g. /api/office/exports/job-seekers */
  path: string
  query?: Query
  label?: string
  variant?: 'primary' | 'secondary'
  disabled?: boolean
}) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)

  async function download() {
    setBusy(true)
    try {
      const { blob, fileName } = await httpClient.getBlob(path, query)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (error) {
      toast.error(error instanceof ApiError ? (error.messages[0] ?? 'مقدرناش ننزّل الملف.') : 'مقدرناش ننزّل الملف.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Button
      variant={variant}
      disabled={busy || disabled}
      loading={busy}
      loadingText="جارِ تجهيز الملف..."
      onClick={() => void download()}
    >
      <span className="inline-flex items-center gap-2">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0">
          <path d="M12 3v12m0 0l-4.5-4.5M12 15l4.5-4.5M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {label}
      </span>
    </Button>
  )
}
