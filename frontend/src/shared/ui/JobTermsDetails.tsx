import { useTranslation } from 'react-i18next'
import { WEEK_DAYS, type JobTermsResponse } from '@/shared/lib/jobTerms'

/** Read-only job terms (2026-12-03) in three blocks — conditions, shifts & weekly off, salary &
 *  benefits — plus "أخرى". Same rendering on the employer, office and public pages. Empty values
 *  are skipped, so an ad without terms renders only what it has. */
export function JobTermsDetails({
  terms,
  salaryMin,
  hideUnset = false,
}: {
  terms: JobTermsResponse
  salaryMin: number | null
  /** 2026-12-15 (UX review): the public job page drops rows that say nothing — "الجنس: الاتنين",
   * "قرب السكن: لا" and benefits the job doesn't give (تأمينات/مواصلات/إقامة: لا). The employer and
   * office pages keep every row. */
  hideUnset?: boolean
}) {
  const { t } = useTranslation('jobRequirements')
  const yesNo = (v: boolean) => (v ? t('terms.yes') : t('terms.no'))

  const conditions: { label: string; value: string }[] = []
  if (terms.requiredExperience)
    conditions.push({
      label: t('experienceLabel'),
      value: t(`experience.${terms.requiredExperience}`),
    })
  const { requiredAgeMin: ageMin, requiredAgeMax: ageMax } = terms
  const age =
    ageMin != null && ageMax != null
      ? t('terms.ageValue', { min: ageMin, max: ageMax })
      : ageMin != null
        ? t('terms.ageMinOnly', { min: ageMin })
        : ageMax != null
          ? t('terms.ageMaxOnly', { max: ageMax })
          : null
  if (age) conditions.push({ label: t('terms.ageLabel'), value: age })
  if (!hideUnset || terms.requiredGender)
    conditions.push({
      label: t('terms.genderLabel'),
      value: terms.requiredGender ? t(`gender.${terms.requiredGender}`) : t('terms.genderBoth'),
    })
  if (terms.requiredSocialStatus)
    conditions.push({
      label: t('terms.socialStatusLabel'),
      value: t(`terms.socialStatus.${terms.requiredSocialStatus}`),
    })
  conditions.push({ label: t('terms.studentsAllowedLabel'), value: yesNo(terms.studentsAllowed) })
  if (!hideUnset || (terms.requireNearResidence && terms.residenceGovernorate))
    conditions.push({
      label: t('terms.nearResidenceLabel'),
      value:
        terms.requireNearResidence && terms.residenceGovernorate
          ? t('terms.nearResidenceValue', {
              place: terms.residenceArea
                ? `${terms.residenceArea} — ${terms.residenceGovernorate}`
                : terms.residenceGovernorate,
            })
          : t('terms.no'),
    })
  if (terms.computerSkillsNote)
    conditions.push({ label: t('terms.computerSkillsNoteLabel'), value: terms.computerSkillsNote })
  if (terms.languagesNote)
    conditions.push({ label: t('languagesLabel'), value: terms.languagesNote })

  const benefits: { label: string; value: string }[] = []
  if (salaryMin != null)
    benefits.push({
      label: t('terms.salaryMinLabel'),
      value: t('terms.salaryMinValue', { amount: salaryMin }),
    })
  if (terms.commissions)
    benefits.push({ label: t('terms.commissionsLabel'), value: terms.commissions })
  const flag = (label: string, value: boolean) => {
    if (!hideUnset || value) benefits.push({ label, value: yesNo(value) })
  }
  flag(t('terms.socialInsuranceLabel'), terms.socialInsurance)
  flag(t('terms.healthInsuranceLabel'), terms.healthInsurance)
  if (terms.annualRaise)
    benefits.push({ label: t('terms.annualRaiseLabel'), value: terms.annualRaise })
  if (terms.allowances)
    benefits.push({ label: t('terms.allowancesLabel'), value: terms.allowances })
  flag(t('terms.transportLabel'), terms.transportProvided)
  flag(t('terms.accommodationLabel'), terms.accommodationProvided)

  return (
    <div className="flex flex-col gap-5 text-sm">
      <Rows title={t('terms.conditionsTitle')} rows={conditions} />

      {(terms.workShifts.length > 0 || terms.weeklyOffDays.length > 0) && (
        <section className="flex flex-col gap-2">
          <h3 className="font-semibold text-text">{t('terms.shiftsTitle')}</h3>
          {terms.workShifts.length > 0 && (
            <ul className="flex flex-col gap-1">
              {terms.workShifts.map((w) => (
                <li key={w.shift} className="text-text">
                  {t(`terms.shift.${w.shift}`)}
                  {/* "من 09:00 إلى 17:00" in words, each time isolated — a bare "09:00 – 17:00"
                      reads reversed inside Arabic text. */}
                  {(w.from || w.to) && (
                    <span className="text-text-muted">
                      {' — '}
                      {w.from && (
                        <>
                          {t('terms.timeFrom')} <bdi>{w.from}</bdi>
                        </>
                      )}
                      {w.from && w.to && ' '}
                      {w.to && (
                        <>
                          {t('terms.timeTo')} <bdi>{w.to}</bdi>
                        </>
                      )}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
          {terms.weeklyOffDays.length > 0 && (
            <p className="text-text">
              <span className="text-text-muted">{t('terms.weeklyOffLabel')}: </span>
              {WEEK_DAYS.filter((d) => terms.weeklyOffDays.includes(d))
                .map((d) => t(`terms.day.${d}`))
                .join('، ')}
            </p>
          )}
        </section>
      )}

      <Rows title={t('terms.salaryTitle')} rows={benefits} />

      {terms.otherDetails && (
        <section className="flex flex-col gap-1">
          <h3 className="font-semibold text-text">{t('terms.otherTitle')}</h3>
          <p className="whitespace-pre-line text-text">{terms.otherDetails}</p>
        </section>
      )}
    </div>
  )
}

function Rows({ title, rows }: { title: string; rows: { label: string; value: string }[] }) {
  if (rows.length === 0) return null
  return (
    <section className="flex flex-col gap-2">
      <h3 className="font-semibold text-text">{title}</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label}>
            <p className="text-text-muted">{row.label}</p>
            <p className="text-text">{row.value}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
