import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  jobSeekerPersonalDataSchema,
  type JobSeekerPersonalDataFormValues,
} from '../schemas/auth.schemas'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import { OfficeMultiSelect } from '@/shared/ui/OfficeMultiSelect'
import { useGovernorates } from '@/features/governorates'
import { CvFillNotice, CvTextPanel, cvFormValues, cvSummary, pickCvValues, type CvRead } from '@/features/cv-reading'
import { useCities } from '@/features/cities'
import { useReapplySelectValue } from '@/shared/lib/useReapplySelectValue'
import { GENDERS } from '@/shared/lib/jobRequirements'
import { todayIso } from '@/shared/lib/jobSeekerRequiredFields'

/**
 * Registration wizard's "البيانات الشخصية" step (خطوات التسجيل لطالب العمل.docx, confirmed
 * 2026-12-02: step 5 "بيانات الحساب" split in two) — the account/security essentials (name,
 * national id, mobile, password, office choice) plus the doc's personal-attribute items (social
 * status, conscription, address). JobDataStep is the second half.
 *
 * `defaultValues`/`onBack` round-trip the form through the parent page's own state — confirmed
 * 2026-12-02: this step unmounts when the wizard moves to "البيانات الوظيفية" (or back to
 * "المستندات"), so without this every field typed here was silently lost on any back-and-forth,
 * not just the terms checkbox (same root cause as TermsStep's earlier fix). `onBack` is handed the
 * form's current values (via `getValues()`, not `onSubmit`'s validated output) so even a
 * half-filled, not-yet-valid draft survives leaving the step.
 */
/** CV readings already put into this step (the step remounts when the user goes back to it). */
const appliedCvResults = new WeakSet<CvRead>()

/** What a CV fills in this step. */
const PERSONAL_CV_KEYS = [
  'fullName',
  'mobileNumber',
  'dateOfBirth',
  'gender',
  'socialStatus',
  'conscriptionStatus',
  'conscriptionServiceRating',
  'conscriptionExemptionReason',
  'governorate',
  'city',
  'address',
] as const
/** What a CV fills in the next step ("البيانات الوظيفية") — listed here only for the notice. */
const JOB_CV_KEYS = [
  'jobTitle',
  'careerLevel',
  'educationLevel',
  'basicEducationStage',
  'intermediateEducationTrack',
  'postIntermediateType',
  'postIntermediateDetail',
  'facultyName',
  'specialization',
  'university',
  'graduationYear',
  'hasComputerSkills',
  'computerSkillsDetail',
  'skills',
  'careerSummary',
] as const

