import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { employerJobAdsApi } from '../api/employerJobAds.api'
import { useApplicantProfile } from '../api/employerJobAds.queries'
import { useFilePreview } from '@/shared/hooks/useFilePreview'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { GatedField } from '@/shared/ui/GatedField'
import { LoadingState } from '@/shared/ui/LoadingState'
import { FilePreviewModal } from '@/shared/ui/FilePreviewModal'
import { JobSeekerBackgroundDetails } from '@/features/jobseeker-profile'
import { ApplicationSteps, useApplicationFlow } from '@/features/interviews-and-reports'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'
import { formatDate } from '@/shared/lib/arabicDates'
import { ApplicantMatchBadge } from '@/shared/ui/ApplicantMatchBadge'

/**
 * One page per applicant (2026-12-09, product owner: the dropdown + separate "المقابلة والتقارير"
 * page were unclear): who they are, then the steps — decide (interview or reject), the interview
 * and its result, the hire and its follow-up — each acted on right here. Served at
 * /employer/applications/:id and the older /employer/job-advertisements/:adId/applicants/:applicationId.
 * Contact info and the CV stay locked until the ad is paid; no verification documents, ever.
 */
export default function ApplicantProfilePage() {
  const { t } = useTranslation('employerJobAds')
  const params = useParams<{ id?: string; applicationId?: string }>()
  const id = params.applicationId ?? params.id ?? ''

  const { data: applicant, isLoading, error: loadError } = useApplicantProfile(id)
  const { data: flow, error: flowError } = useApplicationFlow(id)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const { preview, isLoading: isLoadingCv, error: previewError, open: openCv, close: closeCv } = useFilePreview()

  useEffect(() => {
    let cancelled = false
    let objectUrl: string | null = null
    if (applicant?.hasPhoto) {
      void employerJobAdsApi.getApplicantPhoto(id).then(({ blob }) => {
        if (cancelled) return
        objectUrl = URL.createObjectURL(blob)
        setPhotoUrl(objectUrl)
      })
    } else {
      void Promise.resolve().then(() => {
        if (!cancelled) setPhotoUrl(null)
      })
    }
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [applicant?.hasPhoto, id])

  if (loadError || flowError) return <QueryErrorState error={loadError ?? flowError} />

  if (isLoading || !applicant || !flow) {
    return <LoadingState />
  }

  // The API sends these as null (not omitted) until the ad is paid (2026-12-03).
  const isGated = applicant.phone == null && applicant.email == null

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link to={`/employer/job-advertisements/${flow.jobAdvertisementId}/applicants`} className="text-sm font-medium text-brand hover:underline">
        {t('backToApplicantsOf', { title: flow.adTitle })}
      </Link>

      <Card className="flex flex-wrap items-center gap-4">
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-primary bg-surface-muted">
          {photoUrl ? <img src={photoUrl} alt="" className="size-full object-cover" /> : <PersonIcon />}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h1 className="text-xl font-bold text-content-primary">{applicant.jobSeekerName}</h1>
          {applicant.jobTitle && <p className="text-sm font-semibold text-brand">{applicant.jobTitle}</p>}
          <p className="text-xs text-content-tertiary">
            {t('appliedForOn', { title: flow.adTitle, date: formatDate(applicant.appliedAt) })}
          </p>
          <ApplicantMatchBadge percent={applicant.matchPercent} matched={applicant.matchedConditions} total={applicant.totalConditions} className="mt-1 self-start" />
        </div>
      </Card>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">
          <ApplicationSteps flow={flow} mode="company" />
        </div>

        <Card className="flex flex-col gap-3">
          <h2 className="font-bold text-content-primary">{t('columnContact')}</h2>
          {isGated ? (
            <GatedField reason={t('dataLockedUntilPayment')} />
          ) : (
            <div className="flex flex-col gap-1 text-sm text-content-primary">
              {applicant.phone && <span dir="ltr" className="self-start">{applicant.phone}</span>}
              {applicant.email && <span dir="ltr" className="self-start break-all">{applicant.email}</span>}
            </div>
          )}
          {applicant.cvDownloadUrl && applicant.hasApprovedCv ? (
            <Button variant="secondary" className="self-start" disabled={isLoadingCv} onClick={() => applicant.cvDownloadUrl && void openCv(applicant.cvDownloadUrl)}>
              {t('viewCv')}
            </Button>
          ) : applicant.cvDownloadUrl ? (
            <p className="text-sm text-content-tertiary">{t('noApprovedCv')}</p>
          ) : (
            <GatedField reason={t('dataLockedUntilPayment')} />
          )}
          {/* e.g. CV view limit reached / no approved CV — used to fail silently (2026-12-03). */}
          {previewError && <p className="text-sm text-danger">{previewError}</p>}
        </Card>
      </div>

      <Card className="flex flex-col gap-4">
        <h2 className="font-bold text-content-primary">{t('applicantProfileTitle')}</h2>
        {/* No personal data for the company (2026-12-08): that stays with the office. */}
        <JobSeekerBackgroundDetails profile={applicant} hideJobTitle />
      </Card>

      {preview && <FilePreviewModal preview={preview} onClose={closeCv} />}
    </div>
  )
}

function PersonIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden className="text-content-tertiary">
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}
