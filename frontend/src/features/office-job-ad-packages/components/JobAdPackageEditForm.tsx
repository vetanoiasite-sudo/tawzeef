import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { useSupportedCurrencies } from '@/features/platform-settings'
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
  const { data: currencies } = useSupportedCurrencies()
  const [name, setName] = useState(pkg.name)
  const [price, setPrice] = useState(String(pkg.price))
  const [currency, setCurrency] = useState(pkg.currency)
  const [cvViewLimit, setCvViewLimit] = useState(pkg.cvViewLimit === null ? '' : String(pkg.cvViewLimit))
  const [durationDays, setDurationDays] = useState(String(pkg.durationDays))

  // No selection yet (still loading, or the package's own currency isn't in the live list for
  // some reason) falls back to the first real currency — same pattern used everywhere else a
  // currency dropdown appears in this app.
  const effectiveCurrency = currency || currencies?.[0] || ''

  function handleSave() {
    onSave({
      name: name.trim(),
      level: pkg.level,
      price: Number(price),
      currency: effectiveCurrency,
      cvViewLimit: cvViewLimit.trim() === '' ? null : Number(cvViewLimit),
      durationDays: Number(durationDays),
    })
  }

  const isValid =
    name.trim().length > 0 && Number(price) > 0 && effectiveCurrency.length > 0 && Number(durationDays) > 0

  return (
    <div className="flex flex-col gap-3 border-t border-surface-muted pt-3">
      <TextInput id={`name-${pkg.id}`} label={t('nameLabel')} value={name} onChange={(e) => setName(e.target.value)} />
      <div className="grid grid-cols-2 gap-3">
        <TextInput
          id={`price-${pkg.id}`}
          label={t('priceLabel')}
          type="number"
          min={0}
          step="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />
        <Select
          id={`currency-${pkg.id}`}
          label={t('currencyLabel')}
          value={effectiveCurrency}
          onChange={(e) => setCurrency(e.target.value)}
        >
          {(currencies ?? []).map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </Select>
        <TextInput
          id={`cvViewLimit-${pkg.id}`}
          label={t('cvViewLimitLabel')}
          type="number"
          min={1}
          placeholder={t('unlimitedCv')}
          value={cvViewLimit}
          onChange={(e) => setCvViewLimit(e.target.value)}
        />
        <TextInput
          id={`durationDays-${pkg.id}`}
          label={t('durationDaysLabel')}
          type="number"
          min={1}
          value={durationDays}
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
