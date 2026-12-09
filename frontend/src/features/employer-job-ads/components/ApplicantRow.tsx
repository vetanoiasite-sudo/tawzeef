import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { useFilePreview } from '@/shared/hooks/useFilePreview'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { Select } from '@/shared/ui/Select'
import { GatedField } from '@/shared/ui/GatedField'
import { FilePreviewModal } from '@/shared/ui/FilePreviewModal'
import type { ApplicantListItem, EmployerFacingStatusCode } from '../types/employerJobAds.types'
import { formatDate } from '@/shared/lib/arabicDates'
import { ApplicantMatchBadge } from '@/shared/ui/ApplicantMatchBadge'

const OUTCOMES: EmployerFacingStatusCode[] = [
  'NotYetContacted',
  'ContactedInterviewScheduled',
  'ContactedRefused',
  'NoResponseAfterContact',
]

export function ApplicantRow({
  adId,
  applicant,
  isUpdating,
  onUpdateOutcome,
}: {
  adId: string
  applicant: ApplicantListItem
  isUpdating: boolean
  onUpdateOutcome: (outcome: EmployerFacingStatusCode) => void
}) {
  const { t } = useTranslation('employerJobAds')
  const { preview, isLoading: isLoadingPreview, error: previewError, open: openPreview, close: closePreview } = useFilePreview()
  const isGated = applicant.cvDownloadUrl !== undefined && applicant.cvDownloadUrl !== null

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1.5">
          <p className="font-semibold text-text">{applicant.jobSeekerName}</p>
          <ApplicantMatchBadge
            percent={applicant.matchPercent}
            matched={applicant.matchedConditions}
            total={applicant.totalConditions}
            className="self-start"
          />
          <p className="text-xs text-text-muted">
            {t('appliedOn', { date: formatDate(applicant.appliedAt) })}
          </p>
        </div>
        {applicant.withdrawnAt && (
          <span className="rounded-full bg-neutral/10 px-2.5 py-1 text-xs font-medium text-neutral">
            {t('withdrawn')}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-text">{t('columnContact')}</span>
          {isGated ? (
            <div className="flex flex-col gap-0.5 text-sm text-text">
              {applicant.phone && <span>{applicant.phone}</span>}
              {applicant.email && <span>{applicant.email}</span>}
            </div>
          ) : (
            <GatedField reason={t('dataLockedUntilPayment')} />
          )}
        </div>

        {/* 2026-12-09: no contact result before the ad is paid (the server refuses it too). */}
        {applicant.isAdPaid ? (
          <Select
            label={t('columnOutcome')}
            value={applicant.employerFacingStatus}
            disabled={isUpdating || !!applicant.withdrawnAt}
            onChange={(e) => onUpdateOutcome(e.target.value as EmployerFacingStatusCode)}
            className="min-w-[200px]"
          >
            {OUTCOMES.map((o) => (
              <option key={o} value={o}>
                {t(`outcome.${o}`)}
              </option>
            ))}
          </Select>
        ) : (
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-text">{t('columnOutcome')}</span>
            <GatedField reason={t('outcomeLockedUntilPayment')} />
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-surface-muted pt-3">
        <Link to={`/employer/job-advertisements/${adId}/applicants/${applicant.applicationId}`}>
          <Button variant="secondary">{t('viewProfile')}</Button>
        </Link>
        {isGated && (
          <Button
            variant="secondary"
            disabled={isLoadingPreview}
            onClick={() => applicant.cvDownloadUrl && void openPreview(applicant.cvDownloadUrl)}
          >
            {t('viewCv')}
          </Button>
        )}
        <Link to={`/employer/applications/${applicant.applicationId}`}>
          <Button variant="ghost">{t('interviewAndReports')}</Button>
        </Link>
      </div>

      {/* e.g. CV view limit reached / no approved CV — used to fail silently (2026-12-03). */}
      {previewError && <p className="text-sm text-danger">{previewError}</p>}
      {preview && <FilePreviewModal preview={preview} onClose={closePreview} />}
    </Card>
  )
}
