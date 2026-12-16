import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { LanguageCard } from '../components/LanguageCard'
import { LanguageForm } from '../components/LanguageForm'
import {
  useCreateLanguage,
  useDeleteLanguage,
  useMyLanguages,
  useUpdateLanguage,
} from '../api/jobSeekerLanguage.queries'
import { toLanguagePayload } from '../api/jobSeekerLanguage.api'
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

export default function MyLanguagesPage() {
  const { t } = useTranslation('jobSeekerLanguages')
  // Office data entry renders this same page for a worker (JobSeekerSubject) — no "back home"
  // link and a neutral title there, since it's one tab of the worker's page.
  const embedded = !!useJobSeekerSubject().workerId
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const { data: languages, isLoading } = useMyLanguages()
  const createLanguage = useCreateLanguage()
  const deleteLanguage = useDeleteLanguage()
  const updateLanguage = useUpdateLanguage()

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
        <LanguageForm
          isSubmitting={createLanguage.isPending}
          submitError={errorMessage(createLanguage.error)}
          existingLanguages={languages ?? []}
          onSubmit={(values) =>
            createLanguage.mutate(values, { onSuccess: () => setShowForm(false) })
          }
          onCancel={() => setShowForm(false)}
        />
      )}

      {isLoading && <LoadingState />}

      {!isLoading && languages && languages.length === 0 && <EmptyState message={t('emptyList')} />}

      {!isLoading && languages && languages.length > 0 && (
        <div className="flex flex-col gap-3">
          {languages.map((language) =>
            editingId === language.id ? (
              <LanguageForm
                key={language.id}
                initialValues={{
                  languageCode: language.languageCode,
                  otherLanguageName: language.otherLanguageName ?? '',
                  readingLevel: language.readingLevel,
                  writingLevel: language.writingLevel,
                  listeningLevel: language.listeningLevel,
                  speakingLevel: language.speakingLevel,
                }}
                isSubmitting={updateLanguage.isPending}
                submitError={errorMessage(updateLanguage.error)}
                // Every other language stays out of the picker; this one's own stays in.
                existingLanguages={languages.filter((l) => l.id !== language.id)}
                onSubmit={(values) =>
                  updateLanguage.mutate(
                    { id: language.id, payload: toLanguagePayload(values) },
                    { onSuccess: () => setEditingId(null) },
                  )
                }
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <LanguageCard
                key={language.id}
                language={language}
                isDeleting={deleteLanguage.isPending && deleteLanguage.variables === language.id}
                onEdit={() => {
                  updateLanguage.reset()
                  setEditingId(language.id)
                }}
                onDelete={() => {
                  if (window.confirm(t('deleteConfirm'))) deleteLanguage.mutate(language.id)
                }}
              />
            ),
          )}
        </div>
      )}
    </div>
  )
}
