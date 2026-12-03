import { useTranslation } from 'react-i18next'
import type { JobSeekerExperience } from '../types/jobSeekerExperience.types'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'

/** "من 2021-01-01 إلى 2024-06-01" / "… إلى حتى الآن" — worded so the order reads correctly
 * in RTL without forcing dir="ltr" (which reversed it for Arabic readers). Shared with the
 * office/employer views of a job seeker. */
export function formatExperienceRange(
  experience: Pick<JobSeekerExperience, 'startDate' | 'endDate'>,
  t: (key: string) => string,
): string {
  const from = `${t('jobSeekerExperiences:rangeFrom')} ${experience.startDate}`
  return experience.endDate
    ? `${from} ${t('jobSeekerExperiences:rangeTo')} ${experience.endDate}`
    : `${from} ${t('jobSeekerExperiences:present')}`
}

export function ExperienceCard({
  experience,
  isDeleting,
  onDelete,
}: {
  experience: JobSeekerExperience
  isDeleting: boolean
  onDelete: () => void
}) {
  const { t } = useTranslation('jobSeekerExperiences')

  return (
    <Card className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium text-text">
          {experience.companyName} — {experience.jobTitle}
        </span>
        <Button variant="danger" disabled={isDeleting} onClick={onDelete}>
          {t('delete')}
        </Button>
      </div>
      <span className="text-sm text-text-muted">
        {formatExperienceRange(experience, t)}
      </span>
      {experience.responsibilities && (
        <p className="text-sm text-text">{experience.responsibilities}</p>
      )}
    </Card>
  )
}
