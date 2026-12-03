import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { useToast } from '@/shared/ui/useToast'
import { EmployerDocumentUploadCard } from '../components/EmployerDocumentUploadCard'
import { EmployerProfileCompletionForm } from '../components/EmployerProfileCompletionForm'
import { EmployerProfileSummaryCard } from '../components/EmployerProfileSummaryCard'
import { LogoUploadCard } from '../components/LogoUploadCard'
import { MyOfficesCard } from '../components/MyOfficesCard'
import {
  useMyEmployerOffices,
  useMyEmployerProfile,
  useSubmitEmployerProfileForReview,
  useUpdateMyEmployerProfile,
  useUploadEmployerDocument,
  useUploadEmployerLogo,
} from '../api/employerProfile.queries'
import type { EmployerProfileFormValues } from '../schemas/employerProfile.schema'
import type { EmployerDocumentTypeCode } from '../types/employerProfile.types'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { LoadingState } from '@/shared/ui/LoadingState'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

export default function EmployerProfilePage() {
  const { t } = useTranslation('employerProfile')
  const toast = useToast()
  const { data: profile, isLoading, error: loadError } = useMyEmployerProfile()
  const { data: offices } = useMyEmployerOffices()
  const updateProfile = useUpdateMyEmployerProfile()
  const uploadDocument = useUploadEmployerDocument()
  const uploadLogo = useUploadEmployerLogo()
  const submitForReview = useSubmitEmployerProfileForReview()
  // View-first, edit-on-demand (confirmed 2026-11-25 user report — same gap as the job seeker's
  // own profile: there was no read-only profile page, only the edit form shown straight away).
  const [isEditing, setIsEditing] = useState(false)

  if (loadError) return <QueryErrorState error={loadError} />

  if (isLoading || !profile) {
    return <LoadingState />
  }

  function handleSaveProfile(values: EmployerProfileFormValues) {
    updateProfile.mutate(
      {
        businessActivity: values.businessActivity || undefined,
        address: values.address || undefined,
        governorate: values.governorate || undefined,
        city: values.city || undefined,
        companyEmail: values.companyEmail || undefined,
        companyPhone: values.companyPhone || undefined,
        representativeName: values.representativeName || undefined,
        representativeRole: values.representativeRole || undefined,
        businessType: values.businessType,
        website: values.website || undefined,
        hiringContactName: values.hiringContactName,
        hiringContactPhone: values.hiringContactPhone,
        hiringContactEmail: values.hiringContactEmail || undefined,
      },
      {
        onSuccess: () => {
          setIsEditing(false)
          toast.success(t('saveSuccess'))
        },
      },
    )
  }

  function handleUpload(documentType: EmployerDocumentTypeCode, file: File) {
    uploadDocument.mutate({ documentType, file })
  }

  const presentTypes = new Set(profile.documents.map((d) => d.documentType))
  // Server-driven per business type (2026-12-03) — never a fixed list here.
  const requiredTypes = profile.requiredDocumentTypes
  const allDocumentsPresent = requiredTypes.every((type) => presentTypes.has(type))
  const hasPendingOffice = (offices ?? []).some(
    (o) => o.verificationStatus === 'Draft' || o.verificationStatus === 'Rejected',
  )
  const canSubmit = hasPendingOffice && allDocumentsPresent

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <BackToHomeLink />
      <PageHeader title={t('pageTitle')} />

      <MyOfficesCard />

      {!isEditing && (
        <EmployerProfileSummaryCard profile={profile} onEdit={() => setIsEditing(true)} />
      )}

      {isEditing && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-text">{t('profileSection')}</h2>
            <Button variant="tertiary" size="sm" onClick={() => setIsEditing(false)}>
              {t('backToProfile')}
            </Button>
          </div>

          <LogoUploadCard
            logoUrl={profile.logoUrl}
            isUploading={uploadLogo.isPending}
            error={errorMessage(uploadLogo.error)}
            onUpload={(file) => uploadLogo.mutate(file)}
          />

          <Card>
            <EmployerProfileCompletionForm
              profile={profile}
              isSubmitting={updateProfile.isPending}
              submitError={errorMessage(updateProfile.error)}
              onSubmit={handleSaveProfile}
            />
          </Card>
        </section>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-text">{t('documentsSection')}</h2>
        {requiredTypes.map((type) => (
          <EmployerDocumentUploadCard
            key={type}
            documentType={type}
            document={profile.documents.find((d) => d.documentType === type)}
            // One uploadDocument mutation is shared across all three document cards (confirmed
            // 2026-12-02, same bug class as MyApplicationsPage's withdraw button) — scope to this
            // card's own documentType the same way `error`/`justSucceeded` below already do, or
            // uploading one document would show all three cards as uploading.
            isUploading={uploadDocument.isPending && uploadDocument.variables?.documentType === type}
            error={
              uploadDocument.variables?.documentType === type
                ? errorMessage(uploadDocument.error)
                : undefined
            }
            justSucceeded={uploadDocument.isSuccess && uploadDocument.variables?.documentType === type}
            onUpload={(file) => handleUpload(type, file)}
          />
        ))}
      </section>

      {hasPendingOffice && (
        <div className="flex flex-col items-start gap-2">
          <Button
            disabled={!canSubmit || submitForReview.isPending}
            loading={submitForReview.isPending}
            loadingText="جارِ الإرسال..."
            onClick={() => submitForReview.mutate(undefined, { onSuccess: () => toast.success(t('submitSuccess')) })}
          >
            {t('submitForReview')}
          </Button>
          {!allDocumentsPresent && (
            <p className="text-sm text-text-muted">{t('submitMissingDocs')}</p>
          )}
          {errorMessage(submitForReview.error) && (
            <p className="text-sm text-danger">{errorMessage(submitForReview.error)}</p>
          )}
        </div>
      )}
    </div>
  )
}
