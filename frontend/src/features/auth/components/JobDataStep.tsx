import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { CvTextPanel, StagedListsEditor, hasIncompleteItems, type StagedCourse } from '@/features/cv-reading'
import {
  jobSeekerJobDataSchema,
  type JobSeekerJobDataFormValues,
} from '../schemas/auth.schemas'
import { TextArea, TextInput } from '@/shared/ui/TextInput'
import { MissingItemsDialog } from '@/shared/ui/MissingItemsDialog'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import type { CreateJobSeekerLanguageFormValues } from '@/features/jobseeker-languages'
import type { CreateJobSeekerExperienceFormValues } from '@/features/jobseeker-experiences'
import { useJobTitleOptions } from '@/features/job-titles'
import { useJobCategories } from '@/features/job-categories'
import { getYearOptions } from '@/shared/lib/yearOptions'
import { useReapplySelectValue } from '@/shared/lib/useReapplySelectValue'
import { ENGINEERING_CATEGORY_NAME } from '@/shared/lib/jobRequirements'

export type { StagedCourse }

/**
 * Registration wizard's "البيانات الوظيفية" step — the second half of what used to be one
 * "بيانات الحساب" step (PersonalDataStep's own doc comment). Languages, courses and experiences
 * are repeatable lists, staged locally here exactly like DocumentsStageStep's files — the account
 * doesn't exist yet, so they're only submitted for real (via their own APIs) right after
 * registration succeeds.
 *
 * `defaultValues`/`onBack` round-trip this step's own fields through the parent page's state —
 * same fix as PersonalDataStep's own doc comment, for the same reason.
 */
