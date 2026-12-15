import { useTranslation } from 'react-i18next'
import type { RequiredLanguageResponse } from '@/shared/lib/jobRequirements'

export type JobRequirementsDisplay = {
  requiredJobTitle: string | null
  requiredCareerLevel: string | null
  requiredDetailedCareerLevel: string | null
  requiredComputerSkills: boolean
  requiredEducationLevel: string | null
  requiredConscription: string | null
  requiredLanguages: RequiredLanguageResponse[]
}

/** Read-only rows for a job ad's structured requirements — the same rendering on the employer,
 * office and public detail pages. Each row is a grid cell; place it inside the page's own grid.
 * `categoryName` is optional so pages that already show the category elsewhere can omit it. */
export function JobRequirementsDetails({
  requirements,
  categoryName,
  hideUnset = false,
}: {
  requirements: JobRequirementsDisplay
  categoryName?: string | null
  /** 2026-12-15 (UX review): the public job page shows only what the ad actually asks for — no
   * rows of "غير ملزم". The employer and office pages keep every row (they check the whole ad). */
  hideUnset?: boolean
}) {
  const { t } = useTranslation('jobRequirements')
  const notRequired = t('notRequired')
  const r = requirements

  const rows: { label: string; value: string; wide?: boolean }[] = []
  if (categoryName !== undefined)
    rows.push({ label: t('categoryLabel'), value: categoryName ?? '—' })
  rows.push({ label: t('jobTitleLabel'), value: r.requiredJobTitle ?? t('anyJobTitle') })
  rows.push({
    label: t('careerLevelLabel'),
    value: r.requiredCareerLevel ? t(`careerLevel.${r.requiredCareerLevel}`) : notRequired,
  })
  // Only applies to the engineering category, so it's shown only when actually set.
  if (r.requiredDetailedCareerLevel) {
    rows.push({
      label: t('detailedCareerLevelLabel'),
      value: t(`detailedCareerLevel.${r.requiredDetailedCareerLevel}`),
    })
  }
  rows.push({
    label: t('educationLevelLabel'),
    value: r.requiredEducationLevel ? t(`educationLevel.${r.requiredEducationLevel}`) : notRequired,
  })
  rows.push({
    label: t('computerSkillsLabel'),
    value: r.requiredComputerSkills ? t('computerSkillsRequired') : notRequired,
  })
  rows.push({
    label: t('conscriptionLabel'),
    value: r.requiredConscription ? t(`conscription.${r.requiredConscription}`) : notRequired,
  })
  rows.push({
    label: t('languagesLabel'),
    value:
      r.requiredLanguages.length > 0
        ? r.requiredLanguages
            .map((l) =>
              t('languageAtLeast', {
                language: t(`language.${l.languageCode}`),
                level: t(`languageLevel.${l.minLevel}`),
              }),
            )
            .join('، ')
        : notRequired,
    wide: true,
  })

  const shown = hideUnset ? rows.filter((row) => row.value !== notRequired) : rows

  return (
    <>
      {shown.map((row) => (
        <div key={row.label} className={row.wide ? 'col-span-1 sm:col-span-2' : undefined}>
          <p className="text-text-muted">{row.label}</p>
          <p className="text-text">{row.value}</p>
        </div>
      ))}
    </>
  )
}
