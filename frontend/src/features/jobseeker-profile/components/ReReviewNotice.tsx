import { useTranslation } from 'react-i18next'
import { useJobSeekerSubject } from '@/shared/jobSeekerSubject'
import { useMyJobSeekerOffices } from '../api/jobSeekerProfile.queries'

/**
 * 2026-12-16 (product owner): an approved job seeker is told, before saving, that a change here
 * sends the profile back to the office's review (JobSeekerReReview on the backend) — and that
 * applying waits until the office approves again. Shown only while some office has approved them;
 * works for the seeker and for data entry's worker page (same profile subject).
 */
export function ReReviewNotice({ about }: { about: 'list' | 'profile' | 'documents' }) {
  const { t } = useTranslation('jobSeekerProfile')
  const { data: offices } = useMyJobSeekerOffices()
  const isWorker = !!useJobSeekerSubject().workerId
  if (!offices?.some((o) => o.reviewStatus === 'Approved')) return null

  return (
    <p className="rounded-md border border-warning/30 bg-warning/5 p-3 text-sm text-content-primary">
      {t(`${isWorker ? 'reReviewNoticeWorker' : 'reReviewNotice'}.${about}`)}
    </p>
  )
}
