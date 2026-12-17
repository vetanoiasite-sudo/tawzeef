import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { useToast } from '@/shared/ui/useToast'
import { DocumentUploadCard } from '../components/DocumentUploadCard'
import { JobSeekerBackgroundDetails } from '../components/JobSeekerBackgroundDetails'
import { MyOfficesCard } from '../components/MyOfficesCard'
import { ProfileCompletionForm } from '../components/ProfileCompletionForm'
import { ReReviewNotice } from '../components/ReReviewNotice'
import { useJobSeekerPhotoUrl } from '../components/useJobSeekerPhotoUrl'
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
import { pendingCv } from '@/features/cv-reading'
import { StatusTag } from '@/shared/ui/StatusTag'
import { yearsWord } from '@/shared/lib/arabicDates'
import {
  ProfileCard,
  ProfileHero,
  ProfileIcon,
  ProfileInfoItem,
  ProfilePage,
  type ProfileFact,
} from '@/shared/ui/ProfileLayout'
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
  const subjectWorkerId = useJobSeekerSubject().workerId
  const embedded = !!subjectWorkerId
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
  // 2026-12-16: a worker just created from a read CV opens straight on the form, to review what it filled.
  const [isEditing, setIsEditing] = useState(() => !!subjectWorkerId && pendingCv.peek(subjectWorkerId) !== null)
  const photoUrl = useJobSeekerPhotoUrl(profile?.hasPhoto ?? false, profile?.photoVersion)

  if (loadError) return <QueryErrorState error={loadError} />

  if (isLoading || !profile) {
    return <LoadingState />
  }

  function handleSaveProfile(values: JobSeekerProfileFormValues, afterSave?: () => void) {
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
          afterSave?.()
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

  const facts: ProfileFact[] = []
  const place = [profile.governorate, profile.city].filter(Boolean).join('، ')
  if (place) facts.push({ icon: 'pin', text: place })
  if (profile.yearsOfExperience != null && profile.yearsOfExperience > 0) {
    facts.push({ icon: 'briefcase', text: t('experienceFact', { years: yearsWord(profile.yearsOfExperience) }) })
  }
  if (profile.careerLevel) facts.push({ icon: 'level', text: t(`careerLevel.${profile.careerLevel}`) })

  const documentsCard = (
    <ProfileCard icon="files" title={t('documentsSection')}>
      <ul className="flex flex-col gap-2">
        {ALL_DOCUMENT_TYPES.map((type) => {
          const document = profile.documents.find((d) => d.documentType === type)
          return (
            <li key={type} className="flex items-center justify-between gap-2 text-sm">
              <span className="flex items-center gap-2 text-content-primary">
                <ProfileIcon
                  name={document ? 'shield' : 'files'}
                  size={16}
                  className={document ? 'text-success' : 'text-content-tertiary'}
                />
                {t(`documentType.${type}`)}
              </span>
              {document ? (
                <StatusTag domain="documentReview" value={document.reviewStatus} label={t(`documentStatus.${document.reviewStatus}`)} />
              ) : (
                <span className="text-xs text-content-tertiary">{t('noFileUploaded')}</span>
              )}
            </li>
          )
        })}
      </ul>
      {hasPendingOffice && (
        <div className="flex flex-col gap-2 border-t border-border-primary pt-4">
          <Button
            disabled={!canSubmit || submitForReview.isPending}
            loading={submitForReview.isPending}
            loadingText="جارِ الإرسال..."
            onClick={() => submitForReview.mutate(undefined, { onSuccess: () => toast.success(t('submitSuccess')) })}
          >
            {t('submitForReview')}
          </Button>
          {!allDocumentsPresent && <p className="text-sm text-text-muted">{t('submitMissingDocs')}</p>}
          {errorMessage(submitForReview.error) && <p className="text-sm text-danger">{errorMessage(submitForReview.error)}</p>}
        </div>
      )}
    </ProfileCard>
  )

  return (
    <ProfilePage
      top={!embedded ? <BackToHomeLink /> : undefined}
      hero={
        <ProfileHero
          avatarUrl={photoUrl}
          name={profile.fullName}
          title={profile.jobTitle}
          facts={facts}
          actions={
            isEditing ? (
              <Button variant="secondary" onClick={() => setIsEditing(false)}>
                {t('backToProfile')}
              </Button>
            ) : (
              <Button onClick={() => setIsEditing(true)}>{t('editProfileData')}</Button>
            )
          }
          onPhotoSelected={(file) => uploadPhoto.mutate(file)}
          isUploadingPhoto={uploadPhoto.isPending}
          photoLabel={profile.hasPhoto ? t('replacePhoto') : t('uploadPhoto')}
          photoHint={profile.hasPhoto ? undefined : t(embedded ? 'photoCameraHintWorker' : 'photoCameraHint')}
          photoError={errorMessage(uploadPhoto.error)}
        />
      }
      side={
        <>
          <ProfileCard icon="contact" title={t('contactSection')}>
            <div className="flex flex-col gap-4">
              <ProfileInfoItem icon="phone" label={t('mobileLabel')} value={profile.mobileNumber} ltr emptyText={t('notAdded')} />
              <ProfileInfoItem icon="mail" label={t('emailLabel')} value={profile.email} ltr emptyText={t('notAdded')} />
            </div>
          </ProfileCard>
          {!embedded && <MyOfficesCard />}
          {documentsCard}
        </>
      }
    >
      {isEditing ? (
        <ProfileCard icon="person" title={t('profileSection')}>
          <ReReviewNotice about="profile" />
          <ProfileCompletionForm
            profile={profile}
            isSubmitting={updateProfile.isPending}
            submitError={errorMessage(updateProfile.error)}
            cvSuggestions={cvSuggestions}
            onSubmit={handleSaveProfile}
          />
        </ProfileCard>
      ) : (
        // 2026-12-08: the same ordered sections the office sees, here one card each.
        <JobSeekerBackgroundDetails profile={profile} personal={profile} hideJobTitle variant="cards" />
      )}

      <section className="flex flex-col gap-4">
        <h2 className="flex items-center gap-2.5 text-lg font-bold text-content-primary">
          <span className="flex size-9 items-center justify-center rounded-full bg-brand-soft text-brand">
            <ProfileIcon name="files" size={18} />
          </span>
          {t('documentsUploadSection')}
        </h2>
        <ReReviewNotice about="documents" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {ALL_DOCUMENT_TYPES.map((type) => (
            <DocumentUploadCard
              key={type}
              documentType={type}
              document={profile.documents.find((d) => d.documentType === type)}
              // One uploadDocument mutation is shared across all the document cards (confirmed
              // 2026-12-02) — scope uploading/error/success to this card's own documentType, or
              // uploading one document would show every card as uploading.
              isUploading={uploadDocument.isPending && uploadDocument.variables?.documentType === type}
              error={uploadDocument.variables?.documentType === type ? errorMessage(uploadDocument.error) : undefined}
              justSucceeded={uploadDocument.isSuccess && uploadDocument.variables?.documentType === type}
              onUpload={(file) => handleUpload(type, file)}
            />
          ))}
        </div>
      </section>
    </ProfilePage>
  )
}
