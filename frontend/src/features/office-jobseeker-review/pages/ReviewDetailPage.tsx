import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { useAccess } from '@/shared/auth/useAccess'
import { DocumentReviewRow } from '../components/DocumentReviewRow'
import { ReasonForm } from '../components/ReasonForm'
import { officeJobSeekerReviewApi } from '../api/officeJobSeekerReview.api'
import {
  useApproveDocument,
  useApproveProfile,
  useOfficeJobSeekerDetail,
  useReinstateProfile,
  useRejectDocument,
  useRejectProfile,
  useSuspendProfile,
} from '../api/officeJobSeekerReview.queries'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { StatusTag } from '@/shared/ui/StatusTag'
import { LoadingState } from '@/shared/ui/LoadingState'
import { JobSeekerBackgroundDetails, REQUIRED_DOCUMENT_TYPES } from '@/features/jobseeker-profile'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

export default function ReviewDetailPage() {
  const { t } = useTranslation('officeJobSeekerReview')
  const { hasPermission } = useAccess()
  const { id } = useParams<{ id: string }>()
  const profileId = id ?? ''
  const [showRejectProfile, setShowRejectProfile] = useState(false)
  const [showSuspend, setShowSuspend] = useState(false)
  const [showReinstate, setShowReinstate] = useState(false)

  const { data: profile, isLoading, error: loadError } = useOfficeJobSeekerDetail(profileId)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const approveDocument = useApproveDocument(profileId)
  const rejectDocument = useRejectDocument(profileId)
  const approveProfile = useApproveProfile(profileId)
  const rejectProfile = useRejectProfile(profileId)
  const suspendProfile = useSuspendProfile(profileId)
  const reinstateProfile = useReinstateProfile(profileId)

  useEffect(() => {
    if (!profile?.hasPhoto) {
      setPhotoUrl(null)
      return
    }
    let objectUrl: string | null = null
    let cancelled = false
    void officeJobSeekerReviewApi.getPhoto(profile.id).then(({ blob }) => {
      if (cancelled) return
      objectUrl = URL.createObjectURL(blob)
      setPhotoUrl(objectUrl)
    })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [profile?.hasPhoto, profile?.id])

  if (loadError) return <QueryErrorState error={loadError} backTo="/office/job-seekers" />

  if (isLoading || !profile) {
    return <LoadingState />
  }

  const canDecideProfile = profile.officeApplication.reviewStatus === 'UnderReview'
  // Every required document already Approved but the profile still UnderReview (auto-approval only
  // fires on a document approval) — the office approves the profile explicitly (2026-12-03).
  const allRequiredDocumentsApproved = REQUIRED_DOCUMENT_TYPES.every((type) =>
    profile.documents.some((d) => d.documentType === type && d.reviewStatus === 'Approved'),
  )
  const canApproveProfile =
    canDecideProfile && allRequiredDocumentsApproved && hasPermission('jobseekers.approve')
  const canSuspend =
    profile.officeApplication.reviewStatus === 'Approved' && hasPermission('jobseekers.suspend')
  const canReinstate =
    profile.officeApplication.reviewStatus === 'Suspended' && hasPermission('jobseekers.reinstate')
  const overComplaintThreshold = profile.validComplaintCount >= 3

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link to="/office/job-seekers" className="text-sm font-medium text-primary hover:underline">
        {t('backToQueue')}
      </Link>

      <div className="flex items-center gap-4">
        {photoUrl && (
          <img
            src={photoUrl}
            alt=""
            className="size-16 shrink-0 rounded-full border border-border-primary object-cover"
          />
        )}
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold text-text">{profile.fullName}</h1>
          <p className="text-sm text-text-muted">{profile.mobileNumber}</p>
          <p className="text-sm text-text-muted">
            {t('nationalIdLabel')}: {profile.nationalId}
          </p>
        </div>
      </div>

      {overComplaintThreshold && (
        <Card className="border-danger bg-danger/10">
          <p className="text-sm font-medium text-danger">
            {t('complaintThresholdWarning', { count: profile.validComplaintCount })}
          </p>
        </Card>
      )}

      <Card className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-sm text-text-muted">
          {t('officeLabel', { defaultValue: 'المكتب' })}: {profile.officeApplication.officeName}
        </div>
        <div className="flex items-center gap-2 text-sm text-text-muted">
          {t('columnStatus')}:
          <StatusTag
            domain="jobSeekerReview"
            value={profile.officeApplication.reviewStatus}
            label={t(`status.${profile.officeApplication.reviewStatus}`)}
          />
        </div>
        {profile.officeApplication.rejectionReason && (
          <p className="text-sm text-danger">
            {t('rejectionReasonLabel')}: {profile.officeApplication.rejectionReason}
          </p>
        )}
        {profile.officeApplication.suspensionReason && (
          <p className="text-sm text-danger">
            {t('suspensionReasonLabel')}: {profile.officeApplication.suspensionReason}
          </p>
        )}
      </Card>

      <Card className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-text-muted">{t('emailLabel')}</p>
          <p className="text-text">{profile.email ?? '—'}</p>
        </div>
        <div>
          <p className="text-text-muted">{t('jobRequirements:genderLabel')}</p>
          <p className="text-text">{profile.gender ? t(`jobRequirements:gender.${profile.gender}`) : '—'}</p>
        </div>
        {/* Governorate, date of birth, social status and military service are collected at
            registration — the reviewer never saw them (added 2026-12-03). */}
        <div>
          <p className="text-text-muted">{t('jobSeekerProfile:dateOfBirthLabel')}</p>
          <p className="text-text">{profile.dateOfBirth ?? '—'}</p>
        </div>
        <div>
          <p className="text-text-muted">{t('jobSeekerProfile:socialStatusLabel')}</p>
          <p className="text-text">
            {profile.socialStatus ? t(`jobSeekerProfile:socialStatus.${profile.socialStatus}`) : '—'}
          </p>
        </div>
        <div>
          <p className="text-text-muted">{t('jobSeekerProfile:governorateLabel')}</p>
          <p className="text-text">{profile.governorate ?? '—'}</p>
        </div>
        <div>
          <p className="text-text-muted">{t('cityLabel')}</p>
          <p className="text-text">{profile.city ?? '—'}</p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-text-muted">{t('addressLabel')}</p>
          <p className="text-text">{profile.address ?? '—'}</p>
        </div>
        {profile.gender === 'Male' && (
          <div className="sm:col-span-2">
            <p className="text-text-muted">{t('jobSeekerProfile:conscriptionStatusLabel')}</p>
            <p className="text-text">
              {profile.conscriptionStatus
                ? [
                    t(`jobSeekerProfile:conscriptionStatus.${profile.conscriptionStatus}`),
                    profile.conscriptionServiceRating
                      ? t(`jobSeekerProfile:conscriptionServiceRating.${profile.conscriptionServiceRating}`)
                      : null,
                    profile.conscriptionExemptionReason,
                  ]
                    .filter(Boolean)
                    .join(' — ')
                : '—'}
            </p>
          </div>
        )}
        <div className="sm:col-span-2">
          <JobSeekerBackgroundDetails profile={profile} />
        </div>
        <div className="sm:col-span-2">
          <p className="text-text-muted">{t('skillsLabel')}</p>
          <p className="text-text">{profile.skills ?? '—'}</p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-text-muted">{t('careerSummaryLabel')}</p>
          <p className="text-text">{profile.careerSummary ?? '—'}</p>
        </div>
      </Card>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-text">{t('documentsSection')}</h2>
        {profile.documents.map((document) => (
          <DocumentReviewRow
            key={document.id}
            document={document}
            profileId={profileId}
            // Both mutations are shared across every document row (confirmed 2026-12-02, same
            // bug class as MyApplicationsPage's withdraw button) — scope to this row's own
            // document the same way `rejectError` below already does, or approving/rejecting one
            // document would show every other row as busy too.
            isApproving={approveDocument.isPending && approveDocument.variables === document.id}
            isRejecting={rejectDocument.isPending && rejectDocument.variables?.documentId === document.id}
            rejectError={
              rejectDocument.variables?.documentId === document.id
                ? errorMessage(rejectDocument.error)
                : undefined
            }
            onApprove={() => approveDocument.mutate(document.id)}
            onReject={(reason, onDone) =>
              rejectDocument.mutate({ documentId: document.id, reason }, { onSuccess: onDone })
            }
          />
        ))}
      </section>

      {canDecideProfile && (
        <section className="flex flex-col gap-2">
          {!showRejectProfile ? (
            <div className="flex flex-col gap-2">
              {!allRequiredDocumentsApproved && (
                <p className="text-sm text-content-tertiary">{t('autoApproveHint')}</p>
              )}
              <div className="flex flex-wrap gap-2">
                {canApproveProfile && (
                  <Button
                    variant="primary"
                    disabled={approveProfile.isPending}
                    loading={approveProfile.isPending}
                    onClick={() => approveProfile.mutate()}
                  >
                    {t('approveProfile')}
                  </Button>
                )}
                <Button variant="danger" onClick={() => setShowRejectProfile(true)}>
                  {t('rejectProfile')}
                </Button>
              </div>
              {approveProfile.error && (
                <p className="text-sm text-danger">{errorMessage(approveProfile.error)}</p>
              )}
            </div>
          ) : (
            <ReasonForm
              confirmLabel={t('rejectProfile')}
              isSubmitting={rejectProfile.isPending}
              error={errorMessage(rejectProfile.error)}
              onConfirm={(reason) => {
                rejectProfile.mutate(reason, { onSuccess: () => setShowRejectProfile(false) })
              }}
              onCancel={() => setShowRejectProfile(false)}
            />
          )}
        </section>
      )}

      {canSuspend && (
        <section className="flex flex-col gap-2">
          {!showSuspend ? (
            <Button variant="danger" onClick={() => setShowSuspend(true)} className="self-start">
              {t('suspendProfile')}
            </Button>
          ) : (
            <ReasonForm
              confirmLabel={t('suspendProfile')}
              isSubmitting={suspendProfile.isPending}
              error={errorMessage(suspendProfile.error)}
              onConfirm={(reason) => {
                suspendProfile.mutate(reason, { onSuccess: () => setShowSuspend(false) })
              }}
              onCancel={() => setShowSuspend(false)}
            />
          )}
        </section>
      )}

      {canReinstate && (
        <section className="flex flex-col gap-2">
          {!showReinstate ? (
            <Button onClick={() => setShowReinstate(true)} className="self-start">
              {t('reinstateProfile')}
            </Button>
          ) : (
            <ReasonForm
              confirmLabel={t('reinstateProfile')}
              confirmTone="primary"
              isSubmitting={reinstateProfile.isPending}
              error={errorMessage(reinstateProfile.error)}
              onConfirm={(reason) => {
                reinstateProfile.mutate(reason, { onSuccess: () => setShowReinstate(false) })
              }}
              onCancel={() => setShowReinstate(false)}
            />
          )}
        </section>
      )}
    </div>
  )
}
