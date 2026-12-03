import { zodResolver } from '@hookform/resolvers/zod'
import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { jobAdFormSchema, type JobAdFormValues } from '../schemas/jobAd.schema'
import type { JobAdDetail } from '../types/employerJobAds.types'
import { useActiveJobAdPackages } from '../api/employerJobAds.queries'
import { useMyEmployerOffices } from '@/features/employer-profile/api/employerProfile.queries'
import { TextInput, TextArea } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import { useGovernorates } from '@/features/governorates'
import { useCities } from '@/features/cities'
import { useReapplySelectValue } from '@/shared/lib/useReapplySelectValue'
import { toJobRequirementsValue, type JobRequirementsValue } from '@/shared/lib/jobRequirements'
import { JobRequirementsSection } from './JobRequirementsSection'

export function JobAdForm({
  ad,
  isSubmitting,
  submitError,
  onSubmit,
}: {
  ad?: JobAdDetail
  isSubmitting: boolean
  submitError?: string
  onSubmit: (values: JobAdFormValues) => void
}) {
  const { t } = useTranslation(['employerJobAds', 'validation'])
  const { data: governorates } = useGovernorates()
  const { data: offices } = useMyEmployerOffices()
  // Approved AND cooperation active — the backend refuses ads at an office that stopped
  // cooperating (2026-12-03), so such an office isn't offered at all.
  const approvedOffices = (offices ?? []).filter(
    (o) => o.verificationStatus === 'Approved' && o.cooperationStatus === 'Active',
  )
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    formState: { errors },
  } = useForm<z.input<typeof jobAdFormSchema>, unknown, JobAdFormValues>({
    resolver: zodResolver(jobAdFormSchema),
    defaultValues: {
      officeId: ad?.officeId ?? '',
      jobAdvertisementPackageId: ad?.package?.id ?? '',
      title: ad?.title ?? '',
      description: ad?.description ?? '',
      workingHours: ad?.workingHours ?? '',
      address: ad?.address ?? '',
      governorate: ad?.governorate ?? '',
      city: ad?.city ?? '',
      employmentType: ad?.employmentType ?? '',
      salaryMin: ad?.salaryMin ?? '',
      salaryMax: ad?.salaryMax ?? '',
      vacancyCount: ad?.vacancyCount ?? 1,
      ...toJobRequirementsValue(ad),
    },
  })
  const officeId = watch('officeId')
  const jobAdvertisementPackageId = watch('jobAdvertisementPackageId')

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

  // Auto-select the employer's only Approved office once it loads — on create only, and only
  // while nothing has been chosen yet (never overrides an explicit pick or an existing ad's fixed
  // office).
  useEffect(() => {
    const onlyOffice = approvedOffices.length === 1 ? approvedOffices[0] : undefined
    if (ad || !onlyOffice) return
    if (getValues('officeId')) return
    setValue('officeId', onlyOffice.officeId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [approvedOffices.length])

  const { data: packages } = useActiveJobAdPackages(officeId || '')
  const isPackageLocked = !!ad?.publishedAt
  // A published ad keeps its own package even if the office deactivated it since — it must
  // still appear (and stay selected) in the locked picker.
  const lockedPackage = isPackageLocked ? ad?.package : undefined
  const activePackages = useMemo(
    () => [
      ...(lockedPackage && !(packages ?? []).some((p) => p.id === lockedPackage.id) ? [lockedPackage] : []),
      ...(packages ?? []),
    ],
    [lockedPackage, packages],
  )
  // Falls back to the first active package, computed at render time rather than synced via an
  // effect — same pattern CommercialAdForm (advertiser-dashboard) uses for its own package Select.
  const effectivePackageId = jobAdvertisementPackageId || activePackages[0]?.id || ''

  // The Select above shows effectivePackageId, but zod validates the form's own value — without
  // syncing the fallback in, an untouched (visibly selected) package failed "مطلوب" on save.
  useEffect(() => {
    const first = activePackages[0]
    if (!first) return
    const current = getValues('jobAdvertisementPackageId')
    if (!current || !activePackages.some((p) => p.id === current)) {
      setValue('jobAdvertisementPackageId', first.id, { shouldValidate: true })
    }
  }, [activePackages, getValues, setValue])

  const requirements: JobRequirementsValue = {
    categoryId: watch('categoryId'),
    requiredJobTitle: watch('requiredJobTitle'),
    requiredCareerLevel: watch('requiredCareerLevel'),
    requiredDetailedCareerLevel: watch('requiredDetailedCareerLevel'),
    requiredComputerSkills: watch('requiredComputerSkills'),
    requiredEducationLevel: watch('requiredEducationLevel'),
    requiredMinYearsOfExperience: watch('requiredMinYearsOfExperience'),
    requiredConscription: watch('requiredConscription'),
    requiredLanguages: watch('requiredLanguages'),
  }
  const handleRequirementsChange = useCallback(
    (next: JobRequirementsValue) => {
      for (const key of Object.keys(next) as (keyof JobRequirementsValue)[]) {
        if (next[key] !== getValues(key)) {
          setValue(key, next[key] as never, { shouldDirty: true, shouldValidate: key === 'categoryId' })
        }
      }
    },
    [getValues, setValue],
  )

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {!ad && (
          <Select
            id="officeId"
            label={t('employerJobAds:officeLabel', { defaultValue: 'مكتب التوظيف' })}
            className="sm:col-span-2"
            error={errors.officeId ? t(errors.officeId.message ?? '') : undefined}
            {...register('officeId')}
          >
            <option value="" disabled>
              {t('employerJobAds:officePlaceholder', { defaultValue: 'اختر مكتب التوظيف' })}
            </option>
            {approvedOffices.map((office) => (
              <option key={office.officeId} value={office.officeId}>
                {office.city ? `${office.officeName} — ${office.city}` : office.officeName}
              </option>
            ))}
          </Select>
        )}

        {officeId &&
          (activePackages.length === 0 ? (
            <p className="text-sm text-danger sm:col-span-2">
              {t('employerJobAds:noActivePackages')}
            </p>
          ) : (
            <Select
              id="jobAdvertisementPackageId"
              label={t('employerJobAds:packageLabel')}
              className="sm:col-span-2"
              error={errors.jobAdvertisementPackageId ? t(errors.jobAdvertisementPackageId.message ?? '') : undefined}
              value={effectivePackageId}
              onChange={(e) => setValue('jobAdvertisementPackageId', e.target.value)}
              // Locked once the ad has been published (backend refuses the change too — the
              // payment is recorded against this package).
              disabled={isPackageLocked}
              helperText={isPackageLocked ? t('employerJobAds:packageLockedHint') : undefined}
            >
              {activePackages.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.name} — {pkg.price} {pkg.currency} {t('employerJobAds:packagePriceSuffix', { days: pkg.durationDays })}
                </option>
              ))}
            </Select>
          ))}

        <TextInput
          id="title"
          label={t('employerJobAds:titleLabel')}
          className="sm:col-span-2"
          error={errors.title ? t(errors.title.message ?? '') : undefined}
          {...register('title')}
        />

        <TextArea
          id="description"
          label={t('employerJobAds:descriptionLabel')}
          rows={4}
          className="sm:col-span-2"
          error={errors.description ? t(errors.description.message ?? '') : undefined}
          {...register('description')}
        />

        {/* Real lookup tables (api/governorates, api/cities), not free text — a typed value here
         *  can never silently fail to match a search. City cascades on the chosen governorate. */}
        <Select id="governorate" label={t('employerJobAds:governorateLabel')} {...register('governorate')}>
          <option value="">—</option>
          {(governorates ?? []).map((g) => (
            <option key={g.id} value={g.name}>
              {g.name}
            </option>
          ))}
        </Select>

        <Select
          id="city"
          label={t('employerJobAds:cityLabel')}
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

        <Select
          id="employmentType"
          label={t('employerJobAds:employmentTypeLabel')}
          {...register('employmentType')}
        >
          <option value="">—</option>
          <option value="FullTime">{t('employerJobAds:employmentType.FullTime')}</option>
          <option value="PartTime">{t('employerJobAds:employmentType.PartTime')}</option>
          <option value="Contract">{t('employerJobAds:employmentType.Contract')}</option>
        </Select>

        <TextInput
          id="workingHours"
          label={t('employerJobAds:workingHoursLabel')}
          {...register('workingHours')}
        />

        <TextInput
          id="address"
          label={t('employerJobAds:addressLabel')}
          className="sm:col-span-2"
          {...register('address')}
        />

        <TextInput
          id="salaryMin"
          type="number"
          label={t('employerJobAds:salaryMinLabel')}
          {...register('salaryMin')}
        />

        <TextInput
          id="salaryMax"
          type="number"
          label={t('employerJobAds:salaryMaxLabel')}
          {...register('salaryMax')}
        />

        <TextInput
          id="vacancyCount"
          type="number"
          min={1}
          label={t('employerJobAds:vacancyCountLabel')}
          error={errors.vacancyCount ? t(errors.vacancyCount.message ?? '') : undefined}
          {...register('vacancyCount')}
        />

        <JobRequirementsSection
          className="sm:col-span-2"
          idPrefix="jobAd"
          value={requirements}
          onChange={handleRequirementsChange}
          categoryError={errors.categoryId ? t(errors.categoryId.message ?? '') : undefined}
        />
      </div>

      {submitError && <p className="text-sm text-danger">{submitError}</p>}

      <Button
        type="submit"
        variant="primary"
        disabled={isSubmitting}
        loading={isSubmitting}
        loadingText="جارِ الحفظ..."
        className="self-start"
      >
        {t('employerJobAds:save')}
      </Button>
    </form>
  )
}
