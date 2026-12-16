import { useEffect, useRef } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { employerDetailsSchema, type EmployerDetailsFormValues } from '../schemas/auth.schemas'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { useGovernorates } from '@/features/governorates'
import { useCities } from '@/features/cities'
import { useReapplySelectValue } from '@/shared/lib/useReapplySelectValue'
import { Button } from '@/shared/ui/Button'
import { OfficeMultiSelect } from '@/shared/ui/OfficeMultiSelect'

export function EmployerDetailsStep({
  email,
  isSubmitting,
  submitError,
  onSubmit,
  onDraftChange,
  defaultValues,
}: {
  /** Already verified in the earlier email-OTP step — shown read-only, not re-collected here. */
  email: string
  isSubmitting: boolean
  submitError?: string
  onSubmit: (values: EmployerDetailsFormValues) => void
  /** 2026-12-15: reports every change, for the wizard's browser draft. */
  onDraftChange?: (values: Partial<EmployerDetailsFormValues>) => void
  /** 2026-12-15: restored from the wizard's browser draft (no password). */
  defaultValues?: Partial<EmployerDetailsFormValues>
}) {
  const { t } = useTranslation(['auth', 'validation', 'employerProfile'])
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<EmployerDetailsFormValues>({
    resolver: zodResolver(employerDetailsSchema),
    defaultValues: {
      representativeName: '',
      mobileNumber: '',
      legalName: '',
      displayName: '',
      website: '',
      businessActivity: '',
      governorate: '',
      city: '',
      address: '',
      hiringContactName: '',
      hiringContactPhone: '',
      hiringContactEmail: '',
      password: '',
      confirmPassword: '',
      officeIds: [],
      allOffices: false,
      ...defaultValues,
    },
  })
  // 2026-12-15 (UX review): every change goes up to the wizard so its browser draft
  // (lib/registrationDraft.ts) keeps half-typed fields across a reload; the page drops the
  // password fields before saving.
  useEffect(() => {
    if (!onDraftChange) return
    const subscription = watch((values) =>
      onDraftChange(values as Partial<EmployerDetailsFormValues>),
    )
    return () => subscription.unsubscribe()
  }, [watch, onDraftChange])
  const officeIds = watch('officeIds')
  const allOffices = watch('allOffices')

  // 2026-12-16: the city list follows the chosen governorate — same as the company profile form.
  const { data: governorates } = useGovernorates()
  const governorateName = watch('governorate')
  const selectedGovernorateId = governorates?.find((g) => g.name === governorateName)?.id
  const { data: cities } = useCities(selectedGovernorateId)
  useReapplySelectValue('governorate', governorates, getValues, setValue)
  useReapplySelectValue('city', cities, getValues, setValue)
  const previousGovernorateNameRef = useRef(governorateName)
  useEffect(() => {
    if (previousGovernorateNameRef.current !== governorateName) {
      const hadGovernorate = !!previousGovernorateNameRef.current
      previousGovernorateNameRef.current = governorateName
      if (hadGovernorate) setValue('city', '')
    }
  }, [governorateName, setValue])

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="flex flex-col gap-4">
      <TextInput
        id="confirmedEmail"
        type="email"
        dir="ltr"
        label={t('auth:emailLabel')}
        value={email}
        disabled
        readOnly
      />

      <TextInput
        id="legalName"
        type="text"
        label={t('auth:legalNameLabel')}
        error={errors.legalName ? t(errors.legalName.message ?? '') : undefined}
        {...register('legalName')}
      />

      <TextInput
        id="displayName"
        type="text"
        label={t('auth:displayNameLabel')}
        error={errors.displayName ? t(errors.displayName.message ?? '') : undefined}
        {...register('displayName')}
      />

      <TextInput
        id="representativeName"
        type="text"
        autoComplete="name"
        label={t('auth:representativeNameLabel')}
        error={errors.representativeName ? t(errors.representativeName.message ?? '') : undefined}
        {...register('representativeName')}
      />

      <TextInput
        id="mobileNumber"
        type="tel"
        dir="ltr"
        autoComplete="tel"
        placeholder={t('auth:phonePlaceholder')}
        label={t('auth:phoneLabel')}
        error={errors.mobileNumber ? t(errors.mobileNumber.message ?? '') : undefined}
        {...register('mobileNumber')}
      />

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

      <TextInput
        id="businessActivity"
        type="text"
        label={t('employerProfile:businessActivityLabel')}
        error={errors.businessActivity ? t(errors.businessActivity.message ?? '') : undefined}
        {...register('businessActivity')}
      />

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
        id="address"
        type="text"
        label={t('employerProfile:addressLabel')}
        error={errors.address ? t(errors.address.message ?? '') : undefined}
        {...register('address')}
      />

      <fieldset className="flex flex-col gap-4 rounded-200 border border-border-primary p-4">
        <legend className="px-1 text-[14px] font-bold text-content-primary">
          {t('employerProfile:hiringContactSection')}
        </legend>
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
          placeholder={t('auth:phonePlaceholder')}
          label={t('employerProfile:hiringContactPhoneLabel')}
          error={errors.hiringContactPhone ? t(errors.hiringContactPhone.message ?? '') : undefined}
          {...register('hiringContactPhone')}
        />
        <TextInput
          id="hiringContactEmail"
          type="email"
          dir="ltr"
          label={t('employerProfile:hiringContactEmailLabel')}
          error={errors.hiringContactEmail ? t(errors.hiringContactEmail.message ?? '') : undefined}
          {...register('hiringContactEmail')}
        />
      </fieldset>

      <TextInput
        id="password"
        type="password"
        helperText={t('auth:passwordRulesHint')}
        autoComplete="new-password"
        label={t('auth:passwordLabel')}
        error={errors.password ? t(errors.password.message ?? '') : undefined}
        {...register('password')}
      />

      <TextInput
        id="confirmPassword"
        type="password"
        autoComplete="new-password"
        label={t('auth:confirmPasswordLabel')}
        error={errors.confirmPassword ? t(errors.confirmPassword.message ?? '') : undefined}
        {...register('confirmPassword')}
      />

      <div className="flex flex-col gap-1.5">
        <label className="text-[14px] font-bold text-content-primary">
          {t('auth:officeLabel')}
        </label>
        <OfficeMultiSelect
          value={{ officeIds, allOffices }}
          onChange={(next) => {
            setValue('officeIds', next.officeIds, { shouldValidate: true })
            setValue('allOffices', next.allOffices, { shouldValidate: true })
          }}
          error={errors.officeIds ? t(errors.officeIds.message ?? '') : undefined}
        />
      </div>

      {submitError && <p className="text-sm text-danger">{submitError}</p>}

      <Button
        type="submit"
        variant="primary"
        disabled={isSubmitting}
        loading={isSubmitting}
        loadingText="جارِ إنشاء الحساب..."
      >
        {t('auth:createAccount')}
      </Button>
    </form>
  )
}
