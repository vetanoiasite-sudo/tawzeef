import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { useToast } from '@/shared/ui/useToast'
import { DocumentUploadCard } from '../components/DocumentUploadCard'
import { MyOfficesCard } from '../components/MyOfficesCard'
import { PhotoUploadCard } from '../components/PhotoUploadCard'
import { ProfileCompletionForm } from '../components/ProfileCompletionForm'
import { ProfileSummaryCard } from '../components/ProfileSummaryCard'
import {
  useMyJobSeekerOffices,
  useMyJobSeekerProfile,
  useSubmitJobSeekerProfileForReview,
  useUpdateDesiredCategory,
  useUpdateMyJobSeekerProfile,
  useUploadJobSeekerDocument,
  useUploadJobSeekerPhoto,
} from '../api/jobSeekerProfile.queries'
import type { JobSeekerProfileFormValues } from '../schemas/jobSeekerProfile.schema'
import {
  ALL_DOCUMENT_TYPES,
  REQUIRED_DOCUMENT_TYPES,
  type JobSeekerDocumentTypeCode,
} from '../types/jobSeekerProfile.types'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { useJobSeekerSubject } from '@/shared/jobSeekerSubject'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { LoadingState } from '@/shared/ui/LoadingState'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

export default function JobSeekerProfilePage() {
  const { t } = useTranslation('jobSeekerProfile')
  // Office data entry renders this same page for a worker (JobSeekerSubject) — no "back home"
  // link and a neutral title there, since it's one tab of the worker's page.
  const embedded = !!useJobSeekerSubject().workerId
  const toast = useToast()
  const { data: profile, isLoading, error: loadError } = useMyJobSeekerProfile()
  const { data: offices } = useMyJobSeekerOffices()
  const updateProfile = useUpdateMyJobSeekerProfile()
  const updateDesiredCategory = useUpdateDesiredCategory()
  const uploadDocument = useUploadJobSeekerDocument()
  const uploadPhoto = useUploadJobSeekerPhoto()
  const submitForReview = useSubmitJobSeekerProfileForReview()
  const [cvSuggestions, setCvSuggestions] = useState<
    { jobTitle?: string | null; yearsOfExperience?: number | null } | undefined
  >()
  // View-first, edit-on-demand (confirmed 2026-11-25 user report — there was no read-only
  // profile page at all before this, only the edit form shown straight away).
  const [isEditing, setIsEditing] = useState(false)

  if (loadError) return <QueryErrorState error={loadError} />

  if (isLoading || !profile) {
    return <LoadingState />
  }

  function handleSaveProfile(values: JobSeekerProfileFormValues) {
    const isFemale = values.gender === 'Female'
    updateProfile.mutate(
      {
        email: values.email || undefined,
        address: values.address || undefined,
        governorate: values.governorate || undefined,
        city: values.city || undefined,
        dateOfBirth: values.dateOfBirth || undefined,
        gender: values.gender || undefined,
        education: values.education || undefined,
        yearsOfExperience: values.yearsOfExperience ? Number(values.yearsOfExperience) : undefined,
        skills: values.skills || undefined,
        careerSummary: values.careerSummary || undefined,
        jobTitle: values.jobTitle || undefined,
        socialStatus: values.socialStatus || undefined,
        conscriptionStatus: isFemale ? undefined : values.conscriptionStatus || undefined,
        conscriptionServiceRating: isFemale ? undefined : values.conscriptionServiceRating || undefined,
        conscriptionExemptionReason: isFemale ? undefined : values.conscriptionExemptionReason || undefined,
        hasComputerSkills: values.hasComputerSkills,
        computerSkillsDetail: values.computerSkillsDetail || undefined,
        careerLevel: values.careerLevel || undefined,
        detailedCareerLevel: values.detailedCareerLevel || undefined,
        educationLevel: values.educationLevel || undefined,
        basicEducationStage: values.basicEducationStage || undefined,
        intermediateEducationTrack: values.intermediateEducationTrack || undefined,
        postIntermediateType: values.postIntermediateType || undefined,
        postIntermediateDetail: values.postIntermediateDetail || undefined,
        facultyName: values.facultyName || undefined,
        specialization: values.specialization || undefined,
        university: values.university || undefined,
        graduationYear: values.graduationYear ? Number(values.graduationYear) : undefined,
      },
      {
        onSuccess: () => {
          // Confirmed 2026-12-02: the job-title category IS the desired category now (the two
          // taxonomies merged — JobTitleOption.cs's own doc comment), so re-picking it here keeps
          // "التخصص المرغوب" in sync instead of letting it drift from what's actually chosen.
          if (values.jobTitleCategoryId && values.jobTitleCategoryId !== (profile?.desiredCategoryId ?? '')) {
            updateDesiredCategory.mutate({ desiredCategoryId: values.jobTitleCategoryId })
          }
          setIsEditing(false)
          toast.success(t('saveSuccess'))
        },
      },
    )
  }

  function handleUpload(documentType: JobSeekerDocumentTypeCode, file: File) {
    uploadDocument.mutate(
      { documentType, file },
      {
        onSuccess: (document) => {
          if (
            documentType === 'Cv' &&
            (document.suggestedJobTitle || document.suggestedYearsOfExperience != null)
          ) {
            setCvSuggestions({
              jobTitle: document.suggestedJobTitle,
              yearsOfExperience: document.suggestedYearsOfExperience,
            })
          }
        },
      },
    )
  }

  const presentTypes = new Set(profile.documents.map((d) => d.documentType))
  const allDocumentsPresent = REQUIRED_DOCUMENT_TYPES.every((type) => presentTypes.has(type))
  const hasPendingOffice = (offices ?? []).some(
    (o) => o.reviewStatus === 'Draft' || o.reviewStatus === 'Rejected',
  )
  const canSubmit = hasPendingOffice && allDocumentsPresent

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      {!embedded && <BackToHomeLink />}
      <PageHeader title={embedded ? t('workerSectionTitle') : t('pageTitle')} />

      {!embedded && <MyOfficesCard />}

      {!isEditing && <ProfileSummaryCard profile={profile} onEdit={() => setIsEditing(true)} />}

      {isEditing && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-text">{t('profileSection')}</h2>
            <Button variant="tertiary" size="sm" onClick={() => setIsEditing(false)}>
              {t('backToProfile')}
            </Button>
          </div>

          <PhotoUploadCard
            hasPhoto={profile.hasPhoto}
            photoVersion={profile.photoVersion}
            isUploading={uploadPhoto.isPending}
            error={errorMessage(uploadPhoto.error)}
            onUpload={(file) => uploadPhoto.mutate(file)}
          />

          <Card>
            <ProfileCompletionForm
              profile={profile}
              isSubmitting={updateProfile.isPending}
              submitError={errorMessage(updateProfile.error)}
              cvSuggestions={cvSuggestions}
              onSubmit={handleSaveProfile}
            />
          </Card>
        </section>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-text">{t('documentsSection')}</h2>
        {ALL_DOCUMENT_TYPES.map((type) => (
          <DocumentUploadCard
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
