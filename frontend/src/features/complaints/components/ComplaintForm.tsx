import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { createComplaintSchema, type CreateComplaintFormValues } from '../schemas/complaint.schema'
import { useComplaintSubjects } from '../api/complaint.queries'
import type { ComplaintSubjectTypeCode, CreateComplaintPayload } from '../types/complaint.types'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { TextArea } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { LoadingState } from '@/shared/ui/LoadingState'

const keyOf = (o: { subjectType: string; subjectId: string; officeId: string }) =>
  `${o.subjectType}|${o.subjectId}|${o.officeId}`

/** Confirmed 2026-12-03 (product owner): the other party is picked from the people/companies the
 * user actually dealt with (GET api/complaints/subjects) — it used to be a raw internal id the user
 * had to get from the office, so in practice nobody could file a complaint. */
export function ComplaintForm({
  isSubmitting,
  submitError,
  onSubmit,
  onCancel,
}: {
  isSubmitting: boolean
  submitError?: string
  onSubmit: (payload: CreateComplaintPayload) => void
  onCancel: () => void
}) {
  const { t } = useTranslation(['complaints', 'validation'])
  const { data: subjects, isLoading } = useComplaintSubjects()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateComplaintFormValues>({
    resolver: zodResolver(createComplaintSchema),
    defaultValues: { subjectKey: '', complaintText: '' },
  })

  if (isLoading) return <LoadingState />

  const options = subjects ?? []
  if (options.length === 0) {
    return (
      <Card className="flex flex-col gap-3">
        <p className="text-sm text-text-muted">{t('complaints:noSubjects')}</p>
        <Button type="button" variant="secondary" className="self-start" onClick={onCancel}>
          {t('complaints:cancel')}
        </Button>
      </Card>
    )
  }

  return (
    <form
      onSubmit={(e) =>
        void handleSubmit((values) => {
          const [subjectType = '', subjectId = '', officeId = ''] = values.subjectKey.split('|')
          onSubmit({
            subjectType: subjectType as ComplaintSubjectTypeCode,
            subjectId,
            officeId,
            complaintText: values.complaintText,
          })
        })(e)
      }
    >
      <Card className="flex flex-col gap-4">
        <Select
          id="subjectKey"
          label={t('complaints:subjectPickLabel')}
          helperText={t('complaints:subjectPickHint')}
          error={errors.subjectKey ? t(errors.subjectKey.message ?? '') : undefined}
          {...register('subjectKey')}
        >
          <option value="" disabled>
            {t('complaints:subjectPickPlaceholder')}
          </option>
          {options.map((o) => (
            <option key={keyOf(o)} value={keyOf(o)}>
              {o.subjectName} — {o.jobTitles.join('، ')} ({o.officeName})
            </option>
          ))}
        </Select>

        <TextArea
          id="complaintText"
          rows={4}
          label={t('complaints:complaintTextLabel')}
          error={errors.complaintText ? t(errors.complaintText.message ?? '') : undefined}
          {...register('complaintText')}
        />

        {submitError && <p className="text-sm text-danger">{submitError}</p>}

        <div className="flex gap-2">
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            loading={isSubmitting}
            loadingText="جارِ الإرسال..."
          >
            {t('complaints:submit')}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t('complaints:cancel')}
          </Button>
        </div>
      </Card>
    </form>
  )
}
