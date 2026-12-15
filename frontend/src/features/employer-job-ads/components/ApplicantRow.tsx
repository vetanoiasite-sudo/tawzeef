import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import clsx from 'clsx'
import { useFilePreview } from '@/shared/hooks/useFilePreview'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { GatedField } from '@/shared/ui/GatedField'
import { FilePreviewModal } from '@/shared/ui/FilePreviewModal'
import type { ApplicantListItem } from '../types/employerJobAds.types'
import { formatDate } from '@/shared/lib/arabicDates'
import { STAGE_LABEL, STAGE_NEXT_STEP, isRejectedStage } from '@/shared/lib/applicationStages'
import { ApplicantMatchBadge } from '@/shared/ui/ApplicantMatchBadge'

/**
 * One applicant on the company's list (2026-12-09): name, match, where they stand and the next
 * step — everything is decided on the applicant's own page ("افتح المتقدم"), no dropdown here.
 */
export function ApplicantRow({ applicant }: { applicant: ApplicantListItem }) {
  const { t } = useTranslation('employerJobAds')
  const { preview, isLoading: isLoadingPreview, error: previewError, open: openPreview, close: closePreview } = useFilePreview()
  const isGated = applicant.cvDownloadUrl !== undefined && applicant.cvDownloadUrl !== null
  const stage = applicant.employerFacingStatus
  const next = applicant.withdrawnAt ? null : applicant.isAdPaid ? STAGE_NEXT_STEP[stage] : t('stepsLockedUntilPayment')
  const href = `/employer/applications/${applicant.applicationId}`

  return (
    <Card className={clsx('flex flex-col gap-4', applicant.withdrawnAt && 'opacity-70')}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Link to={href} className="font-semibold text-text hover:text-brand hover:underline">
            {applicant.jobSeekerName}
          </Link>
          <ApplicantMatchBadge percent={applicant.matchPercent} matched={applicant.matchedConditions} total={applicant.totalConditions} className="self-start" />
          <p className="text-xs text-text-muted">{t('appliedOn', { date: formatDate(applicant.appliedAt) })}</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {applicant.withdrawnAt ? (
            <span className="rounded-full bg-neutral/10 px-3 py-1 text-xs font-bold text-neutral">{t('withdrawn')}</span>
          ) : (
            <span className={clsx('rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap',
              stage === 'Hired' ? 'bg-success/10 text-success'
                : stage === 'ContactedInterviewScheduled' ? 'bg-brand-soft text-brand'
                  : isRejectedStage(stage) ? 'bg-danger/10 text-danger' : 'bg-surface-muted text-content-secondary')}>
              {STAGE_LABEL[stage]}
            </span>
          )}
          {next && <span className="text-xs text-text-muted">{next}</span>}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium text-text">{t('columnContact')}</span>
        {isGated ? (
          <div className="flex flex-col gap-0.5 text-sm text-text">
            {applicant.phone && <span dir="ltr" className="self-start">{applicant.phone}</span>}
            {applicant.email && <span dir="ltr" className="self-start break-all">{applicant.email}</span>}
          </div>
        ) : (
          <GatedField reason={t('dataLockedUntilPayment')} />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-surface-muted pt-3">
        <Link to={href}>
          <Button>{t('openApplicant')}</Button>
        </Link>
        {isGated && applicant.hasApprovedCv && (
          <Button variant="secondary" disabled={isLoadingPreview} onClick={() => applicant.cvDownloadUrl && void openPreview(applicant.cvDownloadUrl)}>
            {t('viewCv')}
          </Button>
        )}
        {isGated && !applicant.hasApprovedCv && <span className="text-sm text-text-muted">{t('noApprovedCv')}</span>}
      </div>

      {/* e.g. CV view limit reached / no approved CV — used to fail silently (2026-12-03). */}
      {previewError && <p className="text-sm text-danger">{previewError}</p>}
      {preview && <FilePreviewModal preview={preview} onClose={closePreview} />}
    </Card>
  )
}
