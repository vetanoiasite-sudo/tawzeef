import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  jobSeekerProfileFormSchema,
  type JobSeekerProfileFormValues,
} from '../schemas/jobSeekerProfile.schema'
import type { JobSeekerProfile } from '../types/jobSeekerProfile.types'
import { TextInput, TextArea } from '@/shared/ui/TextInput'
import { MissingItemsDialog } from '@/shared/ui/MissingItemsDialog'
import { useJobSeekerSubject } from '@/shared/jobSeekerSubject'
import {
  CvReaderCard,
  StagedListsEditor,
  cvCourses,
  cvExperiences,
  cvFormValues,
  cvLanguages,
  cvSummary,
  hasIncompleteItems,
  mergeByKey,
  mergeLanguages,
  pendingCv,
  pickCvValues,
  useReadCvForDataEntry,
  type CvRead,
  type StagedCourse,
} from '@/features/cv-reading'
import { useCreateLanguage, type CreateJobSeekerLanguageFormValues } from '@/features/jobseeker-languages'
import { useCreateCourse } from '@/features/jobseeker-courses'
import {
  toExperiencePayload,
  useCreateExperience,
  type CreateJobSeekerExperienceFormValues,
} from '@/features/jobseeker-experiences'
import { useToast } from '@/shared/ui/useToast'
import { ApiError } from '@/shared/api/types'
import { todayIso } from '@/shared/lib/jobSeekerRequiredFields'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import { useGovernorates } from '@/features/governorates'
import { useCities } from '@/features/cities'
import { useJobTitleOptions, useResolveJobTitleCategory } from '@/features/job-titles'
import { useJobCategories } from '@/features/job-categories'
import { getYearOptions } from '@/shared/lib/yearOptions'
import { useReapplySelectValue } from '@/shared/lib/useReapplySelectValue'
import { ENGINEERING_CATEGORY_NAME, GENDERS } from '@/shared/lib/jobRequirements'

