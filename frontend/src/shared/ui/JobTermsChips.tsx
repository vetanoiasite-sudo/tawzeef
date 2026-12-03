import clsx from 'clsx'
import { useTranslation } from 'react-i18next'

export type JobChipsSource = {
  salaryMin: number | null
  requiredExperience: string | null
  workShifts: string[]
  socialInsurance: boolean
  healthInsurance: boolean
  transportProvided: boolean
  accommodationProvided: boolean
}

/** The job card's quick facts (2026-12-03): minimum salary, experience, shifts and benefit
 *  badges — shared by the jobs list and the home page cards so they never differ. */
export function JobTermsChips({ job, chipClassName }: { job: JobChipsSource; chipClassName?: string }) {
  const { t } = useTranslation('jobRequirements')
  const chips: { key: string; label: string; highlight?: boolean }[] = []

  if (job.salaryMin != null) chips.push({ key: 'salary', label: t('terms.salaryMinValue', { amount: job.salaryMin }), highlight: true })
  if (job.requiredExperience && job.requiredExperience !== 'NoExperience')
    chips.push({ key: 'exp', label: t(`experience.${job.requiredExperience}`) })
  for (const shift of job.workShifts) chips.push({ key: `shift-${shift}`, label: t(`terms.shift.${shift}`) })
  if (job.socialInsurance) chips.push({ key: 'social', label: t('terms.badgeSocialInsurance'), highlight: true })
  if (job.healthInsurance) chips.push({ key: 'health', label: t('terms.badgeHealthInsurance'), highlight: true })
  if (job.transportProvided) chips.push({ key: 'transport', label: t('terms.badgeTransport'), highlight: true })
  if (job.accommodationProvided) chips.push({ key: 'accommodation', label: t('terms.badgeAccommodation'), highlight: true })

  return (
    <>
      {chips.map((chip) => (
        <span
          key={chip.key}
          className={clsx(
            'rounded-full px-2.5 py-1 text-xs font-medium',
            chip.highlight ? 'bg-brand-soft text-brand' : 'bg-surface-muted text-text-muted',
            chipClassName,
          )}
        >
          {chip.label}
        </span>
      ))}
    </>
  )
}
