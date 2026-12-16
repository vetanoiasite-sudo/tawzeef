import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'

/** The whole text read from a CV, folded by default, with a copy button — the fields that can't be
 * picked out with certainty (education, experiences, …) are copied from here by hand. */
export function CvTextPanel({ text }: { text: string }) {
  const { t } = useTranslation('cvReading')
  const [copied, setCopied] = useState(false)
  if (!text.trim()) return null

  return (
    <details className="rounded-200 border border-border-primary bg-surface-muted/60 px-4 py-3 text-sm">
      <summary className="cursor-pointer font-semibold text-content-primary">{t('textTitle')}</summary>
      <p className="mt-2 text-xs text-content-tertiary">{t('textHint')}</p>
      <pre dir="auto" className="mt-2 max-h-72 overflow-y-auto whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-content-primary">
        {text}
      </pre>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="mt-2"
        onClick={() => {
          void navigator.clipboard?.writeText(text).then(() => {
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
          })
        }}
      >
        {copied ? t('copied') : t('copy')}
      </Button>
    </details>
  )
}
