import { useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { CvTextPanel } from './CvTextPanel'
import { CvFillNotice } from './CvFillNotice'
import type { CvRead } from '../types/cvReading.types'
import type { CvSummary } from '../lib/fillFromCv'

/** The data-entry "read the CV" box: a file button, then what was filled + the text. */
export function CvReaderCard({
  hint,
  reading,
  error,
  result,
  summary,
  note,
  onFile,
}: {
  hint: string
  reading: boolean
  error?: string
  result: CvRead | null
  summary: CvSummary | null
  note?: string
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
      {result && summary && <CvFillNotice summary={summary} note={note} />}
      {result && <CvTextPanel text={result.text} />}
    </div>
  )
}
