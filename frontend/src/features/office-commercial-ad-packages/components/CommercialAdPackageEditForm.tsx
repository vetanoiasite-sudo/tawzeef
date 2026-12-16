import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/TextInput'
import type {
  CommercialAdPackage,
  CommercialAdPackagePayload,
} from '../types/officeCommercialAdPackages.types'

export function CommercialAdPackageEditForm({
  package: pkg,
  isSubmitting,
  error,
  onSave,
  onCancel,
}: {
  package: CommercialAdPackage
  isSubmitting: boolean
  error?: string
  onSave: (payload: CommercialAdPackagePayload) => void
  onCancel: () => void
}) {
  const { t } = useTranslation('officeCommercialAdPackages')
  const [price, setPrice] = useState(String(pkg.price))
  const [durationDays, setDurationDays] = useState(String(pkg.durationDays))

  function handleSave() {
    onSave({
      price: Number(price),
      durationDays: Number(durationDays),
    })
  }

  // Same limits as the backend DTO — each one says what's wrong under its field.
  const days = Number(durationDays)
  const priceError = price.trim() === '' || !(Number(price) > 0) ? t('priceInvalid') : undefined
  const durationError =
    durationDays.trim() === '' || !Number.isInteger(days) || days < 1 || days > 365 ? t('durationInvalid') : undefined
  const isValid = !priceError && !durationError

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
