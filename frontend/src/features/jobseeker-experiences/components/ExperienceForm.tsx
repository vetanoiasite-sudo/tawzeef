import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  createJobSeekerExperienceSchema,
  type CreateJobSeekerExperienceFormValues,
} from '../schemas/jobSeekerExperience.schema'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { TextInput, TextArea } from '@/shared/ui/TextInput'

/** A past employer's own job title (free text) — not the seeker's own categorized job title
 * (job-titles feature's category->option cascade), so this stays a plain TextInput. */
export function ExperienceForm({
  initialValues,
  isSubmitting,
  submitError,
  onSubmit,
  onCancel,
}: {
  /** Set when editing a saved experience (2026-12-16: the list only had "delete" before). */
  initialValues?: CreateJobSeekerExperienceFormValues
  isSubmitting: boolean
  submitError?: string
  onSubmit: (values: CreateJobSeekerExperienceFormValues) => void
  onCancel: () => void
}) {
  const { t } = useTranslation(['jobSeekerExperiences', 'validation'])
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CreateJobSeekerExperienceFormValues>({
    resolver: zodResolver(createJobSeekerExperienceSchema),
    defaultValues: initialValues ?? {
      companyName: '',
      jobTitle: '',
      responsibilities: '',
      startDate: '',
      isCurrent: false,
      endDate: '',
    },
  })
  const isCurrent = watch('isCurrent')
  const maxDate = new Date().toISOString().slice(0, 10)

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
      <Card className="flex flex-col gap-4">
        <TextInput
          id="companyName"
          label={t('jobSeekerExperiences:companyNameLabel')}
          error={errors.companyName ? t(errors.companyName.message ?? '') : undefined}
          {...register('companyName')}
        />

        <TextInput
          id="experienceJobTitle"
          label={t('jobSeekerExperiences:jobTitleLabel')}
          error={errors.jobTitle ? t(errors.jobTitle.message ?? '') : undefined}
          {...register('jobTitle')}
        />

        <TextArea
          id="responsibilities"
          rows={3}
          label={t('jobSeekerExperiences:responsibilitiesLabel')}
          error={errors.responsibilities ? t(errors.responsibilities.message ?? '') : undefined}
          {...register('responsibilities')}
        />

        <label className="flex items-center gap-2 text-sm text-content-primary">
          <input type="checkbox" className="size-4 accent-brand" {...register('isCurrent')} />
          {t('jobSeekerExperiences:isCurrentLabel')}
        </label>

        <div className="grid grid-cols-2 gap-3">
          <TextInput
            id="startDate"
            type="date"
            max={maxDate}
            label={t('jobSeekerExperiences:startDateLabel')}
            error={errors.startDate ? t(errors.startDate.message ?? '') : undefined}
            {...register('startDate')}
          />
          {!isCurrent && (
            <TextInput
              id="endDate"
              type="date"
              max={maxDate}
              label={t('jobSeekerExperiences:endDateLabel')}
              error={errors.endDate ? t(errors.endDate.message ?? '') : undefined}
              {...register('endDate')}
            />
          )}
        </div>

        {submitError && <p className="text-sm text-danger">{submitError}</p>}

        <div className="flex gap-2">
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            loading={isSubmitting}
            loadingText="جارِ الحفظ..."
          >
            {t('jobSeekerExperiences:save')}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t('jobSeekerExperiences:cancel')}
          </Button>
        </div>
      </Card>
    </form>
  )
}