/** What a worker's CV fills in this form (data entry). */
const PROFILE_CV_KEYS = [
  'email',
  'dateOfBirth',
  'gender',
  'socialStatus',
  'conscriptionStatus',
  'conscriptionServiceRating',
  'conscriptionExemptionReason',
  'governorate',
  'city',
  'address',
  'jobTitleCategoryId',
  'jobTitle',
  'careerLevel',
  'yearsOfExperience',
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

export function ProfileCompletionForm({
  profile,
  isSubmitting,
  submitError,
  cvSuggestions,
  onSubmit,
}: {
  profile: JobSeekerProfile
  isSubmitting: boolean
  submitError?: string
  /** Right after a Cv upload returns suggestions — pre-fills jobTitle/yearsOfExperience only when
   * those fields are currently empty, and shows a hint the job seeker can review/edit before
   * saving. Never written to the server by this component itself. */
  cvSuggestions?: { jobTitle?: string | null; yearsOfExperience?: number | null }
  /** `afterSave` (2026-12-17): adds the CV's languages / courses / experiences — the page calls it
      once the profile itself saved (this form closes right then, so it can't wait for that itself). */
  onSubmit: (values: JobSeekerProfileFormValues, afterSave?: () => void) => void
}) {
  const { t } = useTranslation(['jobSeekerProfile', 'jobRequirements', 'validation'])
  const { data: governorates } = useGovernorates()
  // Office data entry edits a worker through this same form — a worker may have no email.
  const workerId = useJobSeekerSubject().workerId
  const isOfficeEntered = workerId !== null
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    trigger,
    watch,
    formState: { errors, isDirty },
  } = useForm<JobSeekerProfileFormValues>({
    resolver: zodResolver(jobSeekerProfileFormSchema),
    defaultValues: {
      isOfficeEntered,
      isEngineeringCategory: false,
      email: profile.email ?? '',
      address: profile.address ?? '',
      governorate: profile.governorate ?? '',
      city: profile.city ?? '',
      dateOfBirth: profile.dateOfBirth ?? '',
      gender: profile.gender ?? '',
      education: profile.education ?? '',
      yearsOfExperience: profile.yearsOfExperience?.toString() ?? '',
      skills: profile.skills ?? '',
      careerSummary: profile.careerSummary ?? '',
      // Confirmed 2026-12-02: the job-title category and "desired category" are now the exact
      // same JobCategory row (the two taxonomies merged — JobTitleOption.cs's own doc comment),
      // so a saved desiredCategoryId correctly pre-selects this cascade on load instead of
      // leaving it (and the jobTitle select that depends on it) blank.
      jobTitleCategoryId: profile.desiredCategoryId ?? '',
      jobTitle: profile.jobTitle ?? '',
      socialStatus: profile.socialStatus ?? '',
      conscriptionStatus: profile.conscriptionStatus ?? '',
      conscriptionServiceRating: profile.conscriptionServiceRating ?? '',
      conscriptionExemptionReason: profile.conscriptionExemptionReason ?? '',
      hasComputerSkills: profile.hasComputerSkills,
      computerSkillsDetail: profile.computerSkillsDetail ?? '',
      careerLevel: profile.careerLevel ?? '',
      detailedCareerLevel: profile.detailedCareerLevel ?? '',
      educationLevel: profile.educationLevel ?? '',
      basicEducationStage: profile.basicEducationStage ?? '',
      intermediateEducationTrack: profile.intermediateEducationTrack ?? '',
      postIntermediateType: profile.postIntermediateType ?? '',
      postIntermediateDetail: profile.postIntermediateDetail ?? '',
      facultyName: profile.facultyName ?? '',
      specialization: profile.specialization ?? '',
      university: profile.university ?? '',
      graduationYear: profile.graduationYear?.toString() ?? '',
    },
  })

  const conscriptionStatus = watch('conscriptionStatus')
  const gender = watch('gender')
  const hasComputerSkills = watch('hasComputerSkills')
  const educationLevel = watch('educationLevel')
  const postIntermediateType = watch('postIntermediateType')

  // Same category->title cascade as JobDataStep's own copy — jobTitleCategoryId is UI-only state
  // (see the shared ENGINEERING_CATEGORY_NAME), so when an existing profile
  // already has a saved jobTitle string, there's no way to know which category it came from; the
  // category Select stays unset and currentJobTitleHint below shows the saved value as plain text
  // until the job seeker re-picks a category/title to change it (pragmatic UX call, confirmed in
  // this feature's own build notes).
  const { data: jobTitleCategories } = useJobCategories()
  const jobTitleCategoryId = watch('jobTitleCategoryId')
  const currentJobTitle = watch('jobTitle')
  const { data: jobTitleOptions } = useJobTitleOptions(jobTitleCategoryId || undefined)
  const selectedJobTitleCategory = jobTitleCategories?.find((c) => c.id === jobTitleCategoryId)
  const isEngineeringCategory = selectedJobTitleCategory?.name === ENGINEERING_CATEGORY_NAME
  // The schema needs this to require the detailed level only when it's shown.
  useEffect(() => {
    setValue('isEngineeringCategory', isEngineeringCategory)
  }, [isEngineeringCategory, setValue])

  // 2026-12-08: an older profile (or a just-created worker) may miss required fields — mark them
  // right away when the form opens, instead of only after pressing save.
  useEffect(() => {
    void trigger()
  }, [trigger])

  // Skills / summary left empty → warn before saving (both optional).
  const [pendingSave, setPendingSave] = useState<{ values: JobSeekerProfileFormValues; missing: string[] } | null>(null)
  function handleSave(values: JobSeekerProfileFormValues) {
    // A CV language/course/experience still missing something would fail to save.
    if (hasIncompleteItems({ languages: cvLangs, courses: cvCourseItems, experiences: cvExps })) {
      setCvListsError(t('cvReading:incompleteBlock'))
      return
    }
    setCvListsError(undefined)
    const missing = [
      !values.skills.trim() && t('jobSeekerProfile:optionalItem.skills'),
      !values.careerSummary.trim() && t('jobSeekerProfile:optionalItem.careerSummary'),
    ].filter((x): x is string => !!x)
    if (missing.length > 0) setPendingSave({ values, missing })
    else onSubmit(values, cvListsSaver())
  }
  const err = (key: keyof JobSeekerProfileFormValues) => {
    const e = errors[key]
    return e ? t(e.message ?? '') : undefined
  }

  /** A CV's job title / city, put back after the reset for their category / governorate. */
  const cvTitleAfterResetRef = useRef<{ parent: string; value: string } | null>(null)
  const cvCityAfterResetRef = useRef<{ parent: string; value: string } | null>(null)
  const previousJobTitleCategoryIdRef = useRef(jobTitleCategoryId)
  // Confirmed 2026-12-02: `watch('jobTitleCategoryId')` can still report '' on this effect's very
  // first run even though defaultValues (profile.desiredCategoryId) already pre-selected it —
  // without this mount guard, that first run looked like a real category change and wiped the
  // saved jobTitle right back out, the same bug this whole prefill was meant to fix.
  const isFirstJobTitleCategoryRunRef = useRef(true)
  useEffect(() => {
    if (isFirstJobTitleCategoryRunRef.current) {
      isFirstJobTitleCategoryRunRef.current = false
      previousJobTitleCategoryIdRef.current = jobTitleCategoryId
      return
    }
    if (previousJobTitleCategoryIdRef.current !== jobTitleCategoryId) {
      previousJobTitleCategoryIdRef.current = jobTitleCategoryId
      setValue('jobTitle', '', { shouldValidate: true, shouldDirty: true })
      const cvTitle = cvTitleAfterResetRef.current
      if (cvTitle && cvTitle.parent === jobTitleCategoryId) {
        setValue('jobTitle', cvTitle.value, { shouldValidate: true, shouldDirty: true })
        cvTitleAfterResetRef.current = null
      }
      const nowSelected = jobTitleCategories?.find((c) => c.id === jobTitleCategoryId)
      if (nowSelected?.name !== ENGINEERING_CATEGORY_NAME) {
        setValue('detailedCareerLevel', '')
      }
    }
  }, [jobTitleCategoryId, jobTitleCategories, setValue])

  // Confirmed 2026-12-02: a profile saved before this cascade existed has a plain free-text
  // jobTitle and no desiredCategoryId to prefill from — try to resolve its category by exact name
  // match instead of always falling back to the "pick it again" hint below.
  const { data: resolvedCategoryId } = useResolveJobTitleCategory(
    !jobTitleCategoryId && profile.jobTitle ? profile.jobTitle : undefined,
  )
  const hasAppliedResolvedCategoryRef = useRef(false)
  useEffect(() => {
    if (hasAppliedResolvedCategoryRef.current || !resolvedCategoryId || jobTitleCategoryId) return
    hasAppliedResolvedCategoryRef.current = true
    // Pre-mark this as the "previous" value so the reset-effect above doesn't treat this as a
    // real category change and wipe the very jobTitle we're trying to re-link.
    previousJobTitleCategoryIdRef.current = resolvedCategoryId
    setValue('jobTitleCategoryId', resolvedCategoryId)
  }, [resolvedCategoryId, jobTitleCategoryId, setValue])

  // Async <option>s — re-show the saved value once they load (useReapplySelectValue's doc).
  useReapplySelectValue('jobTitleCategoryId', jobTitleCategories, getValues, setValue)
  useReapplySelectValue('jobTitle', jobTitleOptions, getValues, setValue)

  // A title saved before the fixed list existed (or no longer in it) has no <option> — show it as
  // its own option so the select displays what will actually be saved instead of "—" (confirmed
  // 2026-12-03: titles stay list-only; this old value stays selectable until the seeker changes it).
  const isTitleMissingFromOptions =
    !!currentJobTitle && !!jobTitleOptions && !jobTitleOptions.some((o) => o.name === currentJobTitle)

  // The city picker cascades on the chosen governorate — confirmed 2026-12-02: previously "city"
  // was (confusingly) populated from the governorate list itself; now it's a real city/markaz list
  // scoped to whichever governorate is selected (shared/features/cities).
  const governorateName = watch('governorate')
  const selectedGovernorateId = governorates?.find((g) => g.name === governorateName)?.id
  const { data: cities } = useCities(selectedGovernorateId)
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
      const cvCity = cvCityAfterResetRef.current
      if (cvCity && cvCity.parent === governorateName) {
        setValue('city', cvCity.value, { shouldDirty: true, shouldValidate: true })
        cvCityAfterResetRef.current = null
      }
    }
  }, [governorateName, setValue])

  const [suggestedFields, setSuggestedFields] = useState<Set<'jobTitle' | 'yearsOfExperience'>>(new Set())

  useEffect(() => {
    if (!cvSuggestions) return
    const nextSuggested = new Set<'jobTitle' | 'yearsOfExperience'>()

    // Job titles are list-only (confirmed 2026-12-03) — a CV's free-text guess is applied only
    // when it's exactly one of the currently selected category's titles.
    if (
      cvSuggestions.jobTitle &&
      getValues('jobTitle') === '' &&
      jobTitleOptions?.some((o) => o.name === cvSuggestions.jobTitle)
    ) {
      setValue('jobTitle', cvSuggestions.jobTitle, { shouldDirty: true })
      nextSuggested.add('jobTitle')
    }
    if (cvSuggestions.yearsOfExperience != null && getValues('yearsOfExperience') === '') {
      setValue('yearsOfExperience', String(cvSuggestions.yearsOfExperience))
      nextSuggested.add('yearsOfExperience')
    }

    if (nextSuggested.size > 0) setSuggestedFields(nextSuggested)
    // Only react to a new cvSuggestions object identity (a fresh upload) — not to getValues/setValue.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cvSuggestions])

  // 2026-12-16 (data entry only): read the worker's CV (OCR). 2026-12-17 (product owner): every
  // field it finds replaces what's in the form; its languages / courses / experiences are held
  // below the form (editable) and added to the worker when the profile is saved. A CV already
  // read while creating the worker is used first.
  const toast = useToast()
  const readCv = useReadCvForDataEntry()
  const createLanguage = useCreateLanguage()
  const createCourse = useCreateCourse()
  const createExperience = useCreateExperience()
  const [cvResult, setCvResult] = useState<CvRead | null>(null)
  const [cvLangs, setCvLangs] = useState<CreateJobSeekerLanguageFormValues[]>([])
  const [cvCourseItems, setCvCourseItems] = useState<StagedCourse[]>([])
  const [cvExps, setCvExps] = useState<CreateJobSeekerExperienceFormValues[]>([])
  const [cvListsError, setCvListsError] = useState<string | undefined>()
  const hasCvLists = cvLangs.length + cvCourseItems.length + cvExps.length > 0
  function applyCv(result: CvRead) {
    setCvResult(result)
    const v = pickCvValues(cvFormValues(result), PROFILE_CV_KEYS)
    const opts = { shouldDirty: true, shouldValidate: true }
    const set = (key: keyof JobSeekerProfileFormValues, value: unknown) => setValue(key, value as never, opts)
    for (const key of PROFILE_CV_KEYS) {
      if (v[key] === undefined) continue
      if (key === 'governorate' || key === 'city' || key === 'jobTitleCategoryId' || key === 'jobTitle') continue
      if (key.startsWith('conscription') && (v.gender ?? getValues('gender')) === 'Female') continue
      set(key, v[key])
    }
    if (v.gender === 'Female') {
      set('conscriptionStatus', '')
      set('conscriptionServiceRating', '')
      set('conscriptionExemptionReason', '')
    }
    // The governorate→city and category→title resets above run after these values land (and run
    // twice when the page opens with a CV read on the new-worker page) — so the CV's city / title
    // wait in a ref and go back in right after the reset for that governorate / category.
    if (v.governorate) {
      const sameGovernorate = getValues('governorate') === v.governorate
      set('governorate', v.governorate)
      if (v.city) set('city', v.city)
      else if (!sameGovernorate) set('city', '')
      cvCityAfterResetRef.current = v.city && !sameGovernorate ? { parent: v.governorate, value: v.city } : null
    }
    if (v.jobTitleCategoryId && v.jobTitle) {
      const sameCategory = getValues('jobTitleCategoryId') === v.jobTitleCategoryId
      set('jobTitleCategoryId', v.jobTitleCategoryId)
      set('jobTitle', v.jobTitle)
      cvTitleAfterResetRef.current = sameCategory ? null : { parent: v.jobTitleCategoryId, value: v.jobTitle }
    }
    setCvLangs((prev) => mergeLanguages(prev, cvLanguages(result)))
    setCvExps((prev) => mergeByKey(prev, cvExperiences(result), (e) => `${e.companyName}|${e.jobTitle}|${e.startDate}`))
    setCvCourseItems((prev) =>
      mergeByKey(prev, cvCourses(result).map((values) => ({ values, certificateFile: null })), (c) => c.values.title.trim()),
    )
  }

  /** The lists as they are now, to add once the profile saved — none when there's nothing to add. */
  function cvListsSaver() {
    if (!hasCvLists) return undefined
    const lists = { languages: cvLangs, courses: cvCourseItems, experiences: cvExps }
    return () => void saveCvLists(lists)
  }

  /** After the profile saved: add the CV's lists to the worker, one by one; say what didn't go. */
  async function saveCvLists({
    languages: cvLangs,
    courses: cvCourseItems,
    experiences: cvExps,
  }: {
    languages: CreateJobSeekerLanguageFormValues[]
    courses: StagedCourse[]
    experiences: CreateJobSeekerExperienceFormValues[]
  }) {
    const failed: string[] = []
    let added = 0
    for (const language of cvLangs) {
      try {
        await createLanguage.mutateAsync(language)
        added++
      } catch {
        failed.push(language.languageCode === 'Other' ? language.otherLanguageName : t(`jobRequirements:language.${language.languageCode}`))
      }
    }
    for (const course of cvCourseItems) {
      try {
        await createCourse.mutateAsync({
          title: course.values.title,
          institution: course.values.institution,
          whatLearned: course.values.whatLearned || undefined,
          kind: course.values.kind,
          achievedMonth: course.values.achievedMonth ? Number(course.values.achievedMonth) : undefined,
          achievedYear: course.values.achievedYear ? Number(course.values.achievedYear) : undefined,
          grade: course.values.grade || undefined,
        })
        added++
      } catch {
        failed.push(course.values.title)
      }
    }
    for (const experience of cvExps) {
      try {
        await createExperience.mutateAsync(toExperiencePayload(experience))
        added++
      } catch {
        failed.push(`${experience.companyName} — ${experience.jobTitle}`)
      }
    }
    if (added > 0) toast.success(t('cvReading:workerListsSaved', { count: added }))
    if (failed.length > 0) toast.error(t('cvReading:workerListsFailed', { items: failed.join('، ') }))
  }
  useEffect(() => {
    if (!workerId) return
    const pending = pendingCv.peek(workerId)
    if (pending) {
      pendingCv.drop(workerId)
      applyCv(pending)
    }
    // Once, when the form opens for this worker.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workerId])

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
    <div className="flex flex-col gap-4">
      {isOfficeEntered && (
        <CvReaderCard
          hint={t('cvReading:workerHint')}
          reading={readCv.isPending}
          error={readCv.error instanceof ApiError ? readCv.error.messages.join(' ') : undefined}
          result={cvResult}
          summary={cvResult ? cvSummary(cvResult, PROFILE_CV_KEYS) : null}
          onFile={(file) => readCv.mutate(file, { onSuccess: applyCv })}
        />
      )}
      {/* Outside the <form>: these lists' own forms can't be nested inside it. */}
      {isOfficeEntered && hasCvLists && (
        <div className="flex flex-col gap-2 rounded-300 border border-brand/30 p-4">
          <p className="font-bold text-content-primary">{t('cvReading:workerListsTitle')}</p>
          <p className="text-sm text-content-secondary">{t('cvReading:workerListsHint')}</p>
          <StagedListsEditor
            languages={cvLangs}
            onLanguagesChange={setCvLangs}
            courses={cvCourseItems}
            onCoursesChange={setCvCourseItems}
            experiences={cvExps}
            onExperiencesChange={setCvExps}
            hideEmpty
          />
          {cvListsError && <p className="text-sm text-danger">{cvListsError}</p>}
        </div>
      )}
    <form onSubmit={(e) => void handleSubmit(handleSave)(e)} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextInput
          id="email"
          type="email"
          label={
            isOfficeEntered
              ? `${t('jobSeekerProfile:emailLabel')} ${t('jobSeekerProfile:optionalSuffix')}`
              : t('jobSeekerProfile:emailLabel')
          }
          error={errors.email ? t(errors.email.message ?? '') : undefined}
          {...register('email')}
        />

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

        <div className="sm:col-span-2">
          <TextInput
            id="address"
            type="text"
            label={t('jobSeekerProfile:addressLabel')}
            placeholder={t('jobSeekerProfile:addressPlaceholder')}
            error={errors.address ? t(errors.address.message ?? '') : undefined}
            {...register('address')}
          />
        </div>

        <TextInput
          id="dateOfBirth"
          type="date"
          max={todayIso()}
          label={t('jobSeekerProfile:dateOfBirthLabel')}
          error={err('dateOfBirth')}
          {...register('dateOfBirth')}
        />

        <div>
          <Select
            id="yearsOfExperience"
            label={t('jobSeekerProfile:yearsOfExperienceLabel')}
            error={errors.yearsOfExperience ? t(errors.yearsOfExperience.message ?? '') : undefined}
            {...register('yearsOfExperience', {
              onChange: () =>
                setSuggestedFields((prev) => {
                  if (!prev.has('yearsOfExperience')) return prev
                  const next = new Set(prev)
                  next.delete('yearsOfExperience')
                  return next
                }),
            })}
          >
            <option value="">—</option>
            {Array.from({ length: 41 }, (_, i) => i).map((y) => (
              <option key={y} value={String(y)}>
                {y}
              </option>
            ))}
          </Select>
          {suggestedFields.has('yearsOfExperience') && (
            <p className="mt-1 text-xs text-brand">{t('jobSeekerProfile:cvSuggestionHint')}</p>
          )}
        </div>

        <div className="sm:col-span-2 flex flex-col gap-2">
          {currentJobTitle && !jobTitleCategoryId && (
            <p className="text-xs text-content-tertiary">
              {t('jobSeekerProfile:currentJobTitleHint', { jobTitle: currentJobTitle })}
            </p>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              id="jobTitleCategoryId"
              label={t('jobSeekerProfile:jobTitleCategoryLabel')}
              error={err('jobTitleCategoryId')}
              {...register('jobTitleCategoryId')}
            >
              <option value="">—</option>
              {(jobTitleCategories ?? []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>

            <Select
              id="jobTitle"
              label={t('jobSeekerProfile:jobTitleLabel')}
              disabled={!jobTitleCategoryId}
              error={errors.jobTitle ? t(errors.jobTitle.message ?? '') : undefined}
              {...register('jobTitle', {
                onChange: () =>
                  setSuggestedFields((prev) => {
                    if (!prev.has('jobTitle')) return prev
                    const next = new Set(prev)
                    next.delete('jobTitle')
                    return next
                  }),
              })}
            >
              <option value="">—</option>
              {isTitleMissingFromOptions && <option value={currentJobTitle}>{currentJobTitle}</option>}
              {(jobTitleOptions ?? []).map((o) => (
                <option key={o.id} value={o.name}>
                  {o.name}
                </option>
              ))}
            </Select>
          </div>
          {suggestedFields.has('jobTitle') && (
            <p className="mt-1 text-xs text-brand">{t('jobSeekerProfile:cvSuggestionHint')}</p>
          )}
        </div>

        <div className="sm:col-span-2 grid grid-cols-1 gap-4 border-t border-border-primary pt-4 sm:grid-cols-2">
          <Select
            id="educationLevel"
            label={t('jobSeekerProfile:educationLevelLabel')}
            error={err('educationLevel')}
              {...register('educationLevel')}
          >
            <option value="">—</option>
            {(['Basic', 'Intermediate', 'PostIntermediate', 'Higher', 'Postgraduate'] as const).map((v) => (
              <option key={v} value={v}>
                {t(`jobSeekerProfile:educationLevel.${v}`)}
              </option>
            ))}
          </Select>

          {educationLevel === 'Basic' && (
            <Select
              id="basicEducationStage"
              label={t('jobSeekerProfile:basicEducationStageLabel')}
              error={err('basicEducationStage')}
              {...register('basicEducationStage')}
            >
              <option value="">—</option>
              {(['Primary', 'Preparatory', 'Secondary'] as const).map((v) => (
                <option key={v} value={v}>
                  {t(`jobSeekerProfile:basicEducationStage.${v}`)}
                </option>
              ))}
            </Select>
          )}

          {educationLevel === 'Intermediate' && (
            <Select
              id="intermediateEducationTrack"
              label={t('jobSeekerProfile:intermediateEducationTrackLabel')}
              error={err('intermediateEducationTrack')}
              {...register('intermediateEducationTrack')}
            >
              <option value="">—</option>
              {(['Industrial', 'Commercial', 'Agricultural', 'Hotel'] as const).map((v) => (
                <option key={v} value={v}>
                  {t(`jobSeekerProfile:intermediateEducationTrack.${v}`)}
                </option>
              ))}
            </Select>
          )}

          {educationLevel === 'PostIntermediate' && (
            <>
              <Select
                id="postIntermediateType"
                label={t('jobSeekerProfile:postIntermediateTypeLabel')}
                error={err('postIntermediateType')}
              {...register('postIntermediateType')}
              >
                <option value="">—</option>
                {(['Diploma5Years', 'InstituteOrCollege2Years'] as const).map((v) => (
                  <option key={v} value={v}>
                    {t(`jobSeekerProfile:postIntermediateType.${v}`)}
                  </option>
                ))}
              </Select>
              <TextInput
                id="postIntermediateDetail"
                type="text"
                label={
                  postIntermediateType === 'InstituteOrCollege2Years'
                    ? t('jobSeekerProfile:postIntermediateDetailInstituteLabel')
                    : t('jobSeekerProfile:postIntermediateDetailDiplomaLabel')
                }
                error={err('postIntermediateDetail')}
              {...register('postIntermediateDetail')}
              />
            </>
          )}

          {(educationLevel === 'Higher' || educationLevel === 'Postgraduate') && (
            <>
              <TextInput
                id="facultyName"
                type="text"
                label={t('jobSeekerProfile:facultyNameLabel')}
                error={err('facultyName')}
              {...register('facultyName')}
              />
              <TextInput
                id="specialization"
                type="text"
                label={t('jobSeekerProfile:specializationLabel')}
                error={err('specialization')}
              {...register('specialization')}
              />
              <TextInput
                id="university"
                type="text"
                label={t('jobSeekerProfile:universityLabel')}
                error={err('university')}
              {...register('university')}
              />
              <Select
                id="graduationYear"
                label={t('jobSeekerProfile:graduationYearLabel')}
                error={errors.graduationYear ? t(errors.graduationYear.message ?? '') : undefined}
                {...register('graduationYear')}
              >
                <option value="">—</option>
                {getYearOptions().map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </Select>
            </>
          )}
        </div>

        <div className="sm:col-span-2">
          <TextArea
            id="skills"
            rows={2}
            label={`${t('jobSeekerProfile:skillsLabel')} ${t('jobSeekerProfile:optionalSuffix')}`}
            placeholder={t('jobSeekerProfile:skillsPlaceholder')}
            error={errors.skills ? t(errors.skills.message ?? '') : undefined}
            {...register('skills')}
          />
        </div>

        <div className="sm:col-span-2">
          <TextArea
            id="careerSummary"
            rows={3}
            label={`${t('jobSeekerProfile:careerSummaryLabel')} ${t('jobSeekerProfile:optionalSuffix')}`}
            placeholder={t('jobSeekerProfile:careerSummaryPlaceholder')}
            error={errors.careerSummary ? t(errors.careerSummary.message ?? '') : undefined}
            {...register('careerSummary')}
          />
        </div>

        <div className="sm:col-span-2 flex flex-col gap-1.5">
          <span className="text-[14px] font-bold text-content-primary">{t('jobRequirements:genderLabel')}</span>
          <div className="flex gap-4">
            {GENDERS.map((v) => (
              <label key={v} className="flex items-center gap-2 text-sm font-medium text-text">
                <input
                  type="radio"
                  name="gender"
                  className="size-4 accent-primary"
                  checked={gender === v}
                  onChange={() => {
                    setValue('gender', v, { shouldDirty: true, shouldValidate: true })
                    if (v === 'Female') {
                      setValue('conscriptionStatus', '')
                      setValue('conscriptionServiceRating', '')
                      setValue('conscriptionExemptionReason', '')
                    }
                  }}
                />
                {t(`jobRequirements:gender.${v}`)}
              </label>
            ))}
          </div>
          {errors.gender && <p className="text-[12px] font-medium text-danger">{t(errors.gender.message ?? '')}</p>}
        </div>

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

        <Select
          id="careerLevel"
          label={t('jobSeekerProfile:careerLevelLabel')}
          error={errors.careerLevel ? t(errors.careerLevel.message ?? '') : undefined}
          {...register('careerLevel')}
        >
          <option value="">—</option>
          {(['Student', 'Experienced', 'Manager', 'SeniorManagement', 'Unspecified'] as const).map((v) => (
            <option key={v} value={v}>
              {t(`jobSeekerProfile:careerLevel.${v}`)}
            </option>
          ))}
        </Select>

        {isEngineeringCategory && (
          <div className="sm:col-span-2">
            <Select
              id="detailedCareerLevel"
              label={t('jobSeekerProfile:detailedCareerLevelLabel')}
              helperText={t('jobSeekerProfile:detailedCareerLevelHint')}
              error={errors.detailedCareerLevel ? t(errors.detailedCareerLevel.message ?? '') : undefined}
              {...register('detailedCareerLevel')}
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
                  {t(`jobSeekerProfile:detailedCareerLevel.${v}`)}
                </option>
              ))}
            </Select>
          </div>
        )}

        {gender === 'Male' && (
          <div>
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
          </div>
        )}

        {gender === 'Male' && conscriptionStatus === 'Completed' && (
          <Select
            id="conscriptionServiceRating"
            label={t('jobSeekerProfile:conscriptionServiceRatingLabel')}
            error={
              errors.conscriptionServiceRating
                ? t(errors.conscriptionServiceRating.message ?? '')
                : undefined
            }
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

        {gender === 'Male' && conscriptionStatus === 'Exempted' && (
          <TextInput
            id="conscriptionExemptionReason"
            type="text"
            label={t('jobSeekerProfile:conscriptionExemptionReasonLabel')}
            error={
              errors.conscriptionExemptionReason
                ? t(errors.conscriptionExemptionReason.message ?? '')
                : undefined
            }
            {...register('conscriptionExemptionReason')}
          />
        )}

        <div className="sm:col-span-2 flex flex-col gap-2">
          <span className="text-[14px] font-bold text-content-primary">
            {t('jobSeekerProfile:hasComputerSkillsLabel')}
          </span>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm font-medium text-text">
              <input
                type="radio"
                name="hasComputerSkills"
                className="size-4 accent-primary"
                checked={hasComputerSkills === true}
                onChange={() => setValue('hasComputerSkills', true, { shouldDirty: true })}
              />
              {t('jobSeekerProfile:hasComputerSkillsYes')}
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-text">
              <input
                type="radio"
                name="hasComputerSkills"
                className="size-4 accent-primary"
                checked={hasComputerSkills === false}
                onChange={() => {
                  setValue('hasComputerSkills', false, { shouldDirty: true })
                  setValue('computerSkillsDetail', '')
                }}
              />
              {t('jobSeekerProfile:hasComputerSkillsNo')}
            </label>
          </div>
          {hasComputerSkills && (
            <TextInput
              id="computerSkillsDetail"
              type="text"
              label={t('jobSeekerProfile:computerSkillsDetailLabel')}
              error={
                errors.computerSkillsDetail ? t(errors.computerSkillsDetail.message ?? '') : undefined
              }
              {...register('computerSkillsDetail')}
            />
          )}
        </div>
      </div>

      {submitError && <p className="text-sm text-danger">{submitError}</p>}

      <Button
        type="submit"
        disabled={isSubmitting || (!isDirty && !hasCvLists)}
        loading={isSubmitting}
        loadingText="جارِ الحفظ..."
        className="self-start"
      >
        {t('jobSeekerProfile:save')}
      </Button>

      {pendingSave && (
        <MissingItemsDialog
          title={t('jobSeekerProfile:missingOptionalTitle')}
          body={t('jobSeekerProfile:missingOptionalBody')}
          items={pendingSave.missing}
          confirmLabel={t('jobSeekerProfile:missingOptionalContinueSave')}
          cancelLabel={t('jobSeekerProfile:missingOptionalGoBack')}
          onConfirm={() => {
            const { values } = pendingSave
            setPendingSave(null)
            onSubmit(values, cvListsSaver())
          }}
          onCancel={() => setPendingSave(null)}
        />
      )}
    </form>
    </div>
  )
}
