import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  employerProfileFormSchema,
  type EmployerProfileFormValues,
} from '../schemas/employerProfile.schema'
import {
  EMPLOYER_BUSINESS_TYPES,
  requiredDocumentTypesFor,
  type EmployerProfile,
} from '../types/employerProfile.types'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import { useGovernorates } from '@/features/governorates'
import { useCities } from '@/features/cities'
import { useReapplySelectValue } from '@/shared/lib/useReapplySelectValue'

export function EmployerProfileCompletionForm({
  profile,
  isSubmitting,
  submitError,
  onSubmit,
}: {
  profile: EmployerProfile
  isSubmitting: boolean
  submitError?: string
  onSubmit: (values: EmployerProfileFormValues) => void
}) {
  const { t } = useTranslation(['employerProfile', 'validation'])
  const { data: governorates } = useGovernorates()
  const {
    register,
    handleSubmit,
    getValues,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<EmployerProfileFormValues>({
    resolver: zodResolver(employerProfileFormSchema),
    // Full-replace PUT semantics on the backend — every field must be pre-populated with the
    // current value, or an unsent field gets overwritten with null (e.g. representativeName, also
    // set at registration time).
    defaultValues: {
      businessActivity: profile.businessActivity ?? '',
      address: profile.address ?? '',
      governorate: profile.governorate ?? '',
      city: profile.city ?? '',
      companyEmail: profile.companyEmail ?? '',
      companyPhone: profile.companyPhone ?? '',
      representativeName: profile.representativeName ?? '',
      representativeRole: profile.representativeRole ?? '',
      businessType: profile.businessType,
      website: profile.website ?? '',
      hiringContactName: profile.hiringContactName ?? '',
      hiringContactPhone: profile.hiringContactPhone ?? '',
      hiringContactEmail: profile.hiringContactEmail ?? '',
    },
  })
  const businessType = watch('businessType')
  // Changing the type to one that needs more documents sends the profile back to review.
  const addsDocuments =
    businessType !== profile.businessType &&
    requiredDocumentTypesFor(businessType).some((d) => !profile.requiredDocumentTypes.includes(d))

  // The city picker cascades on the chosen governorate — confirmed 2026-12-02: previously "city"
  // was (confusingly) populated from the governorate list itself.
  const governorateName = watch('governorate')
  const selectedGovernorateId = governorates?.find((g) => g.name === governorateName)?.id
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

  // Re-baseline the form once a save actually lands, so the Save button goes back to disabled
  // until the next real edit — isSubmitting going true→false with no error is the only signal
  // available here that the save succeeded (the mutation itself lives in the parent page).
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
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Select
            id="businessType"
            label={t('employerProfile:businessTypeLabel')}
            error={errors.businessType ? t(errors.businessType.message ?? '') : undefined}
            {...register('businessType')}
          >
            {EMPLOYER_BUSINESS_TYPES.map((type) => (
              <option key={type} value={type}>
                {t(`employerProfile:businessType.${type}`)}
              </option>
            ))}
          </Select>
          <p className="text-xs text-content-tertiary">{t('employerProfile:businessTypeHint')}</p>
          {addsDocuments && (
            <p className="text-xs font-medium text-warning">{t('employerProfile:businessTypeChangeNote')}</p>
          )}
        </div>

        <TextInput
          id="representativeName"
          type="text"
          label={t('employerProfile:representativeNameLabel')}
          error={errors.representativeName ? t(errors.representativeName.message ?? '') : undefined}
          {...register('representativeName')}
        />

        <TextInput
          id="representativeRole"
          type="text"
          label={t('employerProfile:representativeRoleLabel')}
          error={errors.representativeRole ? t(errors.representativeRole.message ?? '') : undefined}
          {...register('representativeRole')}
        />

        <div className="sm:col-span-2">
          <TextInput
            id="businessActivity"
            type="text"
            label={t('employerProfile:businessActivityLabel')}
            error={errors.businessActivity ? t(errors.businessActivity.message ?? '') : undefined}
            {...register('businessActivity')}
          />
        </div>

        <Select
          id="governorate"
          label={t('employerProfile:governorateLabel')}
          error={errors.governorate ? t(errors.governorate.message ?? '') : undefined}
          {...register('governorate')}
        >
          <option value="">—</option>
          {(governorates ?? []).map((g) => (
            <option key={g.id} value={g.name}>
              {g.name}
            </option>
          ))}
        </Select>

        <Select
          id="city"
          label={t('employerProfile:cityLabel')}
          error={errors.city ? t(errors.city.message ?? '') : undefined}
          disabled={!selectedGovernorateId}
          {...register('city')}
        >
          <option value="">—</option>
          {(cities ?? []).map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </Select>

        <TextInput
          id="companyPhone"
          type="tel"
          label={t('employerProfile:companyPhoneLabel')}
          error={errors.companyPhone ? t(errors.companyPhone.message ?? '') : undefined}
          {...register('companyPhone')}
        />

        <div className="sm:col-span-2">
          <TextInput
            id="address"
            type="text"
            label={t('employerProfile:addressLabel')}
            error={errors.address ? t(errors.address.message ?? '') : undefined}
            {...register('address')}
          />
        </div>

        <div className="sm:col-span-2">
          <TextInput
            id="companyEmail"
            type="email"
            label={t('employerProfile:companyEmailLabel')}
            error={errors.companyEmail ? t(errors.companyEmail.message ?? '') : undefined}
            {...register('companyEmail')}
          />
        </div>

        <div className="sm:col-span-2">
          <TextInput
            id="website"
            type="text"
            dir="ltr"
            inputMode="url"
            placeholder={t('employerProfile:websitePlaceholder')}
            label={t('employerProfile:websiteLabel')}
            error={errors.website ? t(errors.website.message ?? '') : undefined}
            {...register('website')}
          />
        </div>

        <h3 className="text-sm font-bold text-content-primary sm:col-span-2">
          {t('employerProfile:hiringContactSection')}
        </h3>
        <TextInput
          id="hiringContactName"
          type="text"
          label={t('employerProfile:hiringContactNameLabel')}
          error={errors.hiringContactName ? t(errors.hiringContactName.message ?? '') : undefined}
          {...register('hiringContactName')}
        />
        <TextInput
          id="hiringContactPhone"
          type="tel"
          dir="ltr"
          label={t('employerProfile:hiringContactPhoneLabel')}
          error={errors.hiringContactPhone ? t(errors.hiringContactPhone.message ?? '') : undefined}
          {...register('hiringContactPhone')}
        />
        <div className="sm:col-span-2">
          <TextInput
            id="hiringContactEmail"
            type="email"
            dir="ltr"
            label={t('employerProfile:hiringContactEmailLabel')}
            error={errors.hiringContactEmail ? t(errors.hiringContactEmail.message ?? '') : undefined}
            {...register('hiringContactEmail')}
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
        {t('employerProfile:save')}
      </Button>
    </form>
  )
}
