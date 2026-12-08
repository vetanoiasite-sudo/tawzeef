import { useTranslation } from 'react-i18next'
import { JobAdPackageEditForm } from './JobAdPackageEditForm'
import type {
  JobAdvertisementPackage,
  JobAdvertisementPackagePayload,
} from '../types/officeJobAdPackages.types'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'

export function JobAdPackageRow({
  pkg,
  editing,
  isSaving,
  saveError,
  onStartEdit,
  onCancelEdit,
  onSave,
  canEdit,
}: {
  pkg: JobAdvertisementPackage
  editing: boolean
  isSaving: boolean
  saveError?: string
  onStartEdit: () => void
  onCancelEdit: () => void
  /** 2026-12-08: viewing needs .view, changing a price needs .manage. */
  canEdit: boolean
  onSave: (payload: JobAdvertisementPackagePayload) => void
}) {
  const { t } = useTranslation('officeJobAdPackages')

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-medium text-text">{pkg.name}</p>
      </div>

      {!editing && (
        <div className="flex flex-wrap gap-4 text-sm text-text-muted">
          <span>
            {pkg.price} {pkg.currency}
          </span>
          <span>
            {pkg.cvViewLimit === null ? t('unlimitedCv') : pkg.cvViewLimit} CV
          </span>
          <span>
            {pkg.durationDays} {t('days')}
          </span>
        </div>
      )}

      {editing && (
        <JobAdPackageEditForm
          package={pkg}
          isSubmitting={isSaving}
          error={saveError}
          onSave={(payload) => onSave(payload)}
          onCancel={onCancelEdit}
        />
      )}

      {!editing && canEdit && (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={onStartEdit}>
            {t('editAction')}
          </Button>
        </div>
      )}
    </Card>
  )
}
