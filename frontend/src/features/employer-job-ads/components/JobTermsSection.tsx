import clsx from 'clsx'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useGovernorates } from '@/features/governorates'
import { useCities } from '@/features/cities'
import { Select } from '@/shared/ui/Select'
import { TextInput, TextArea } from '@/shared/ui/TextInput'
import {
  EXPERIENCE_RANGES,
  REQUIRABLE_GENDERS,
  SOCIAL_STATUSES,
  WEEK_DAYS,
  WORK_SHIFTS,
  type ExperienceRangeCode,
  type JobTermsValue,
  type RequirableGenderCode,
  type SocialStatusCode,
  type WorkShiftCode,
} from '@/shared/lib/jobTerms'

/** The job-ad terms added 2026-12-03 (product owner): extra matched conditions, working shifts,
 *  salary & benefits, and "أخرى". Controlled (value/onChange), shared by the employer's form and
 *  the office's edit form like JobRequirementsSection. Every "نعم" that opens more fields only
 *  shows them when chosen. */
export function JobTermsSection({
  value,
  onChange,
  salaryMin,
  onSalaryMinChange,
  salaryMinError,
  computerSkillsRequired,
  error,
  idPrefix = 'terms',
  className,
}: {
  value: JobTermsValue
  onChange: (next: JobTermsValue) => void
  salaryMin: string
  onSalaryMinChange: (next: string) => void
  salaryMinError?: string
  /** From the requirements block — the computer-skills note only applies when it's required. */
  computerSkillsRequired: boolean
  error?: string
  idPrefix?: string
  className?: string
}) {
  const { t } = useTranslation('jobRequirements')
  const { data: governorates } = useGovernorates()
  const selectedGovernorateId = governorates?.find((g) => g.name === value.residenceGovernorate)?.id
  const { data: areas } = useCities(selectedGovernorateId)

  function patch(changes: Partial<JobTermsValue>) {
    onChange({ ...value, ...changes })
  }

  function toggleShift(shift: WorkShiftCode, on: boolean) {
    patch({
      workShifts: on
        ? [...value.workShifts, { shift, from: '', to: '' }].sort(
            (a, b) => WORK_SHIFTS.indexOf(a.shift) - WORK_SHIFTS.indexOf(b.shift),
          )
        : value.workShifts.filter((w) => w.shift !== shift),
    })
  }

  function updateShift(shift: WorkShiftCode, changes: { from?: string; to?: string }) {
    patch({ workShifts: value.workShifts.map((w) => (w.shift === shift ? { ...w, ...changes } : w)) })
  }

  return (
    <div className={clsx('flex flex-col gap-4', className)}>
      {/* ---- Matched conditions ---- */}
      <Block title={t('terms.conditionsTitle')} hint={t('terms.conditionsHint')}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            id={`${idPrefix}-experience`}
            label={t('experienceLabel')}
            value={value.requiredExperience ?? ''}
            onChange={(e) => patch({ requiredExperience: (e.target.value || null) as ExperienceRangeCode | null })}
          >
            <option value="">{t('notRequired')}</option>
            {EXPERIENCE_RANGES.map((v) => (
              <option key={v} value={v}>
                {t(`experience.${v}`)}
              </option>
            ))}
          </Select>

          <div className="flex flex-col gap-1.5">
            <span className="text-[14px] font-bold text-content-primary">{t('terms.ageLabel')}</span>
            <div className="grid grid-cols-2 gap-2">
              <TextInput
                id={`${idPrefix}-ageMin`}
                type="number"
                inputMode="numeric"
                min={15}
                max={80}
                placeholder={t('terms.ageFrom')}
                aria-label={`${t('terms.ageLabel')} ${t('terms.ageFrom')}`}
                value={value.requiredAgeMin}
                onChange={(e) => patch({ requiredAgeMin: e.target.value })}
              />
              <TextInput
                id={`${idPrefix}-ageMax`}
                type="number"
                inputMode="numeric"
                min={15}
                max={80}
                placeholder={t('terms.ageTo')}
                aria-label={`${t('terms.ageLabel')} ${t('terms.ageTo')}`}
                value={value.requiredAgeMax}
                onChange={(e) => patch({ requiredAgeMax: e.target.value })}
              />
            </div>
          </div>

          <Select
            id={`${idPrefix}-gender`}
            label={t('terms.genderLabel')}
            value={value.requiredGender ?? ''}
            onChange={(e) => patch({ requiredGender: (e.target.value || null) as RequirableGenderCode | null })}
          >
            <option value="">{t('terms.genderBoth')}</option>
            {REQUIRABLE_GENDERS.map((g) => (
              <option key={g} value={g}>
                {t(`gender.${g}`)}
              </option>
            ))}
          </Select>

          <Select
            id={`${idPrefix}-socialStatus`}
            label={t('terms.socialStatusLabel')}
            value={value.requiredSocialStatus ?? ''}
            onChange={(e) => patch({ requiredSocialStatus: (e.target.value || null) as SocialStatusCode | null })}
          >
            <option value="">{t('notRequired')}</option>
            {SOCIAL_STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(`terms.socialStatus.${s}`)}
              </option>
            ))}
          </Select>

          <YesNo
            name={`${idPrefix}-students`}
            label={t('terms.studentsAllowedLabel')}
            value={value.studentsAllowed}
            onChange={(v) => patch({ studentsAllowed: v })}
          />

          <YesNo
            name={`${idPrefix}-nearResidence`}
            label={t('terms.nearResidenceLabel')}
            value={value.requireNearResidence}
            onChange={(v) =>
              patch(v ? { requireNearResidence: true } : { requireNearResidence: false, residenceGovernorate: '', residenceArea: '' })
            }
          />

          {value.requireNearResidence && (
            <>
              <Select
                key={governorates ? 'gov-loaded' : 'gov-loading'}
                id={`${idPrefix}-residenceGovernorate`}
                label={t('terms.nearResidenceGovernorate')}
                value={value.residenceGovernorate}
                onChange={(e) => patch({ residenceGovernorate: e.target.value, residenceArea: '' })}
              >
                <option value="">—</option>
                {(governorates ?? []).map((g) => (
                  <option key={g.id} value={g.name}>
                    {g.name}
                  </option>
                ))}
              </Select>
              <Select
                key={areas ? `areas-${selectedGovernorateId}` : 'areas-loading'}
                id={`${idPrefix}-residenceArea`}
                label={t('terms.nearResidenceArea')}
                disabled={!selectedGovernorateId}
                value={value.residenceArea}
                onChange={(e) => patch({ residenceArea: e.target.value })}
              >
                <option value="">{t('terms.anyArea')}</option>
                {(areas ?? []).map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </>
          )}

          {computerSkillsRequired && (
            <div className="sm:col-span-2">
              <TextInput
                id={`${idPrefix}-computerNote`}
                label={t('terms.computerSkillsNoteLabel')}
                value={value.computerSkillsNote}
                maxLength={300}
                onChange={(e) => patch({ computerSkillsNote: e.target.value })}
              />
            </div>
          )}

          <div className="sm:col-span-2">
            <TextInput
              id={`${idPrefix}-languagesNote`}
              label={t('terms.languagesNoteLabel')}
              value={value.languagesNote}
              maxLength={300}
              onChange={(e) => patch({ languagesNote: e.target.value })}
            />
          </div>
        </div>
      </Block>

      {/* ---- Working shifts + weekly off ---- */}
      <Block title={t('terms.shiftsTitle')} hint={t('terms.shiftsHint')}>
        <div className="flex flex-col gap-3">
          {WORK_SHIFTS.map((shift) => {
            const chosen = value.workShifts.find((w) => w.shift === shift)
            return (
              <div key={shift} className="grid grid-cols-1 items-end gap-2 sm:grid-cols-[10rem_1fr_1fr]">
                <label className="flex h-12 items-center gap-2 text-sm font-medium text-text">
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    checked={!!chosen}
                    onChange={(e) => toggleShift(shift, e.target.checked)}
                  />
                  {t(`terms.shift.${shift}`)}
                </label>
                {chosen && (
                  <>
                    <TextInput
                      id={`${idPrefix}-${shift}-from`}
                      type="time"
                      label={t('terms.timeFrom')}
                      value={chosen.from}
                      onChange={(e) => updateShift(shift, { from: e.target.value })}
                    />
                    <TextInput
                      id={`${idPrefix}-${shift}-to`}
                      type="time"
                      label={t('terms.timeTo')}
                      value={chosen.to}
                      onChange={(e) => updateShift(shift, { to: e.target.value })}
                    />
                  </>
                )}
              </div>
            )
          })}
        </div>

        <div className="flex flex-col gap-2 border-t border-border-primary pt-4">
          <span className="text-[14px] font-bold text-content-primary">{t('terms.weeklyOffLabel')}</span>
          <div className="flex flex-wrap gap-2">
            {WEEK_DAYS.map((day) => {
              const on = value.weeklyOffDays.includes(day)
              return (
                <label
                  key={day}
                  className={clsx(
                    'flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3 text-sm font-medium',
                    on ? 'border-brand bg-brand-soft text-brand' : 'border-border-primary text-text',
                  )}
                >
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    checked={on}
                    onChange={(e) =>
                      patch({
                        weeklyOffDays: e.target.checked
                          ? WEEK_DAYS.filter((d) => d === day || value.weeklyOffDays.includes(d))
                          : value.weeklyOffDays.filter((d) => d !== day),
                      })
                    }
                  />
                  {t(`terms.day.${day}`)}
                </label>
              )
            })}
          </div>
        </div>
      </Block>

      {/* ---- Salary & benefits ---- */}
      <Block title={t('terms.salaryTitle')}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextInput
            id={`${idPrefix}-salaryMin`}
            type="number"
            inputMode="numeric"
            min={0}
            label={t('terms.salaryMinLabel')}
            error={salaryMinError}
            value={salaryMin}
            onChange={(e) => onSalaryMinChange(e.target.value)}
          />
          <TextInput
            id={`${idPrefix}-commissions`}
            label={t('terms.commissionsLabel')}
            value={value.commissions}
            maxLength={300}
            onChange={(e) => patch({ commissions: e.target.value })}
          />
          <YesNo
            name={`${idPrefix}-socialInsurance`}
            label={t('terms.socialInsuranceLabel')}
            value={value.socialInsurance}
            onChange={(v) => patch({ socialInsurance: v })}
          />
          <YesNo
            name={`${idPrefix}-healthInsurance`}
            label={t('terms.healthInsuranceLabel')}
            value={value.healthInsurance}
            onChange={(v) => patch({ healthInsurance: v })}
          />
          <TextInput
            id={`${idPrefix}-annualRaise`}
            label={t('terms.annualRaiseLabel')}
            value={value.annualRaise}
            maxLength={300}
            onChange={(e) => patch({ annualRaise: e.target.value })}
          />
          <TextInput
            id={`${idPrefix}-allowances`}
            label={t('terms.allowancesLabel')}
            value={value.allowances}
            maxLength={300}
            onChange={(e) => patch({ allowances: e.target.value })}
          />
          <YesNo
            name={`${idPrefix}-transport`}
            label={t('terms.transportLabel')}
            value={value.transportProvided}
            onChange={(v) => patch({ transportProvided: v })}
          />
          <YesNo
            name={`${idPrefix}-accommodation`}
            label={t('terms.accommodationLabel')}
            value={value.accommodationProvided}
            onChange={(v) => patch({ accommodationProvided: v })}
          />
        </div>
      </Block>

      {/* ---- Other ---- */}
      <Block title={t('terms.otherTitle')}>
        <TextArea
          id={`${idPrefix}-other`}
          label={t('terms.otherLabel')}
          placeholder={t('terms.otherPlaceholder')}
          rows={3}
          maxLength={2000}
          value={value.otherDetails}
          onChange={(e) => patch({ otherDetails: e.target.value })}
        />
      </Block>

      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  )
}

function Block({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-300 border border-border-primary p-4">
      <div>
        <h2 className="text-[16px] font-bold text-content-primary">{title}</h2>
        {hint && <p className="mt-0.5 text-xs text-content-tertiary">{hint}</p>}
      </div>
      {children}
    </section>
  )
}

function YesNo({
  name,
  label,
  value,
  onChange,
}: {
  name: string
  label: string
  value: boolean
  onChange: (next: boolean) => void
}) {
  const { t } = useTranslation('jobRequirements')
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-[14px] font-bold text-content-primary">{label}</legend>
      <div className="flex h-12 items-center gap-5">
        <label className="flex items-center gap-2 text-sm font-medium text-text">
          <input type="radio" name={name} className="size-4 accent-primary" checked={value} onChange={() => onChange(true)} />
          {t('terms.yes')}
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-text">
          <input type="radio" name={name} className="size-4 accent-primary" checked={!value} onChange={() => onChange(false)} />
          {t('terms.no')}
        </label>
      </div>
    </fieldset>
  )
}
