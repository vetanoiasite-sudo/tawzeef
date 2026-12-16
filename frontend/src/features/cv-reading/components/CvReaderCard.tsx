import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { CvTextPanel } from './CvTextPanel'
import { CvFillNotice } from './CvFillNotice'
import type { CvRead } from '../types/cvReading.types'

/** The data-entry "read the CV" box: a file button, then which fields were filled + the text. */
export function CvReaderCard({
  hint,
  reading,
  error,
  result,
  notice,
  onFile,
}: {
  hint: string
  reading: boolean
  error?: string
  result: CvRead | null
  notice: { filled: string[]; missing: string[] } | null
  onFile: (file: File) => void
}) {
  const { t } = useTranslation('cvReading')
  const inputRef = useRef<HTMLInputElement>(null)
  return (
    <div className="flex flex-col gap-3 rounded-300 border border-brand/30 bg-brand-soft/30 p-4">
      <p className="font-bold text-content-primary">{t('cardTitle')}</p>
      {!result && <p className="text-sm text-content-secondary">{hint}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) onFile(file)
        }}
      />
      {!result && (
        <Button
          type="button"
          variant="secondary"
          className="self-start"
          loading={reading}
          loadingText={t('reading')}
          onClick={() => inputRef.current?.click()}
        >
          {t('upload')}
        </Button>
      )}
      {error && <p className="text-sm text-danger">{error}</p>}
      {result && notice && <CvFillNotice filled={notice.filled} missing={notice.missing} />}
      {result && <CvTextPanel text={result.text} />}
    </div>
  )
}
