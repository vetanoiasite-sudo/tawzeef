import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { useToast } from '@/shared/ui/useToast'
import { EmployerDocumentUploadCard } from '../components/EmployerDocumentUploadCard'
import { EmployerProfileCompletionForm } from '../components/EmployerProfileCompletionForm'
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
import { StatusTag } from '@/shared/ui/StatusTag'
import { env } from '@/shared/config/env'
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

  const facts: ProfileFact[] = []
  const place = [profile.governorate, profile.city].filter(Boolean).join('، ')
  if (place) facts.push({ icon: 'pin', text: place })

  return (
    <ProfilePage
      top={<BackToHomeLink />}
      hero={
        <ProfileHero
          avatarUrl={profile.logoUrl ? `${env.apiBaseUrl}${profile.logoUrl}` : null}
          avatarShape="square"
          fallbackIcon="building"
          name={profile.displayName}
          title={t(`businessType.${profile.businessType}`)}
          subtitle={profile.legalName && profile.legalName !== profile.displayName ? profile.legalName : null}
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
          onPhotoSelected={(file) => uploadLogo.mutate(file)}
          isUploadingPhoto={uploadLogo.isPending}
          photoLabel={profile.logoUrl ? t('replaceLogo') : t('uploadLogo')}
          photoHint={profile.logoUrl ? undefined : t('logoCameraHint')}
          photoError={errorMessage(uploadLogo.error)}
        />
      }
      side={
        <>
          <ProfileCard icon="contact" title={t('hiringContactSection')}>
            <div className="flex flex-col gap-4">
              <ProfileInfoItem icon="person" label={t('hiringContactNameLabel')} value={profile.hiringContactName} emptyText={t('notAdded')} />
              <ProfileInfoItem icon="phone" label={t('hiringContactPhoneLabel')} value={profile.hiringContactPhone} ltr emptyText={t('notAdded')} />
              <ProfileInfoItem icon="mail" label={t('hiringContactEmailDisplayLabel')} value={profile.hiringContactEmail} ltr emptyText={t('notAdded')} />
            </div>
            {/* Employers registered before 2026-12-03 have no recruitment officer yet. */}
            {(!profile.hiringContactName || !profile.hiringContactPhone) && (
              <p className="rounded-200 bg-surface-muted p-3 text-sm text-content-secondary">{t('hiringContactMissing')}</p>
            )}
          </ProfileCard>
          <MyOfficesCard />
          <ProfileCard icon="files" title={t('documentsStatusSection')}>
            <ul className="flex flex-col gap-2">
              {requiredTypes.map((type) => {
                const document = profile.documents.find((d) => d.documentType === type)
                return (
                  <li key={type} className="flex items-center justify-between gap-2 text-sm">
                    <span className="flex items-center gap-2 text-content-primary">
                      <ProfileIcon name={document ? 'shield' : 'files'} size={16} className={document ? 'text-success' : 'text-content-tertiary'} />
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
        </>
      }
    >
      {isEditing ? (
        <ProfileCard icon="building" title={t('profileSection')}>
          <EmployerProfileCompletionForm
            profile={profile}
            isSubmitting={updateProfile.isPending}
            submitError={errorMessage(updateProfile.error)}
            onSubmit={handleSaveProfile}
          />
        </ProfileCard>
      ) : (
        <>
          <ProfileCard icon="briefcase" title={t('businessActivityLabel')}>
            <p className={profile.businessActivity ? 'text-sm whitespace-pre-line text-content-primary' : 'text-sm text-content-tertiary'}>
              {profile.businessActivity || t('notAdded')}
            </p>
          </ProfileCard>

          <ProfileCard icon="building" title={t('companyDataSection')}>
            <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <ProfileInfoItem icon="person" label={t('representativeNameLabel')} value={profile.representativeName} emptyText={t('notAdded')} />
              <ProfileInfoItem icon="id" label={t('representativeRoleLabel')} value={profile.representativeRole} emptyText={t('notAdded')} />
              <ProfileInfoItem icon="mail" label={t('companyEmailLabel')} value={profile.companyEmail} ltr emptyText={t('notAdded')} />
              <ProfileInfoItem icon="phone" label={t('companyPhoneLabel')} value={profile.companyPhone} ltr emptyText={t('notAdded')} />
              <ProfileInfoItem icon="pin" label={t('addressLabel')} value={profile.address} emptyText={t('notAdded')} />
              <ProfileInfoItem
                icon="link"
                label={t('websiteDisplayLabel')}
                emptyText={t('notAdded')}
                value={
                  profile.website ? (
                    <a href={profile.website} target="_blank" rel="noopener noreferrer" dir="ltr" className="break-all text-brand hover:underline">
                      {profile.website}
                    </a>
                  ) : null
                }
              />
            </div>
          </ProfileCard>
        </>
      )}

      <section className="flex flex-col gap-4">
        <h2 className="flex items-center gap-2.5 text-lg font-bold text-content-primary">
          <span className="flex size-9 items-center justify-center rounded-full bg-brand-soft text-brand">
            <ProfileIcon name="files" size={18} />
          </span>
          {t('documentsSection')}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {requiredTypes.map((type) => (
            <EmployerDocumentUploadCard
              key={type}
              documentType={type}
              document={profile.documents.find((d) => d.documentType === type)}
              // One uploadDocument mutation is shared across all the document cards (confirmed
              // 2026-12-02) — scope uploading/error/success to this card's own documentType.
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
