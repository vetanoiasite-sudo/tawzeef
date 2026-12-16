import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  officeProfileFormSchema,
  type OfficeProfileFormValues,
} from '../schemas/officeProfile.schema'
import type { OfficeProfile } from '../types/officeProfile.types'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import { useGovernorates } from '@/features/governorates'
import { useCities } from '@/features/cities'
import { useReapplySelectValue } from '@/shared/lib/useReapplySelectValue'

export function OfficeProfileCompletionForm({
  office,
  isSubmitting,
  submitError,
  onSubmit,
}: {
  office: OfficeProfile
  isSubmitting: boolean
  submitError?: string
  onSubmit: (values: OfficeProfileFormValues) => void
}) {
  const { t } = useTranslation(['officeProfile', 'validation'])
  const { data: governorates } = useGovernorates()
  const {
    register,
    handleSubmit,
    getValues,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<OfficeProfileFormValues>({
    resolver: zodResolver(officeProfileFormSchema),
    // Full-replace PUT semantics on the backend — every field must be pre-populated with the
    // current value, or an unsent field gets overwritten with null.
    defaultValues: {
      name: office.name,
      arName: office.arName ?? '',
      address: office.address ?? '',
      governorate: office.governorate ?? '',
      city: office.city ?? '',
      phone: office.phone ?? '',
      email: office.email ?? '',
      paymentContactPhone: office.paymentContactPhone ?? '',
    },
  })

  // The city picker cascades on the chosen governorate — confirmed 2026-12-02: previously "city"
  // was (confusingly) populated from the governorate list itself.
  const governorateName = watch('governorate')
  const selectedGovernorateId = governorates?.find((g) => g.name === governorateName)?.id
  const cityName = watch('city')
  const { data: cities } = useCities(selectedGovernorateId)
  // Async <option>s — re-show the saved value once they load (useReapplySelectValue's doc).
  useReapplySelectValue('governorate', governorates, getValues, setValue)
  useReapplySelectValue('city', cities, getValues, setValue)
  const previousGovernorateNameRef = useRef(governorateName)
  useEffect(() => {
    if (previousGovernorateNameRef.current !== governorateName) {
      // Only a switch AWAY from a real governorate invalidates the city — going from '' (incl.
      // watch()'s initial '' before defaultValues settle) to one never had a city to clear.
      const hadGovernorate = !!previousGovernorateNameRef.current
      previousGovernorateNameRef.current = governorateName
      if (hadGovernorate) setValue('city', '', { shouldDirty: true })
    }
  }, [governorateName, setValue])

  // Save button disabled until a real edit happens, then re-disabled once the save lands
  // (2026-11-25 product decision, applied project-wide to every profile edit form).
  const wasSubmittingRef = useRef(isSubmitting)
  useEffect(() => {
    if (wasSubmittingRef.current && !isSubmitting && !submitError) {
      reset(getValues())
    }
    wasSubmittingRef.current = isSubmitting
  }, [isSubmitting, submitError, reset, getValues])

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextInput
          id="name"
          type="text"
          label={t('officeProfile:nameLabel')}
          error={errors.name ? t(errors.name.message ?? '') : undefined}
          {...register('name')}
        />

        <TextInput
          id="arName"
          type="text"
          label={t('officeProfile:arNameLabel')}
          error={errors.arName ? t(errors.arName.message ?? '') : undefined}
          {...register('arName')}
        />

        <Select
          id="governorate"
          label={t('officeProfile:governorateLabel')}
          error={errors.governorate ? t(errors.governorate.message ?? '') : undefined}
          {...register('governorate')}
        >
          <option value="">—</option>
          {/* 2026-12-16: older offices may hold a value outside the list (e.g. the governorate
              saved as the city) — show it instead of "—", same as the super admin's OfficeForm. */}
          {governorateName && governorates && !governorates.some((g) => g.name === governorateName) && (
            <option value={governorateName}>{governorateName}</option>
          )}
          {(governorates ?? []).map((g) => (
            <option key={g.id} value={g.name}>
              {g.name}
            </option>
          ))}
        </Select>

        <Select
          id="city"
          label={t('officeProfile:cityLabel')}
          error={errors.city ? t(errors.city.message ?? '') : undefined}
          disabled={!selectedGovernorateId && !cityName}
          {...register('city')}
        >
          <option value="">—</option>
          {cityName && !(cities ?? []).some((c) => c.name === cityName) && <option value={cityName}>{cityName}</option>}
          {(cities ?? []).map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </Select>

        <TextInput
          id="phone"
          type="tel"
          label={t('officeProfile:phoneLabel')}
          error={errors.phone ? t(errors.phone.message ?? '') : undefined}
          {...register('phone')}
        />

        <TextInput
          id="paymentContactPhone"
          type="tel"
          label={t('officeProfile:paymentContactPhoneLabel')}
          error={errors.paymentContactPhone ? t(errors.paymentContactPhone.message ?? '') : undefined}
          {...register('paymentContactPhone')}
        />

        <div className="sm:col-span-2">
          <TextInput
            id="address"
            type="text"
            label={t('officeProfile:addressLabel')}
            error={errors.address ? t(errors.address.message ?? '') : undefined}
            {...register('address')}
          />
        </div>

        <div className="sm:col-span-2">
          <TextInput
            id="email"
            type="email"
            label={t('officeProfile:emailLabel')}
            error={errors.email ? t(errors.email.message ?? '') : undefined}
            {...register('email')}
          />
        </div>
      </div>

      {submitError && <p className="text-sm text-danger">{submitError}</p>}

      <Button
        type="submit"
        disabled={isSubmitting || !isDirty}
        loading={isSubmitting}
        loadingText="جارِ الحفظ..."
        className="self-start"
      >
        {t('officeProfile:save')}
      </Button>
    </form>
  )
}
