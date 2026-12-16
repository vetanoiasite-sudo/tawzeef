import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/TextInput'
import type {
  JobAdvertisementPackage,
  JobAdvertisementPackagePayload,
} from '../types/officeJobAdPackages.types'

export function JobAdPackageEditForm({
  package: pkg,
  isSubmitting,
  error,
  onSave,
  onCancel,
}: {
  package: JobAdvertisementPackage
  isSubmitting: boolean
  error?: string
  onSave: (payload: JobAdvertisementPackagePayload) => void
  onCancel: () => void
}) {
  const { t } = useTranslation('officeJobAdPackages')
  const [price, setPrice] = useState(String(pkg.price))
  const [cvViewLimit, setCvViewLimit] = useState(pkg.cvViewLimit === null ? '' : String(pkg.cvViewLimit))
  const [durationDays, setDurationDays] = useState(String(pkg.durationDays))

  function handleSave() {
    onSave({
      price: Number(price),
      cvViewLimit: cvViewLimit.trim() === '' ? null : Number(cvViewLimit),
      durationDays: Number(durationDays),
    })
  }

  // Same limits as UpdateJobAdvertisementPackageDto — each one says what's wrong under its field.
  const days = Number(durationDays)
  const cvs = Number(cvViewLimit)
  const priceError = price.trim() === '' || !(Number(price) > 0) ? t('priceInvalid') : undefined
  const durationError =
    durationDays.trim() === '' || !Number.isInteger(days) || days < 1 || days > 365 ? t('durationInvalid') : undefined
  const cvViewLimitError =
    cvViewLimit.trim() !== '' && (!Number.isInteger(cvs) || cvs < 1) ? t('cvViewLimitInvalid') : undefined
  const isValid = !priceError && !durationError && !cvViewLimitError

  return (
    <div className="flex flex-col gap-3 border-t border-surface-muted pt-3">
      <div className="grid grid-cols-2 gap-3">
        <TextInput
          id={`price-${pkg.id}`}
          label={`${t('priceLabel')} (${pkg.currency})`}
          type="number"
          min={0}
          step="0.01"
          value={price}
          error={priceError}
          onChange={(e) => setPrice(e.target.value)}
        />
        <TextInput
          id={`cvViewLimit-${pkg.id}`}
          label={t('cvViewLimitLabel')}
          type="number"
          min={1}
          placeholder={t('unlimitedCv')}
          value={cvViewLimit}
          error={cvViewLimitError}
          onChange={(e) => setCvViewLimit(e.target.value)}
        />
        <TextInput
          id={`durationDays-${pkg.id}`}
          label={t('durationDaysLabel')}
          type="number"
          min={1}
          value={durationDays}
          error={durationError}
          onChange={(e) => setDurationDays(e.target.value)}
        />
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      <div className="flex gap-2">
        <Button
          variant="primary"
          disabled={isSubmitting || !isValid}
          loading={isSubmitting}
          loadingText="جارِ الحفظ..."
          onClick={handleSave}
        >
          {t('saveChanges')}
        </Button>
        <Button variant="secondary" onClick={onCancel}>
          {t('cancel')}
        </Button>
      </div>
    </div>
  )
}
