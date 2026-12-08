import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { LanguageCard } from '../components/LanguageCard'
import { LanguageForm } from '../components/LanguageForm'
import { useCreateLanguage, useDeleteLanguage, useMyLanguages } from '../api/jobSeekerLanguage.queries'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { useJobSeekerSubject } from '@/shared/jobSeekerSubject'
import { PageHeader } from '@/shared/ui/PageHeader'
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

  const { data: languages, isLoading } = useMyLanguages()
  const createLanguage = useCreateLanguage()
  const deleteLanguage = useDeleteLanguage()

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

      {showForm && (
        <LanguageForm
          isSubmitting={createLanguage.isPending}
          submitError={errorMessage(createLanguage.error)}
          existingLanguages={languages ?? []}
          onSubmit={(values) => createLanguage.mutate(values, { onSuccess: () => setShowForm(false) })}
          onCancel={() => setShowForm(false)}
        />
      )}

      {isLoading && <LoadingState />}

      {!isLoading && languages && languages.length === 0 && <EmptyState message={t('emptyList')} />}

      {!isLoading && languages && languages.length > 0 && (
        <div className="flex flex-col gap-3">
          {languages.map((language) => (
            <LanguageCard
              key={language.id}
              language={language}
              isDeleting={deleteLanguage.isPending && deleteLanguage.variables === language.id}
              onDelete={() => {
                if (window.confirm(t('deleteConfirm'))) deleteLanguage.mutate(language.id)
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