export function JobDataStep({
  defaultValues,
  isSubmitting,
  submitError,
  stagedLanguages,
  onLanguagesChange,
  stagedCourses,
  onCoursesChange,
  stagedExperiences,
  onExperiencesChange,
  onSubmit,
  onDraftChange,
  onBack,
  cvText,
}: {
  defaultValues?: Partial<JobSeekerJobDataFormValues>
  isSubmitting: boolean
  /** The final registerJobSeeker call's error (e.g. 409 duplicate phone/email/national ID) —
      confirmed 2026-12-02: this step had no way to surface it at all, so a failed submit (the
      account was NOT created) silently did nothing and the user had no idea what went wrong. */
  submitError?: string
  /** 2026-12-17: each list is edited as a whole (add / edit / remove — StagedListsEditor), since
      items read from a CV may need completing before the account is made. */
  stagedLanguages: CreateJobSeekerLanguageFormValues[]
  onLanguagesChange: (next: CreateJobSeekerLanguageFormValues[]) => void
  stagedCourses: StagedCourse[]
  onCoursesChange: (next: StagedCourse[]) => void
  stagedExperiences: CreateJobSeekerExperienceFormValues[]
  onExperiencesChange: (next: CreateJobSeekerExperienceFormValues[]) => void
  onSubmit: (values: JobSeekerJobDataFormValues) => void
  /** 2026-12-15: reports every change, for the wizard's browser draft. */
  onDraftChange?: (values: Partial<JobSeekerJobDataFormValues>) => void
  onBack: (currentValues: JobSeekerJobDataFormValues) => void
  /** 2026-12-16: the CV text read in the personal-data step, to copy from what wasn't filled. */
  cvText?: string
}) {
  const { t } = useTranslation([
    'auth',
    'jobSeekerProfile',
    'jobSeekerLanguages',
    'jobSeekerCourses',
    'jobSeekerExperiences',
    'cvReading',
  ])
  const {
    register,
    handleSubmit,
    watch,
    getValues,
    setValue,
    formState: { errors },
  } = useForm<JobSeekerJobDataFormValues>({
    resolver: zodResolver(jobSeekerJobDataSchema),
    defaultValues: {
      jobTitleCategoryId: '',
      isEngineeringCategory: false,
      jobTitle: '',
      skills: '',
      careerSummary: '',
      hasComputerSkills: false,
      computerSkillsDetail: '',
      careerLevel: '',
      detailedCareerLevel: '',
      educationLevel: '',
      basicEducationStage: '',
      intermediateEducationTrack: '',
      postIntermediateType: '',
      postIntermediateDetail: '',
      facultyName: '',
      specialization: '',
      university: '',
      graduationYear: '',
      ...defaultValues,
    },
  })
  // 2026-12-15 (UX review): every change goes up to the wizard so its browser draft
  // (lib/registrationDraft.ts) keeps half-typed fields across a reload; the page drops the
  // password fields before saving.
  useEffect(() => {
    if (!onDraftChange) return
    const subscription = watch((values) => onDraftChange(values as Partial<JobSeekerJobDataFormValues>))
    return () => subscription.unsubscribe()
  }, [watch, onDraftChange])
  const hasComputerSkills = watch('hasComputerSkills')
  const educationLevel = watch('educationLevel')
  const postIntermediateType = watch('postIntermediateType')

  const { data: jobTitleCategories } = useJobCategories()
  const jobTitleCategoryId = watch('jobTitleCategoryId')
  const currentJobTitle = watch('jobTitle')
  const { data: jobTitleOptions } = useJobTitleOptions(jobTitleCategoryId || undefined)
  const selectedCategory = jobTitleCategories?.find((c) => c.id === jobTitleCategoryId)
  const isEngineeringCategory = selectedCategory?.name === ENGINEERING_CATEGORY_NAME
  // The schema needs this to require the detailed level only when it's shown.
  useEffect(() => {
    setValue('isEngineeringCategory', isEngineeringCategory)
  }, [isEngineeringCategory, setValue])

  const previousJobTitleCategoryIdRef = useRef(jobTitleCategoryId)
  // Confirmed 2026-12-02 (ProfileCompletionForm's own copy of this fix): `watch('jobTitleCategoryId')`
  // can still report '' on this effect's very first run even when defaultValues (e.g. restoring
  // jobDataDraft after a "back") already pre-selected it — without this mount guard, that first
  // run looked like a real category change and wiped the restored jobTitle right back out.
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
      const nowSelected = jobTitleCategories?.find((c) => c.id === jobTitleCategoryId)
      if (nowSelected?.name !== ENGINEERING_CATEGORY_NAME) {
        setValue('detailedCareerLevel', '')
      }
    }
  }, [jobTitleCategoryId, jobTitleCategories, setValue])

  // Async <option>s (e.g. restoring jobDataDraft after a "back") — re-show the saved value once
  // they load (useReapplySelectValue's doc).
  useReapplySelectValue('jobTitleCategoryId', jobTitleCategories, getValues, setValue)
  useReapplySelectValue('jobTitle', jobTitleOptions, getValues, setValue)

  const [listsError, setListsError] = useState<string | undefined>()

  // 2026-12-08: the optional items still empty — the job seeker is warned before finishing, and
  // can go back or finish anyway (and add them later from the profile).
  const [pendingFinish, setPendingFinish] = useState<{ values: JobSeekerJobDataFormValues; missing: string[] } | null>(null)
  function handleFinish(values: JobSeekerJobDataFormValues) {
    // An item read from a CV may still miss something its form requires — it would fail to save.
    if (hasIncompleteItems({ languages: stagedLanguages, courses: stagedCourses, experiences: stagedExperiences })) {
      setListsError(t('cvReading:incompleteBlock'))
      return
    }
    setListsError(undefined)
    const missing = [
      !values.skills?.trim() && t('jobSeekerProfile:optionalItem.skills'),
      !values.careerSummary?.trim() && t('jobSeekerProfile:optionalItem.careerSummary'),
      stagedLanguages.length === 0 && t('jobSeekerProfile:optionalItem.languages'),
      stagedExperiences.length === 0 && t('jobSeekerProfile:optionalItem.experiences'),
      stagedCourses.length === 0 && t('jobSeekerProfile:optionalItem.courses'),
    ].filter((x): x is string => !!x)
    if (missing.length > 0) setPendingFinish({ values, missing })
    else onSubmit(values)
  }
  const err = (key: keyof JobSeekerJobDataFormValues) => {
    const e = errors[key]
    return e ? t(e.message ?? '') : undefined
  }

  return (
    // A plain <div>, not <form> — LanguageForm/CourseForm/ExperienceForm below each render their
    // own <form>, and nesting forms is invalid HTML (confirmed 2026-12-02: it broke out to a
    // native GET submit on nested-form's own submit, resetting the whole wizard back to step 1).
    // The final submit button calls handleSubmit directly instead of relying on a form element.
    <div className="flex flex-col gap-4">
      {cvText && <CvTextPanel text={cvText} />}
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
          {...register('jobTitle')}
        >
          <option value="">—</option>
          {(jobTitleOptions ?? []).map((o) => (
            <option key={o.id} value={o.name}>
              {o.name}
            </option>
          ))}
        </Select>
      </div>

      <Select
        id="careerLevel"
        label={t('jobSeekerProfile:careerLevelLabel')}
        error={err('careerLevel')}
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
        <Select
          id="detailedCareerLevel"
          label={t('jobSeekerProfile:detailedCareerLevelLabel')}
          helperText={t('jobSeekerProfile:detailedCareerLevelHint')}
          error={err('detailedCareerLevel')}
          {...register('detailedCareerLevel')}
        >
          <option value="">—</option>
          {(
            ['Intern', 'Junior', 'MidLevel', 'Senior', 'TeamLead', 'SectionHead', 'Manager', 'Consultant'] as const
          ).map((v) => (
            <option key={v} value={v}>
              {t(`jobSeekerProfile:detailedCareerLevel.${v}`)}
            </option>
          ))}
        </Select>
      )}

      {/* Education section (item 9) — conditional sub-fields mirror conscriptionStatus's own
       * watch()-driven pattern in PersonalDataStep. */}
      <div className="flex flex-col gap-4 border-t border-border-primary pt-4">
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

      <div className="flex flex-col gap-2">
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
            {...register('computerSkillsDetail')}
          />
        )}
      </div>

      <div className="flex flex-col gap-4 border-t border-border-primary pt-4">
        <TextArea
          id="skills"
          rows={2}
          label={`${t('jobSeekerProfile:skillsLabel')} ${t('jobSeekerProfile:optionalSuffix')}`}
          placeholder={t('jobSeekerProfile:skillsPlaceholder')}
          error={err('skills')}
          {...register('skills')}
        />
        <TextArea
          id="careerSummary"
          rows={3}
          label={`${t('jobSeekerProfile:careerSummaryLabel')} ${t('jobSeekerProfile:optionalSuffix')}`}
          placeholder={t('jobSeekerProfile:careerSummaryPlaceholder')}
          error={err('careerSummary')}
          {...register('careerSummary')}
        />
      </div>

      <StagedListsEditor
        languages={stagedLanguages}
        onLanguagesChange={onLanguagesChange}
        courses={stagedCourses}
        onCoursesChange={onCoursesChange}
        experiences={stagedExperiences}
        onExperiencesChange={onExperiencesChange}
        allowAdd
      />

      {listsError && <p className="text-sm text-danger">{listsError}</p>}
      {submitError && <p className="text-sm text-danger">{submitError}</p>}

      <div className="flex gap-2">
        <Button
          type="button"
          variant="primary"
          disabled={isSubmitting}
          loading={isSubmitting}
          loadingText="جارِ إنشاء الحساب..."
          onClick={() => void handleSubmit(handleFinish)()}
        >
          {t('auth:createAccount')}
        </Button>
        <Button type="button" variant="secondary" onClick={() => onBack(getValues())}>
          {t('auth:termsStepBack')}
        </Button>
      </div>

      {pendingFinish && (
        <MissingItemsDialog
          title={t('jobSeekerProfile:missingOptionalTitle')}
          body={t('jobSeekerProfile:missingOptionalBody')}
          items={pendingFinish.missing}
          confirmLabel={t('jobSeekerProfile:missingOptionalContinueRegister')}
          cancelLabel={t('jobSeekerProfile:missingOptionalGoBack')}
          onConfirm={() => {
            const { values } = pendingFinish
            setPendingFinish(null)
            onSubmit(values)
          }}
          onCancel={() => setPendingFinish(null)}
        />
      )}
    </div>
  )
}
