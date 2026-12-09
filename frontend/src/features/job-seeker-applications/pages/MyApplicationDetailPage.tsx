import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { useMyApplicationDetail } from '../api/jobSeekerApplications.queries'
import { InterviewPanel } from '@/features/interviews-and-reports/components/InterviewPanel'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { StatusTag } from '@/shared/ui/StatusTag'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'
import { formatDate } from '@/shared/lib/arabicDates'

/**
 * Confirmed 2026-12-02 (real complaint): the job seeker had no way to open one of their own
 * applications from the list and see anything beyond a one-line status tag — no interview
 * date/location, nothing. This reuses InterviewPanel in its read-only mode (`editable={false}`,
 * already built for the employer/office detail pages) rather than duplicating that UI.
 */
export default function MyApplicationDetailPage() {
  const { t } = useTranslation(['jobSeekerApplications', 'interviewsAndReports'])
  const { id } = useParams<{ id: string }>()
  const applicationId = id ?? ''

  const { data: application, isLoading } = useMyApplicationDetail(applicationId)

  if (isLoading) return <LoadingState />

  if (!application) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
        <Link to="/my-applications" className="text-sm font-medium text-primary hover:underline">
          {t('jobSeekerApplications:backToList')}
        </Link>
        <EmptyState message={t('jobSeekerApplications:notFound')} />
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link to="/my-applications" className="text-sm font-medium text-primary hover:underline">
        {t('jobSeekerApplications:backToList')}
      </Link>

      <PageHeader title={application.jobTitle} />

      <Card className="flex flex-col gap-3 text-sm">
        <p className="text-text">
          {t('jobSeekerApplications:columnEmployer')}: {application.employerDisplayName}
        </p>
        <p className="text-text">
          {t('jobSeekerApplications:columnAppliedAt')}:{' '}
          {formatDate(application.appliedAt)}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-text">{t('jobSeekerApplications:columnStatus')}:</span>
          {application.withdrawnAt ? (
            <StatusTag domain="applicationJobSeekerFacing" value="NotContacted" label={t('jobSeekerApplications:withdrawn')} />
          ) : (
            <StatusTag
              domain="applicationJobSeekerFacing"
              value={application.jobSeekerFacingStatus}
              label={t(`jobSeekerApplications:status.${application.jobSeekerFacingStatus}`)}
            />
          )}
        </div>
        <Link
          to={`/jobs/${application.jobAdvertisementId}`}
          className="self-start text-sm font-medium text-primary hover:underline"
        >
          {t('jobSeekerApplications:viewJobAd')}
        </Link>
      </Card>

      {!application.withdrawnAt && application.jobSeekerFacingStatus === 'ContactedInterviewScheduled' && (
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-semibold text-text">{t('interviewsAndReports:interviewSection')}</h2>
          <InterviewPanel applicationId={applicationId} editable={false} />
        </section>
      )}
    </div>
  )
}
