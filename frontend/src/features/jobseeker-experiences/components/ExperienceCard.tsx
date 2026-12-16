import { useTranslation } from 'react-i18next'
import type { JobSeekerExperience } from '../types/jobSeekerExperience.types'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { formatDuration, formatMonthYear } from '@/shared/lib/arabicDates'

/** Shared with the office/employer views of a job seeker. "يناير 2022 – ديسمبر 2026 (4 سنين و11 شهر)" — 2026-12-08: was the raw "من 2022-01-08 إلى
 * 2026-12-01", hard to read and mirrored in RTL. */
export function formatExperienceRange(
  experience: Pick<JobSeekerExperience, 'startDate' | 'endDate'>,
  t: (key: string) => string,
): string {
  const from = formatMonthYear(experience.startDate) ?? experience.startDate
  const to = experience.endDate
    ? (formatMonthYear(experience.endDate) ?? experience.endDate)
    : t('jobSeekerExperiences:present')
  const duration = formatDuration(experience.startDate, experience.endDate)
  return duration ? `${from} – ${to} (${duration})` : `${from} – ${to}`
}

export function ExperienceCard({
  experience,
  isDeleting,
  onEdit,
  onDelete,
}: {
  experience: JobSeekerExperience
  isDeleting: boolean
  onEdit: () => void
  onDelete: () => void
}) {
  const { t } = useTranslation('jobSeekerExperiences')

  return (
    <Card className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium text-text">
          {experience.companyName} — {experience.jobTitle}
        </span>
        <div className="flex shrink-0 gap-2">
          <Button variant="secondary" onClick={onEdit}>
            {t('edit')}
          </Button>
          <Button variant="danger" disabled={isDeleting} onClick={onDelete}>
            {t('delete')}
          </Button>
        </div>
      </div>
      <span className="text-sm text-text-muted">{formatExperienceRange(experience, t)}</span>
      {experience.responsibilities && (
        <p className="text-sm text-text">{experience.responsibilities}</p>
      )}
    </Card>
  )
}
