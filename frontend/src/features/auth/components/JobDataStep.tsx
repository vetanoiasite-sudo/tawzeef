import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  jobSeekerJobDataSchema,
  type JobSeekerJobDataFormValues,
} from '../schemas/auth.schemas'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { LanguageForm, type CreateJobSeekerLanguageFormValues } from '@/features/jobseeker-languages'
import { CourseForm, type CreateJobSeekerCourseFormValues } from '@/features/jobseeker-courses'

export type StagedCourse = { values: CreateJobSeekerCourseFormValues; certificateFile: File | null }

/**
 * Registration wizard's "البيانات الوظيفية" step — the second half of what used to be one
 * "بيانات الحساب" step (PersonalDataStep's own doc comment). Languages and courses are
 * repeatable lists, staged locally here exactly like DocumentsStageStep's files — the account
 * doesn't exist yet, so they're only submitted for real (via their own APIs) right after
 * registration succeeds.
 *
 * `defaultValues`/`onBack` round-trip this step's own fields through the parent page's state —
 * same fix as PersonalDataStep's own doc comment, for the same reason.
 */
export function JobDataStep({
  defaultValues,
  isSubmitting,
  stagedLanguages,
  onAddLanguage,
  onRemoveLanguage,
  stagedCourses,
  onAddCourse,
  onRemoveCourse,
  onSubmit,
  onBack,
}: {
  defaultValues?: Partial<JobSeekerJobDataFormValues>
  isSubmitting: boolean
  stagedLanguages: CreateJobSeekerLanguageFormValues[]
  onAddLanguage: (values: CreateJobSeekerLanguageFormValues) => void
  onRemoveLanguage: (index: number) => void
  stagedCourses: StagedCourse[]
  onAddCourse: (values: CreateJobSeekerCourseFormValues, certificateFile: File | null) => void
  onRemoveCourse: (index: number) => void
  onSubmit: (values: JobSeekerJobDataFormValues) => void
  onBack: (currentValues: JobSeekerJobDataFormValues) => void
}) {
  const { t } = useTranslation(['auth', 'jobSeekerProfile', 'jobSeekerLanguages', 'jobSeekerCourses'])
  const {
    register,
    handleSubmit,
    watch,
    getValues,
    formState: { errors },
  } = useForm<JobSeekerJobDataFormValues>({
    resolver: zodResolver(jobSeekerJobDataSchema),
    defaultValues: {
      jobTitle: '',
      hasComputerSkills: false,
      computerSkillsDetail: '',
      careerLevel: '',
      detailedCareerLevel: '',
      ...defaultValues,
    },
  })
  const hasComputerSkills = watch('hasComputerSkills')

  const [showLanguageForm, setShowLanguageForm] = useState(false)
  const [showCourseForm, setShowCourseForm] = useState(false)

  return (
    // A plain <div>, not <form> — LanguageForm/CourseForm below each render their own <form>,
    // and nesting forms is invalid HTML (confirmed 2026-12-02: it broke out to a native GET
    // submit on nested-form's own submit, resetting the whole wizard back to step 1). The final
    // submit button calls handleSubmit directly instead of relying on a form element.
    <div className="flex flex-col gap-4">
      <TextInput
        id="jobTitle"
        type="text"
        label={t('jobSeekerProfile:jobTitleLabel')}
        error={errors.jobTitle ? t(errors.jobTitle.message ?? '') : undefined}
        {...register('jobTitle')}
      />

      <Select
        id="careerLevel"
        label={t('jobSeekerProfile:careerLevelLabel')}
        {...register('careerLevel')}
      >
        <option value="">—</option>
        {(['Student', 'Experienced', 'Manager', 'SeniorManagement', 'Unspecified'] as const).map((v) => (
          <option key={v} value={v}>
            {t(`jobSeekerProfile:careerLevel.${v}`)}
          </option>
        ))}
      </Select>

      <Select
        id="detailedCareerLevel"
        label={t('jobSeekerProfile:detailedCareerLevelLabel')}
        helperText={t('jobSeekerProfile:detailedCareerLevelHint')}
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

      <div className="flex flex-col gap-2">
        <label className="flex items-center gap-2 text-sm font-medium text-text">
          <input type="checkbox" className="size-4 accent-primary" {...register('hasComputerSkills')} />
          {t('jobSeekerProfile:hasComputerSkillsLabel')}
        </label>
        {hasComputerSkills && (
          <TextInput
            id="computerSkillsDetail"
            type="text"
            label={t('jobSeekerProfile:computerSkillsDetailLabel')}
            {...register('computerSkillsDetail')}
          />
        )}
      </div>

      <div className="flex flex-col gap-2 border-t border-border-primary pt-4">
        <span className="text-sm font-bold text-content-primary">{t('jobSeekerLanguages:sectionTitle')}</span>
        {stagedLanguages.map((lang, i) => (
          <Card key={i} className="flex items-center justify-between gap-2 py-2">
            <span className="text-sm text-text">{lang.languageName}</span>
            <Button type="button" variant="danger" size="sm" onClick={() => onRemoveLanguage(i)}>
              {t('jobSeekerLanguages:delete')}
            </Button>
          </Card>
        ))}
        {showLanguageForm ? (
          <LanguageForm
            isSubmitting={false}
            onSubmit={(values) => {
              onAddLanguage(values)
              setShowLanguageForm(false)
            }}
            onCancel={() => setShowLanguageForm(false)}
          />
        ) : (
          <Button type="button" variant="secondary" className="self-start" onClick={() => setShowLanguageForm(true)}>
            {t('jobSeekerLanguages:addNew')}
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-2 border-t border-border-primary pt-4">
        <span className="text-sm font-bold text-content-primary">{t('jobSeekerCourses:pageTitle')}</span>
        {stagedCourses.map((course, i) => (
          <Card key={i} className="flex items-center justify-between gap-2 py-2">
            <span className="text-sm text-text">{course.values.title}</span>
            <Button type="button" variant="danger" size="sm" onClick={() => onRemoveCourse(i)}>
              {t('jobSeekerCourses:delete')}
            </Button>
          </Card>
        ))}
        {showCourseForm ? (
          <CourseForm
            isSubmitting={false}
            onSubmit={(values, certificateFile) => {
              onAddCourse(values, certificateFile)
              setShowCourseForm(false)
            }}
            onCancel={() => setShowCourseForm(false)}
          />
        ) : (
          <Button type="button" variant="secondary" className="self-start" onClick={() => setShowCourseForm(true)}>
            {t('jobSeekerCourses:addNew')}
          </Button>
        )}
      </div>

      <div className="flex gap-2">
        <Button
          type="button"
          variant="primary"
          disabled={isSubmitting}
          loading={isSubmitting}
          loadingText="جارِ إنشاء الحساب..."
          onClick={() => void handleSubmit(onSubmit)()}
        >
          {t('auth:createAccount')}
        </Button>
        <Button type="button" variant="secondary" onClick={() => onBack(getValues())}>
          {t('auth:termsStepBack')}
        </Button>
      </div>
    </div>
  )
}
