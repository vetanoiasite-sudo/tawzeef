import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { ExperienceCard } from '../components/ExperienceCard'
import { ExperienceForm } from '../components/ExperienceForm'
import { toExperienceFormValues, toExperiencePayload } from '../schemas/jobSeekerExperience.schema'
import {
  useCreateExperience,
  useDeleteExperience,
  useMyExperiences,
  useUpdateExperience,
} from '../api/jobSeekerExperience.queries'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { useJobSeekerSubject } from '@/shared/jobSeekerSubject'
import { PageHeader } from '@/shared/ui/PageHeader'
import { ReReviewNotice } from '@/features/jobseeker-profile'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

export default function MyExperiencesPage() {
  const { t } = useTranslation('jobSeekerExperiences')
  // Office data entry renders this same page for a worker (JobSeekerSubject) — no "back home"
  // link and a neutral title there, since it's one tab of the worker's page.
  const embedded = !!useJobSeekerSubject().workerId
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const { data: experiences, isLoading } = useMyExperiences()
  const createExperience = useCreateExperience()
  const deleteExperience = useDeleteExperience()
  const updateExperience = useUpdateExperience()

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      {!embedded && <BackToHomeLink />}
      <PageHeader
        title={embedded ? t('workerSectionTitle') : t('pageTitle')}
        action={
          !showForm && (
            <Button variant="primary" onClick={() => setShowForm(true)}>
              {t('addNew')}
            </Button>
          )
        }
      />

      <ReReviewNotice about="list" />

      {showForm && (
        <ExperienceForm
          isSubmitting={createExperience.isPending}
          submitError={errorMessage(createExperience.error)}
          onSubmit={(values) =>
            createExperience.mutate(toExperiencePayload(values), {
              onSuccess: () => setShowForm(false),
            })
          }
          onCancel={() => setShowForm(false)}
        />
      )}

      {isLoading && <LoadingState />}

      {!isLoading && experiences && experiences.length === 0 && (
        <EmptyState message={t('emptyList')} />
      )}

      {!isLoading && experiences && experiences.length > 0 && (
        <div className="flex flex-col gap-3">
          {experiences.map((experience) =>
            editingId === experience.id ? (
              <ExperienceForm
                key={experience.id}
                initialValues={toExperienceFormValues(experience)}
                isSubmitting={updateExperience.isPending}
                submitError={errorMessage(updateExperience.error)}
                onSubmit={(values) =>
                  updateExperience.mutate(
                    { id: experience.id, payload: toExperiencePayload(values) },
                    { onSuccess: () => setEditingId(null) },
                  )
                }
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <ExperienceCard
                key={experience.id}
                experience={experience}
                isDeleting={
                  deleteExperience.isPending && deleteExperience.variables === experience.id
                }
                onEdit={() => {
                  updateExperience.reset()
                  setEditingId(experience.id)
                }}
                onDelete={() => {
                  if (window.confirm(t('deleteConfirm'))) deleteExperience.mutate(experience.id)
                }}
              />
            ),
          )}
        </div>
      )}
    </div>
  )
}
