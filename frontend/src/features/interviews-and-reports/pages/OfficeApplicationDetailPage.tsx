import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import { ApplicationSteps } from '../components/ApplicationSteps'
import { HiringFollowUpPanel } from '../components/HiringFollowUpPanel'
import { useApplicationFlow } from '../api/interviewsAndReports.queries'
import { Card } from '@/shared/ui/Card'
import { LoadingState } from '@/shared/ui/LoadingState'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'
import { formatDate } from '@/shared/lib/arabicDates'

/**
 * The office's view of one application (2026-12-09): the same steps the company works through
 * (read-only — the company decides, interviews and hires), then the office's own part: the
 * one-month hiring follow-up.
 */
export default function OfficeApplicationDetailPage() {
  const { t } = useTranslation('interviewsAndReports')
  const { id } = useParams<{ id: string }>()
  const applicationId = id ?? ''
  const { data: flow, isLoading, error } = useApplicationFlow(applicationId)

  if (error) return <QueryErrorState error={error} />
  if (isLoading || !flow) return <LoadingState />

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link to={`/office/job-advertisements/${flow.jobAdvertisementId}/applicants`} className="text-sm font-medium text-primary hover:underline">
        عودة للمتقدمين على "{flow.adTitle}"
      </Link>

      <Card className="flex flex-col gap-1">
        <h1 className="text-xl font-bold text-content-primary">{flow.jobSeekerName}</h1>
        <p className="text-sm text-text-muted">
          قدّم على "{flow.adTitle}" عند {flow.employerDisplayName} يوم {formatDate(flow.appliedAt)}
        </p>
      </Card>

      <ApplicationSteps flow={flow} mode="office" />

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-text">{t('hiringFollowUpSection')}</h2>
        <HiringFollowUpPanel applicationId={applicationId} canManage />
      </section>
    </div>
  )
}
