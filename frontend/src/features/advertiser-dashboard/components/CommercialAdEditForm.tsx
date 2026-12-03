import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import { useActiveCommercialAdPackages } from '../api/advertiserDashboard.queries'
import type { CommercialAdDetail, UpdateCommercialAdPayload } from '../types/advertiserDashboard.types'

/** Confirmed 2026-12-03: the backend already let an advertiser fix a Draft/Rejected ad
 * (CommercialAdService.UpdateAsync — a Rejected ad goes back to Draft, then can be resubmitted),
 * but the UI had no edit screen, so a rejected ad was a dead end. Title, link and package only —
 * the image is fixed once uploaded, same as the backend's UpdateCommercialAdDto. */
export function CommercialAdEditForm({
  ad,
  isSubmitting,
  error,
  onSubmit,
  onCancel,
}: {
  ad: CommercialAdDetail
  isSubmitting: boolean
  error?: string
  onSubmit: (payload: UpdateCommercialAdPayload) => void
  onCancel: () => void
}) {
  const { t } = useTranslation('advertiserDashboard')
  const [title, setTitle] = useState(ad.title)
  const [clickThroughUrl, setClickThroughUrl] = useState(ad.clickThroughUrl ?? '')
  const [packageId, setPackageId] = useState(ad.package?.id ?? '')

  const { data: packages } = useActiveCommercialAdPackages(ad.officeId)
  const activePackages = packages ?? []
  // Controlled select: the saved package shows as soon as the async options arrive; if it was
  // deactivated since, fall back to the first active one (the backend rejects inactive packages).
  const effectivePackageId = activePackages.some((p) => p.id === packageId)
    ? packageId
    : (activePackages[0]?.id ?? '')

  const isValid = title.trim().length > 0 && effectivePackageId.length > 0

  return (
    <div className="flex flex-col gap-4 border-t border-surface-muted pt-5">
      {activePackages.length === 0 ? (
        <p className="text-sm text-danger">{t('noActivePackages')}</p>
      ) : (
        <Select
          id="editPackageId"
          label={t('packageLabel')}
          value={effectivePackageId}
          onChange={(e) => setPackageId(e.target.value)}
        >
          {activePackages.map((pkg) => (
            <option key={pkg.id} value={pkg.id}>
              {pkg.name} — {pkg.price} {pkg.currency} {t('packagePriceSuffix', { days: pkg.durationDays })}
            </option>
          ))}
        </Select>
      )}

      <TextInput id="editTitle" type="text" label={t('titleLabel')} value={title} onChange={(e) => setTitle(e.target.value)} />

      <TextInput
        id="editClickThroughUrl"
        type="url"
        dir="ltr"
        placeholder="https://..."
        label={t('clickThroughUrlLabel')}
        value={clickThroughUrl}
        onChange={(e) => setClickThroughUrl(e.target.value)}
      />

      {error && <p className="text-sm text-danger">{error}</p>}

      <div className="flex gap-2">
        <Button
          variant="primary"
          disabled={isSubmitting || !isValid}
          loading={isSubmitting}
          loadingText="جارِ الحفظ..."
          onClick={() =>
            onSubmit({
              commercialAdPackageId: effectivePackageId,
              title: title.trim(),
              clickThroughUrl: clickThroughUrl.trim() || undefined,
            })
          }
        >
          {t('saveChangesAction')}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          {t('cancelAction')}
        </Button>
      </div>
    </div>
  )
}
