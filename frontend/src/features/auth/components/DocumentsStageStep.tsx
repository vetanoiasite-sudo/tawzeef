import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { DocumentStageCard } from './DocumentStageCard'
import { Button } from '@/shared/ui/Button'

/**
 * The wizard's "documents" step — confirmed 2026-12-01: moved ahead of "بيانات الحساب" (the
 * account doesn't exist yet here, so files are only staged locally via DocumentStageCard; the
 * page that renders this uploads them for real right after registration succeeds). Shared between
 * job-seeker and employer registration, parameterized by each flow's own document types/labels.
 */
export function DocumentsStageStep<T extends string>({
  items,
  hint,
  header,
  continueDisabled = false,
  onSelect,
  onContinue,
  onBack,
}: {
  items: { type: T; label: string; file?: File }[]
  hint: string
  /** Rendered above the document cards — e.g. the employer's business-type picker (2026-12-03),
   *  which decides which cards are shown. */
  header?: ReactNode
  continueDisabled?: boolean
  onSelect: (type: T, file: File) => void
  onContinue: () => void
  onBack: () => void
}) {
  const { t } = useTranslation('auth')

  return (
    <div className="flex flex-col gap-4">
      {header}
      <p className="text-sm text-content-secondary">{hint}</p>

      {items.map((item) => (
        <DocumentStageCard
          key={item.type}
          label={item.label}
          file={item.file}
          hint={t('documentUploadHint')}
          noFileLabel={t('noFileSelected')}
          selectLabel={t('selectFile')}
          replaceLabel={t('replaceFile')}
          onSelect={(file) => onSelect(item.type, file)}
        />
      ))}

      <div className="flex gap-2">
        <Button type="button" variant="primary" disabled={continueDisabled} onClick={onContinue}>
          {t('continueAction')}
        </Button>
        <Button type="button" variant="secondary" onClick={onBack}>
          {t('termsStepBack')}
        </Button>
      </div>
      <p className="text-xs text-content-tertiary">{t('skipDocumentsForNow')}</p>
    </div>
  )
}
