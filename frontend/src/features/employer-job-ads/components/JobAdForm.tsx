import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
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
import { CategoryAutocomplete } from '@/features/job-categories'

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
  const approvedOffices = (offices ?? []).filter((o) => o.verificationStatus === 'Approved')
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
      experienceRequirement: ad?.experienceRequirement ?? '',
      workingHours: ad?.workingHours ?? '',
      address: ad?.address ?? '',
      category: ad?.category ?? '',
      suggestedCategoryId: ad?.suggestedCategoryId ?? '',
      governorate: ad?.governorate ?? '',
      city: ad?.city ?? '',
      employmentType: ad?.employmentType ?? '',
      salaryMin: ad?.salaryMin ?? '',
      salaryMax: ad?.salaryMax ?? '',
      vacancyCount: ad?.vacancyCount ?? 1,
      requiredCareerLevel: ad?.requiredCareerLevel ?? '',
      requiredDetailedCareerLevel: ad?.requiredDetailedCareerLevel ?? '',
      requiredComputerSkills: ad?.requiredComputerSkills ?? false,
    },
  })
  const category = watch('category')
  const suggestedCategoryId = watch('suggestedCategoryId')
  const officeId = watch('officeId')
  const jobAdvertisementPackageId = watch('jobAdvertisementPackageId')

  // The city picker cascades on the chosen governorate — confirmed 2026-12-02: previously "city"
  // was (confusingly) populated from the governorate list itself.
  const governorateName = watch('governorate')
  const selectedGovernorateId = governorates?.find((g) => g.name === governorateName)?.id
  const { data: cities } = useCities(selectedGovernorateId)
  const previousGovernorateNameRef = useRef(governorateName)
  useEffect(() => {
    if (previousGovernorateNameRef.current !== governorateName) {
      previousGovernorateNameRef.current = governorateName
      setValue('city', '', { shouldDirty: true })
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
  const activePackages = packages ?? []
  // Falls back to the first active package, computed at render time rather than synced via an
  // effect — same pattern CommercialAdForm (advertiser-dashboard) uses for its own package Select.
  const effectivePackageId = jobAdvertisementPackageId || activePackages[0]?.id || ''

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

        <CategoryAutocomplete
          id="category"
          label={t('employerJobAds:categoryLabel')}
          value={category}
          categoryId={suggestedCategoryId || null}
          onChange={(text, id) => {
            setValue('category', text)
            setValue('suggestedCategoryId', id ?? '')
          }}
          error={errors.category ? t(errors.category.message ?? '') : undefined}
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
          id="experienceRequirement"
          label={t('employerJobAds:experienceRequirementLabel')}
          {...register('experienceRequirement')}
        />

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

        <Select
          id="requiredCareerLevel"
          label={t('employerJobAds:requiredCareerLevelLabel')}
          error={errors.requiredCareerLevel ? t(errors.requiredCareerLevel.message ?? '') : undefined}
          {...register('requiredCareerLevel')}
        >
          <option value="">—</option>
          {(['Student', 'Experienced', 'Manager', 'SeniorManagement', 'Unspecified'] as const).map((v) => (
            <option key={v} value={v}>
              {t(`employerJobAds:requiredCareerLevel.${v}`)}
            </option>
          ))}
        </Select>

        <Select
          id="requiredDetailedCareerLevel"
          label={t('employerJobAds:requiredDetailedCareerLevelLabel')}
          error={
            errors.requiredDetailedCareerLevel
              ? t(errors.requiredDetailedCareerLevel.message ?? '')
              : undefined
          }
          {...register('requiredDetailedCareerLevel')}
        >
          <option value="">—</option>
          {(
            [
              'Intern',
              'Junior',
              'MidLevel',
              'Senior',
              'TeamLead',
              'SectionHead',
              'Manager',
              'Consultant',
            ] as const
          ).map((v) => (
            <option key={v} value={v}>
              {t(`employerJobAds:requiredDetailedCareerLevel.${v}`)}
            </option>
          ))}
        </Select>

        <div className="sm:col-span-2">
          <label className="flex items-center gap-2 text-sm font-medium text-text">
            <input type="checkbox" className="size-4 accent-primary" {...register('requiredComputerSkills')} />
            {t('employerJobAds:requiredComputerSkillsLabel')}
          </label>
        </div>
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
