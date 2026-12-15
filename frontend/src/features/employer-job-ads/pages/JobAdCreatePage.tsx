import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { JobAdForm } from '../components/JobAdForm'
import { useCreateJobAd } from '../api/employerJobAds.queries'
import { useMyEmployerOffices } from '@/features/employer-profile/api/employerProfile.queries'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { LoadingState } from '@/shared/ui/LoadingState'

export default function JobAdCreatePage() {
  const { t } = useTranslation('employerJobAds')
  const navigate = useNavigate()
  const create = useCreateJobAd()
  const { data: offices, isLoading: officesLoading } = useMyEmployerOffices()

  // Needs at least one Approved office to pick from (confirmed 2026-11-24: an employer may post
  // through any office it's Approved at, chosen per ad — JobAdForm's own office picker).
  const hasApprovedOffice = (offices ?? []).some((o) => o.verificationStatus === 'Approved')
  // 2026-12-15 (E2E): a company that already sent its profile was told to "complete and send it"
  // — say where it actually stands instead.
  const statuses = (offices ?? []).map((o) => o.verificationStatus)
  const blockedMessage = statuses.some((s) => s === 'Submitted' || s === 'UnderReview')
    ? t('profileWaitingForOffice')
    : statuses.includes('Suspended')
      ? t('cooperationStoppedByOffice')
      : statuses.includes('Rejected')
        ? t('profileRejectedByOffice')
        : t('profileIncompleteWarning')
  const isWaiting = blockedMessage === t('profileWaitingForOffice')

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <Link
        to="/employer/job-advertisements"
        className="text-sm font-medium text-primary hover:underline"
      >
        {t('backToList')}
      </Link>
      <PageHeader title={t('createAction')} />

      {officesLoading && <LoadingState />}

      {!officesLoading && !hasApprovedOffice && (
        <Card className={isWaiting ? 'flex flex-col gap-3 border-warning bg-warning/10' : 'flex flex-col gap-3 border-danger/30 bg-danger/5'}>
          <p className={isWaiting ? 'text-sm font-medium text-text' : 'text-sm font-medium text-danger'}>{blockedMessage}</p>
          <Link to="/company-profile" className="self-start">
            <Button variant="primary">{isWaiting ? t('viewProfileStatusAction') : t('completeProfileAction')}</Button>
          </Link>
        </Card>
      )}

      {!officesLoading && hasApprovedOffice && (
        <Card>
          <JobAdForm
            isSubmitting={create.isPending}
            submitError={create.error instanceof ApiError ? create.error.messages[0] : undefined}
            onSubmit={(values) =>
              create.mutate(values, {
                onSuccess: (ad) => {
                  void navigate(`/employer/job-advertisements/${ad.id}`)
                },
              })
            }
          />
        </Card>
      )}
    </div>
  )
}
