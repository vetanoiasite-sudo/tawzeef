import { useTranslation } from 'react-i18next'
import type { CvSummary } from '../lib/fillFromCv'

/** "اتملا من الـ CV: …" after a CV was read into a form — what was filled, plus the list counts. */
export function CvFillNotice({ summary, note }: { summary: CvSummary; note?: string }) {
  const { t } = useTranslation('cvReading')
  const parts = [
    ...summary.filled.map((f) => t(`field.${f}`)),
    summary.experiences > 0 && t('count.experiences', { count: summary.experiences }),
    summary.languages > 0 && t('count.languages', { count: summary.languages }),
    summary.courses > 0 && t('count.courses', { count: summary.courses }),
  ].filter((x): x is string => !!x)

  if (parts.length === 0)
    return (
      <p role="status" className="rounded-200 border border-border-primary bg-surface-muted px-4 py-3 text-sm text-content-secondary">
        {t('nothingFilled')}
      </p>
    )
  return (
    <div role="status" className="flex flex-col gap-1 rounded-200 border border-success/30 bg-success/10 px-4 py-3 text-sm text-content-primary">
      <p className="font-medium">{t('filled', { fields: parts.join('، ') })}</p>
      {note && <p className="text-content-secondary">{note}</p>}
    </div>
  )
}
