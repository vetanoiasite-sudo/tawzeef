import { useTranslation } from 'react-i18next'
import { CommercialAdPackageEditForm } from './CommercialAdPackageEditForm'
import type {
  CommercialAdPackage,
  CommercialAdPackagePayload,
} from '../types/officeCommercialAdPackages.types'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'

export function CommercialAdPackageRow({
  pkg,
  editing,
  isSaving,
  saveError,
  onStartEdit,
  onCancelEdit,
  onSave,
  canEdit,
}: {
  pkg: CommercialAdPackage
  editing: boolean
  isSaving: boolean
  saveError?: string
  onStartEdit: () => void
  onCancelEdit: () => void
  /** 2026-12-08: viewing needs .view, changing a price needs .manage. */
  canEdit: boolean
  onSave: (payload: CommercialAdPackagePayload) => void
}) {
  const { t } = useTranslation('officeCommercialAdPackages')

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-medium text-text">{pkg.name}</p>
      </div>

      {!editing && (
        <>
          <div className="flex flex-wrap gap-4 text-sm text-text-muted">
            <span>
              {pkg.price} {pkg.currency}
            </span>
            <span>
              {pkg.durationDays} {t('days')}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {pkg.placements.map((placement) => (
              <span
                key={placement}
                className="inline-flex items-center rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand"
              >
                {t(`placement.${placement}`)}
              </span>
            ))}
          </div>
        </>
      )}

      {editing && (
        <CommercialAdPackageEditForm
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
