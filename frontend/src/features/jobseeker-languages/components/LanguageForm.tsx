import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  createJobSeekerLanguageSchema,
  type CreateJobSeekerLanguageFormValues,
} from '../schemas/jobSeekerLanguage.schema'
import { LANGUAGE_PROFICIENCY_LEVELS } from '../types/jobSeekerLanguage.types'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'

/** One language's 4-skill rating (خطوات التسجيل لطالب العمل.docx item 12) — shared between the
 * standalone "My Languages" page and the registration wizard's job-data step (staged locally
 * there, same pattern as DocumentsStageStep/CourseForm during registration). */
export function LanguageForm({
  isSubmitting,
  submitError,
  onSubmit,
  onCancel,
}: {
  isSubmitting: boolean
  submitError?: string
  onSubmit: (values: CreateJobSeekerLanguageFormValues) => void
  onCancel: () => void
}) {
  const { t } = useTranslation(['jobSeekerLanguages', 'validation'])
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateJobSeekerLanguageFormValues>({
    resolver: zodResolver(createJobSeekerLanguageSchema),
    defaultValues: {
      languageName: '',
      readingLevel: 'Good',
      writingLevel: 'Good',
      listeningLevel: 'Good',
      speakingLevel: 'Good',
    },
  })

  return (
    <form onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
      <Card className="flex flex-col gap-4">
        <TextInput
          id="languageName"
          label={t('jobSeekerLanguages:languageNameLabel')}
          error={errors.languageName ? t(errors.languageName.message ?? '') : undefined}
          {...register('languageName')}
        />

        <div className="grid grid-cols-2 gap-3">
          <Select id="readingLevel" label={t('jobSeekerLanguages:readingLevelLabel')} {...register('readingLevel')}>
            {LANGUAGE_PROFICIENCY_LEVELS.map((v) => (
              <option key={v} value={v}>
                {t(`jobSeekerLanguages:level.${v}`)}
              </option>
            ))}
          </Select>
          <Select id="writingLevel" label={t('jobSeekerLanguages:writingLevelLabel')} {...register('writingLevel')}>
            {LANGUAGE_PROFICIENCY_LEVELS.map((v) => (
              <option key={v} value={v}>
                {t(`jobSeekerLanguages:level.${v}`)}
              </option>
            ))}
          </Select>
          <Select id="listeningLevel" label={t('jobSeekerLanguages:listeningLevelLabel')} {...register('listeningLevel')}>
            {LANGUAGE_PROFICIENCY_LEVELS.map((v) => (
              <option key={v} value={v}>
                {t(`jobSeekerLanguages:level.${v}`)}
              </option>
            ))}
          </Select>
          <Select id="speakingLevel" label={t('jobSeekerLanguages:speakingLevelLabel')} {...register('speakingLevel')}>
            {LANGUAGE_PROFICIENCY_LEVELS.map((v) => (
              <option key={v} value={v}>
                {t(`jobSeekerLanguages:level.${v}`)}
              </option>
            ))}
          </Select>
        </div>

        {submitError && <p className="text-sm text-danger">{submitError}</p>}

        <div className="flex gap-2">
          <Button type="submit" variant="primary" disabled={isSubmitting} loading={isSubmitting} loadingText="جارِ الحفظ...">
            {t('jobSeekerLanguages:save')}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t('jobSeekerLanguages:cancel')}
          </Button>
        </div>
      </Card>
    </form>
  )
}
