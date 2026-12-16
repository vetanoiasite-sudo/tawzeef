import { useTranslation } from 'react-i18next'

/** "اتملا من الـ CV: …" after a CV was read into a form. */
export function CvFillNotice({ filled, missing }: { filled: string[]; missing: string[] }) {
  const { t } = useTranslation('cvReading')
  const names = (fields: string[]) => fields.map((f) => t(`field.${f}`)).join('، ')
  if (filled.length > 0)
    return (
      <p role="status" className="rounded-200 border border-success/30 bg-success/10 px-4 py-3 text-sm font-medium text-content-primary">
        {t('filled', { fields: names(filled) })}
      </p>
    )
  if (missing.length > 0)
    return (
      <p role="status" className="rounded-200 border border-border-primary bg-surface-muted px-4 py-3 text-sm text-content-secondary">
        {t('nothingFilled', { fields: names(missing) })}
      </p>
    )
  return null
}
