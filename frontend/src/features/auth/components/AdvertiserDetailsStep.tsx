import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { advertiserDetailsSchema, type AdvertiserDetailsFormValues } from '../schemas/auth.schemas'
import { TextInput } from '@/shared/ui/TextInput'
import { Button } from '@/shared/ui/Button'
import { OfficeMultiSelect } from '@/shared/ui/OfficeMultiSelect'

export function AdvertiserDetailsStep({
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
  onSubmit: (values: AdvertiserDetailsFormValues) => void
  /** 2026-12-15: reports every change, for the wizard's browser draft. */
  onDraftChange?: (values: Partial<AdvertiserDetailsFormValues>) => void
  /** 2026-12-15: restored from the wizard's browser draft (no password). */
  defaultValues?: Partial<AdvertiserDetailsFormValues>
}) {
  const { t } = useTranslation(['auth', 'validation'])
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AdvertiserDetailsFormValues>({
    resolver: zodResolver(advertiserDetailsSchema),
    defaultValues: {
      displayName: '',
      representativeName: '',
      mobileNumber: '',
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
      onDraftChange(values as Partial<AdvertiserDetailsFormValues>),
    )
    return () => subscription.unsubscribe()
  }, [watch, onDraftChange])
  const officeIds = watch('officeIds')
  const allOffices = watch('allOffices')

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
        id="displayName"
        type="text"
        label={t('auth:advertiserDisplayNameLabel')}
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
