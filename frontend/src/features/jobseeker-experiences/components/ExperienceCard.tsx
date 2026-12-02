import { useTranslation } from 'react-i18next'
import type { JobSeekerExperience } from '../types/jobSeekerExperience.types'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'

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
      {/* dir="ltr" — otherwise the surrounding RTL context visually reverses the "start — end"
          order even though the DOM order here is correct (confirmed 2026-12-02). */}
      <span className="text-sm text-text-muted" dir="ltr">
        {experience.startDate} — {experience.endDate}
      </span>
      {experience.responsibilities && (
        <p className="text-sm text-text">{experience.responsibilities}</p>
      )}
    </Card>
  )
}
