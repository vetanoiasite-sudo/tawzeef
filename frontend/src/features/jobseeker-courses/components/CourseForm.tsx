import { zodResolver } from '@hookform/resolvers/zod'
import { useRef, useState, type ChangeEvent } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  createJobSeekerCourseSchema,
  type CreateJobSeekerCourseFormValues,
} from '../schemas/jobSeekerCourse.schema'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { TextInput, TextArea } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { getYearOptions } from '@/shared/lib/yearOptions'

export function CourseForm({
  initialValues,
  existingCertificateName,
  isSubmitting,
  submitError,
  onSubmit,
  onCancel,
}: {
  /** Set when editing a saved course (2026-12-16: the list only had "delete" before). Its
   * certificate stays as is unless a new file is picked here. */
  initialValues?: CreateJobSeekerCourseFormValues
  /** The certificate already saved on the course being edited, shown until a new one is picked. */
  existingCertificateName?: string | null
  isSubmitting: boolean
  submitError?: string
  /** The certificate file (if the user picked one) goes along with the same submit — no separate
   * step needed to attach it (confirmed 2026-11-25 user report: it used to be add-course first,
   * then a second action to upload the certificate). */
  onSubmit: (values: CreateJobSeekerCourseFormValues, certificateFile: File | null) => void
  onCancel: () => void
}) {
  const { t } = useTranslation(['jobSeekerCourses', 'validation'])
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CreateJobSeekerCourseFormValues>({
    resolver: zodResolver(createJobSeekerCourseSchema),
    defaultValues: initialValues ?? {
      title: '',
      institution: '',
      whatLearned: '',
      kind: 'Training',
      achievedMonth: '',
      achievedYear: '',
      grade: '',
    },
  })
  const kind = watch('kind')

  const inputRef = useRef<HTMLInputElement>(null)
  const [certificateFile, setCertificateFile] = useState<File | null>(null)

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setCertificateFile(e.target.files?.[0] ?? null)
  }

  return (
    <form
      onSubmit={(e) =>
        void handleSubmit((values) =>
          // Hidden fields keep their last value after switching kind — drop the one that doesn't
          // apply so it never gets saved (month is Training-only, grade is Certificate-only).
          onSubmit(
            {
              ...values,
              achievedMonth: values.kind === 'Training' ? values.achievedMonth : '',
              grade: values.kind === 'Certificate' ? values.grade : '',
            },
            certificateFile,
          ),
        )(e)
      }
    >
      <Card className="flex flex-col gap-4">
        <Select id="kind" label={t('jobSeekerCourses:kindLabel')} {...register('kind')}>
          {(['Training', 'Certificate'] as const).map((v) => (
            <option key={v} value={v}>
              {t(`jobSeekerCourses:kind.${v}`)}
            </option>
          ))}
        </Select>

        <TextInput
          id="title"
          label={
            kind === 'Certificate'
              ? t('jobSeekerCourses:certificateTitleLabel')
              : t('jobSeekerCourses:trainingTitleLabel')
          }
          error={errors.title ? t(errors.title.message ?? '') : undefined}
          {...register('title')}
        />

        <TextInput
          id="institution"
          label={t('jobSeekerCourses:institutionLabel')}
          error={errors.institution ? t(errors.institution.message ?? '') : undefined}
          {...register('institution')}
        />

        <TextArea
          id="whatLearned"
          rows={3}
          label={t('jobSeekerCourses:whatLearnedLabel')}
          error={errors.whatLearned ? t(errors.whatLearned.message ?? '') : undefined}
          {...register('whatLearned')}
        />

        {kind === 'Training' && (
          <div className="grid grid-cols-2 gap-3">
            <Select
              id="achievedMonth"
              label={t('jobSeekerCourses:achievedMonthLabel')}
              error={errors.achievedMonth ? t(errors.achievedMonth.message ?? '') : undefined}
              {...register('achievedMonth')}
            >
              <option value="">—</option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
            <Select
              id="achievedYear"
              label={t('jobSeekerCourses:achievedYearLabel')}
              error={errors.achievedYear ? t(errors.achievedYear.message ?? '') : undefined}
              {...register('achievedYear')}
            >
              <option value="">—</option>
              {getYearOptions().map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </Select>
          </div>
        )}

        {kind === 'Certificate' && (
          <div className="grid grid-cols-2 gap-3">
            <Select
              id="achievedYear"
              label={t('jobSeekerCourses:achievedYearLabel')}
              error={errors.achievedYear ? t(errors.achievedYear.message ?? '') : undefined}
              {...register('achievedYear')}
            >
              <option value="">—</option>
              {getYearOptions().map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </Select>
            <TextInput
              id="grade"
              type="text"
              label={t('jobSeekerCourses:gradeLabel')}
              error={errors.grade ? t(errors.grade.message ?? '') : undefined}
              {...register('grade')}
            />
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <span className="text-[14px] font-bold text-content-primary">
            {t('jobSeekerCourses:certificateLabel')}
          </span>
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.xlsx,.xls,.doc,.docx,application/pdf,image/jpeg,image/png,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="hidden"
            onChange={handleFileChange}
          />
          <Button
            type="button"
            variant="secondary"
            className="self-start"
            onClick={() => inputRef.current?.click()}
          >
            {certificateFile || existingCertificateName
              ? t('jobSeekerCourses:replaceCertificate')
              : t('jobSeekerCourses:uploadCertificate')}
          </Button>
          <p className="text-xs text-text-muted">
            {certificateFile?.name ??
              existingCertificateName ??
              t('jobSeekerCourses:noCertificateUploaded')}
          </p>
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
            {t('jobSeekerCourses:save')}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t('jobSeekerCourses:cancel')}
          </Button>
        </div>
      </Card>
    </form>
  )
}