export function PersonalDataStep({
  email,
  defaultValues,
  isSubmitting,
  submitError,
  onSubmit,
  onDraftChange,
  passwordNotice,
  cv,
  onBack,
}: {
  /** Already verified in the earlier email-OTP step — shown read-only, not re-collected here. */
  email: string
  defaultValues?: Partial<JobSeekerPersonalDataFormValues>
  isSubmitting: boolean
  /** Confirmed 2026-12-02: the parent checks phone/national-ID availability before advancing to
      the next step (rather than only at the very last step's final submit) — this surfaces that
      check's conflict error (e.g. "هذا الرقم القومي مسجل بالفعل.") right here. */
  submitError?: string
  onSubmit: (values: JobSeekerPersonalDataFormValues) => void
  /** 2026-12-15: reports every change, for the wizard's browser draft. */
  onDraftChange?: (values: Partial<JobSeekerPersonalDataFormValues>) => void
  /** 2026-12-15: shown when the wizard came back from a reload — the password isn't kept. */
  passwordNotice?: string
  /** 2026-12-16: read the CV (OCR). 2026-12-17: it fills every field it finds here, replacing what
      was typed (the wizard page puts the job data, languages, courses and experiences in the next step). */
  cv?: {
    hasStagedCv: boolean
    reading: boolean
    error?: string
    result: CvRead | null
    onReadStaged: () => void
    onReadFile: (file: File) => void
  }
  onBack: (currentValues: JobSeekerPersonalDataFormValues) => void
}) {
  const { t } = useTranslation(['auth', 'jobSeekerProfile', 'jobRequirements', 'validation'])
  const { data: governorates } = useGovernorates()
  const {
    register,
    handleSubmit,
    watch,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<JobSeekerPersonalDataFormValues>({
    resolver: zodResolver(jobSeekerPersonalDataSchema),
    defaultValues: {
      fullName: '',
      nationalId: '',
      mobileNumber: '',
      password: '',
      confirmPassword: '',
      officeIds: [],
      allOffices: false,
      governorate: '',
      city: '',
      address: '',
      dateOfBirth: '',
      gender: '',
      socialStatus: '',
      conscriptionStatus: '',
      conscriptionServiceRating: '',
      conscriptionExemptionReason: '',
      ...defaultValues,
    },
  })
  // 2026-12-15 (UX review): every change goes up to the wizard so its browser draft
  // (lib/registrationDraft.ts) keeps half-typed fields across a reload; the page drops the
  // password fields before saving.
  useEffect(() => {
    if (!onDraftChange) return
    const subscription = watch((values) => onDraftChange(values as Partial<JobSeekerPersonalDataFormValues>))
    return () => subscription.unsubscribe()
  }, [watch, onDraftChange])
  const cvResult = cv?.result ?? null
  const cvInputRef = useRef<HTMLInputElement>(null)

  const officeIds = watch('officeIds')
  const allOffices = watch('allOffices')
  const conscriptionStatus = watch('conscriptionStatus')
  const gender = watch('gender')

  function handleGenderChange(next: 'Male' | 'Female') {
    setValue('gender', next, { shouldValidate: true, shouldDirty: true })
    if (next === 'Female') {
      setValue('conscriptionStatus', '')
      setValue('conscriptionServiceRating', '')
      setValue('conscriptionExemptionReason', '')
    }
  }

  // Same cascade pattern as every other governorate+city pair in this app (jobseeker-profile's
  // own ProfileCompletionForm doc comment).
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

  // 2026-12-17 (product owner): a new CV reading puts in every field it found — replacing what was
  // there — once; the person reviews and edits. Fields it didn't find keep what was typed.
  useEffect(() => {
    // Once per reading — coming back to this step must not undo what was edited after it.
    if (!cvResult || appliedCvResults.has(cvResult)) return
    appliedCvResults.add(cvResult)
    const v = pickCvValues(cvFormValues(cvResult), PERSONAL_CV_KEYS)
    const opts = { shouldDirty: true, shouldValidate: true }
    const set = (key: keyof JobSeekerPersonalDataFormValues, value: unknown) => setValue(key, value as never, opts)
    for (const key of ['fullName', 'mobileNumber', 'dateOfBirth', 'socialStatus', 'address'] as const)
      if (v[key] !== undefined) set(key, v[key])
    if (v.gender) handleGenderChange(v.gender)
    if ((v.gender ?? getValues('gender')) !== 'Female')
      for (const key of ['conscriptionStatus', 'conscriptionServiceRating', 'conscriptionExemptionReason'] as const)
        if (v[key] !== undefined) set(key, v[key])
    if (v.governorate) {
      const sameGovernorate = getValues('governorate') === v.governorate
      // Marked as already seen, so the governorate→city reset above doesn't wipe the CV's city.
      previousGovernorateNameRef.current = v.governorate
      set('governorate', v.governorate)
      if (v.city) set('city', v.city)
      else if (!sameGovernorate) set('city', '')
    }
    // Only on a new reading — not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cvResult])

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="flex flex-col gap-4">
      {passwordNotice && (
        <p role="status" className="rounded-200 border border-brand/30 bg-brand-soft/40 px-4 py-3 text-sm font-medium text-content-primary">
          {passwordNotice}
        </p>
      )}
      {cv && (
        <div className="flex flex-col gap-3 rounded-300 border border-brand/30 bg-brand-soft/30 p-4">
          <p className="font-bold text-content-primary">{t('auth:cvCardTitle')}</p>
          {!cv.result && (
            <>
              <p className="text-sm text-content-secondary">
                {cv.hasStagedCv ? t('auth:cvCardHintStaged') : t('auth:cvCardHintUpload')}
              </p>
              <input
                ref={cvInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  e.target.value = ''
                  if (file) cv.onReadFile(file)
                }}
              />
              <Button
                type="button"
                variant="secondary"
                className="self-start"
                loading={cv.reading}
                loadingText={t('auth:cvCardReading')}
                onClick={() => (cv.hasStagedCv ? cv.onReadStaged() : cvInputRef.current?.click())}
              >
                {cv.hasStagedCv ? t('auth:cvCardReadStaged') : t('auth:cvCardUpload')}
              </Button>
            </>
          )}
          {cv.error && <p className="text-sm text-danger">{cv.error}</p>}
          {cv.result && (
            <CvFillNotice
              summary={cvSummary(cv.result, [...PERSONAL_CV_KEYS, ...JOB_CV_KEYS])}
              note={JOB_CV_KEYS.some((k) => cvFormValues(cv.result!)[k] !== undefined) ||
                cv.result.languages.length + cv.result.experiences.length + cv.result.courses.length > 0
                ? t('auth:cvNextStepNote')
                : undefined}
            />
          )}
          {cv.result && <CvTextPanel text={cv.result.text} />}
        </div>
      )}
      <TextInput
        id="confirmedEmail"
        type="email"
        dir="ltr"
        label={t('auth:emailLabel')}
        value={email}
        disabled
        readOnly
      />

      <div>
        <TextInput
          id="fullName"
          type="text"
          autoComplete="name"
          label={t('auth:fullNameLabel')}
          error={errors.fullName ? t(errors.fullName.message ?? '') : undefined}
          {...register('fullName')}
        />
        <p className="mt-1 text-xs text-content-tertiary">{t('auth:fullNameArabicHint')}</p>
      </div>

      <TextInput
        id="nationalId"
        type="text"
        dir="ltr"
        inputMode="numeric"
        maxLength={14}
        autoComplete="off"
        placeholder={t('auth:nationalIdPlaceholder')}
        label={t('auth:nationalIdLabel')}
        error={errors.nationalId ? t(errors.nationalId.message ?? '') : undefined}
        {...register('nationalId')}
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Select
          id="governorate"
          label={t('jobSeekerProfile:governorateLabel')}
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
          label={t('jobSeekerProfile:cityLabel')}
          disabled={!selectedGovernorateId}
          error={errors.city ? t(errors.city.message ?? '') : undefined}
          {...register('city')}
        >
          <option value="">—</option>
          {(cities ?? []).map((c) => (
            <option key={c.id} value={c.name}>
              {c.name}
            </option>
          ))}
        </Select>
      </div>

      <TextInput
        id="address"
        type="text"
        autoComplete="street-address"
        label={t('jobSeekerProfile:addressLabel')}
        placeholder={t('jobSeekerProfile:addressPlaceholder')}
        error={errors.address ? t(errors.address.message ?? '') : undefined}
        {...register('address')}
      />

      <div className="flex flex-col gap-1.5">
        <span className="text-[14px] font-bold text-content-primary">{t('jobRequirements:genderLabel')}</span>
        <div className="flex gap-4">
          {GENDERS.map((v) => (
            <label key={v} className="flex items-center gap-2 text-sm font-medium text-text">
              <input
                type="radio"
                name="gender"
                className="size-4 accent-primary"
                checked={gender === v}
                onChange={() => handleGenderChange(v)}
              />
              {t(`jobRequirements:gender.${v}`)}
            </label>
          ))}
        </div>
        {errors.gender && (
          <p className="text-[12px] font-medium text-danger">{t(errors.gender.message ?? '')}</p>
        )}
      </div>

      <TextInput
        id="dateOfBirth"
        type="date"
        max={todayIso()}
        label={t('jobSeekerProfile:dateOfBirthLabel')}
        error={errors.dateOfBirth ? t(errors.dateOfBirth.message ?? '') : undefined}
        {...register('dateOfBirth')}
      />

      <Select
        id="socialStatus"
        label={t('jobSeekerProfile:socialStatusLabel')}
        error={errors.socialStatus ? t(errors.socialStatus.message ?? '') : undefined}
        {...register('socialStatus')}
      >
        <option value="">—</option>
        {(['Single', 'Married', 'MarriedWithDependents'] as const).map((v) => (
          <option key={v} value={v}>
            {t(`jobSeekerProfile:socialStatus.${v}`)}
          </option>
        ))}
      </Select>

      {gender === 'Male' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            id="conscriptionStatus"
            label={t('jobSeekerProfile:conscriptionStatusLabel')}
            error={errors.conscriptionStatus ? t(errors.conscriptionStatus.message ?? '') : undefined}
            {...register('conscriptionStatus')}
          >
            <option value="">—</option>
            {(['Completed', 'Exempted', 'Deferred'] as const).map((v) => (
              <option key={v} value={v}>
                {t(`jobSeekerProfile:conscriptionStatus.${v}`)}
              </option>
            ))}
          </Select>

          {conscriptionStatus === 'Completed' && (
            <Select
              id="conscriptionServiceRating"
              label={t('jobSeekerProfile:conscriptionServiceRatingLabel')}
              error={errors.conscriptionServiceRating ? t(errors.conscriptionServiceRating.message ?? '') : undefined}
              {...register('conscriptionServiceRating')}
            >
              <option value="">—</option>
              {(['Acceptable', 'Good', 'VeryGood', 'Excellent'] as const).map((v) => (
                <option key={v} value={v}>
                  {t(`jobSeekerProfile:conscriptionServiceRating.${v}`)}
                </option>
              ))}
            </Select>
          )}

          {conscriptionStatus === 'Exempted' && (
            <TextInput
              id="conscriptionExemptionReason"
              type="text"
              label={t('jobSeekerProfile:conscriptionExemptionReasonLabel')}
              error={errors.conscriptionExemptionReason ? t(errors.conscriptionExemptionReason.message ?? '') : undefined}
              {...register('conscriptionExemptionReason')}
            />
          )}
        </div>
      )}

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

      <div className="flex gap-2">
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          {t('auth:continueAction')}
        </Button>
        <Button type="button" variant="secondary" onClick={() => onBack(getValues())}>
          {t('auth:termsStepBack')}
        </Button>
      </div>
    </form>
  )
}
