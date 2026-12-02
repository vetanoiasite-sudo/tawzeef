import clsx from 'clsx'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useJobCategories } from '@/features/job-categories'
import { useJobTitleOptions } from '@/features/job-titles'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import {
  CONSCRIPTION_REQUIREMENTS,
  DETAILED_CAREER_LEVELS,
  ENGINEERING_CATEGORY_NAME,
  LANGUAGE_PROFICIENCY_LEVELS,
  REQUIRABLE_LANGUAGE_CODES,
  REQUIRED_CAREER_LEVELS,
  REQUIRED_EDUCATION_LEVELS,
  REQUIRED_YEARS_OF_EXPERIENCE_OPTIONS,
  type ConscriptionRequirementCode,
  type DetailedCareerLevelCode,
  type JobRequirementsValue,
  type LanguageProficiencyLevelCode,
  type RequirableLanguageCode,
  type RequiredCareerLevelCode,
  type RequiredEducationLevelCode,
} from '@/shared/lib/jobRequirements'

/** A job ad's structured requirements, mirroring the job seeker's own "البيانات الوظيفية".
 * Controlled (value/onChange) so it works in both the employer's RHF form and the office's
 * useState edit form. */
export function JobRequirementsSection({
  value,
  onChange,
  categoryError,
  idPrefix = 'req',
  className,
}: {
  value: JobRequirementsValue
  onChange: (next: JobRequirementsValue) => void
  categoryError?: string
  idPrefix?: string
  className?: string
}) {
  const { t } = useTranslation('jobRequirements')
  const { data: categories } = useJobCategories()
  const { data: jobTitleOptions } = useJobTitleOptions(value.categoryId || undefined)

  const selectedCategory = categories?.find((c) => c.id === value.categoryId)
  const isEngineering = selectedCategory?.name === ENGINEERING_CATEGORY_NAME

  function patch(changes: Partial<JobRequirementsValue>) {
    onChange({ ...value, ...changes })
  }

  // Legacy data can carry a detailed level on a non-engineering category — drop it once known.
  useEffect(() => {
    if (categories && value.categoryId && !isEngineering && value.requiredDetailedCareerLevel) {
      onChange({ ...value, requiredDetailedCareerLevel: null })
    }
  }, [categories, isEngineering, value, onChange])

  const titleMissingFromOptions =
    !!value.requiredJobTitle && !!jobTitleOptions && !jobTitleOptions.some((o) => o.name === value.requiredJobTitle)

  const pickedLanguages = new Set(value.requiredLanguages.map((l) => l.languageCode))
  const nextAvailableLanguage = REQUIRABLE_LANGUAGE_CODES.find((c) => !pickedLanguages.has(c))

  function updateLanguage(index: number, changes: Partial<JobRequirementsValue['requiredLanguages'][number]>) {
    patch({
      requiredLanguages: value.requiredLanguages.map((l, i) => (i === index ? { ...l, ...changes } : l)),
    })
  }

  return (
    <section className={clsx('flex flex-col gap-4 rounded-300 border border-border-primary p-4', className)}>
      <div>
        <h2 className="text-[16px] font-bold text-content-primary">{t('sectionTitle')}</h2>
        <p className="mt-0.5 text-xs text-content-tertiary">{t('sectionHint')}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Remount once options arrive so a preselected value renders selected. */}
        <Select
          key={categories ? 'categories-loaded' : 'categories-loading'}
          id={`${idPrefix}-categoryId`}
          label={t('categoryLabel')}
          value={value.categoryId}
          error={categoryError}
          onChange={(e) => {
            const nextId = e.target.value
            const nextCategory = categories?.find((c) => c.id === nextId)
            patch({
              categoryId: nextId,
              requiredJobTitle: null,
              requiredDetailedCareerLevel:
                nextCategory?.name === ENGINEERING_CATEGORY_NAME ? value.requiredDetailedCareerLevel : null,
            })
          }}
        >
          <option value="" disabled>
            {t('categoryPlaceholder')}
          </option>
          {(categories ?? []).map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>

        <Select
          key={jobTitleOptions ? `titles-${value.categoryId}` : 'titles-loading'}
          id={`${idPrefix}-requiredJobTitle`}
          label={t('jobTitleLabel')}
          disabled={!value.categoryId}
          value={value.requiredJobTitle ?? ''}
          onChange={(e) => patch({ requiredJobTitle: e.target.value || null })}
        >
          <option value="">{t('anyJobTitle')}</option>
          {titleMissingFromOptions && <option value={value.requiredJobTitle ?? ''}>{value.requiredJobTitle}</option>}
          {(jobTitleOptions ?? []).map((o) => (
            <option key={o.id} value={o.name}>
              {o.name}
            </option>
          ))}
        </Select>

        <Select
          id={`${idPrefix}-requiredCareerLevel`}
          label={t('careerLevelLabel')}
          value={value.requiredCareerLevel ?? ''}
          onChange={(e) => patch({ requiredCareerLevel: (e.target.value || null) as RequiredCareerLevelCode | null })}
        >
          <option value="">{t('notRequired')}</option>
          {REQUIRED_CAREER_LEVELS.map((v) => (
            <option key={v} value={v}>
              {t(`careerLevel.${v}`)}
            </option>
          ))}
        </Select>

        {isEngineering && (
          <Select
            id={`${idPrefix}-requiredDetailedCareerLevel`}
            label={t('detailedCareerLevelLabel')}
            value={value.requiredDetailedCareerLevel ?? ''}
            onChange={(e) =>
              patch({ requiredDetailedCareerLevel: (e.target.value || null) as DetailedCareerLevelCode | null })
            }
          >
            <option value="">{t('notRequired')}</option>
            {DETAILED_CAREER_LEVELS.map((v) => (
              <option key={v} value={v}>
                {t(`detailedCareerLevel.${v}`)}
              </option>
            ))}
          </Select>
        )}

        <Select
          id={`${idPrefix}-requiredEducationLevel`}
          label={t('educationLevelLabel')}
          value={value.requiredEducationLevel ?? ''}
          onChange={(e) =>
            patch({ requiredEducationLevel: (e.target.value || null) as RequiredEducationLevelCode | null })
          }
        >
          <option value="">{t('notRequired')}</option>
          {REQUIRED_EDUCATION_LEVELS.map((v) => (
            <option key={v} value={v}>
              {t(`educationLevel.${v}`)}
            </option>
          ))}
        </Select>

        <div className="flex flex-col gap-1.5">
          <span className="text-[14px] font-bold text-content-primary">{t('computerSkillsLabel')}</span>
          <div className="flex h-12 items-center gap-4">
            <label className="flex items-center gap-2 text-sm font-medium text-text">
              <input
                type="radio"
                name={`${idPrefix}-requiredComputerSkills`}
                className="size-4 accent-primary"
                checked={value.requiredComputerSkills}
                onChange={() => patch({ requiredComputerSkills: true })}
              />
              {t('computerSkillsRequired')}
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-text">
              <input
                type="radio"
                name={`${idPrefix}-requiredComputerSkills`}
                className="size-4 accent-primary"
                checked={!value.requiredComputerSkills}
                onChange={() => patch({ requiredComputerSkills: false })}
              />
              {t('notRequired')}
            </label>
          </div>
        </div>

        <Select
          id={`${idPrefix}-requiredMinYearsOfExperience`}
          label={t('minYearsOfExperienceLabel')}
          value={value.requiredMinYearsOfExperience?.toString() ?? ''}
          onChange={(e) => patch({ requiredMinYearsOfExperience: e.target.value ? Number(e.target.value) : null })}
        >
          <option value="">{t('notRequired')}</option>
          {REQUIRED_YEARS_OF_EXPERIENCE_OPTIONS.map((n) => (
            <option key={n} value={n}>
              {t('yearsOfExperienceValue', { count: n })}
            </option>
          ))}
        </Select>

        <Select
          id={`${idPrefix}-requiredConscription`}
          label={t('conscriptionLabel')}
          value={value.requiredConscription ?? ''}
          onChange={(e) =>
            patch({ requiredConscription: (e.target.value || null) as ConscriptionRequirementCode | null })
          }
        >
          <option value="">{t('notRequired')}</option>
          {CONSCRIPTION_REQUIREMENTS.map((v) => (
            <option key={v} value={v}>
              {t(`conscription.${v}`)}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex flex-col gap-3 border-t border-border-primary pt-4">
        <span className="text-[14px] font-bold text-content-primary">{t('languagesLabel')}</span>
        {value.requiredLanguages.length === 0 && <p className="text-sm text-content-tertiary">{t('notRequired')}</p>}
        {value.requiredLanguages.map((lang, index) => (
          <div key={index} className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <Select
              id={`${idPrefix}-language-${index}`}
              label={t('languageLabel')}
              value={lang.languageCode}
              onChange={(e) => updateLanguage(index, { languageCode: e.target.value as RequirableLanguageCode })}
            >
              {REQUIRABLE_LANGUAGE_CODES.filter((c) => c === lang.languageCode || !pickedLanguages.has(c)).map((c) => (
                <option key={c} value={c}>
                  {t(`language.${c}`)}
                </option>
              ))}
            </Select>
            <Select
              id={`${idPrefix}-language-level-${index}`}
              label={t('minLevelLabel')}
              value={lang.minLevel}
              onChange={(e) => updateLanguage(index, { minLevel: e.target.value as LanguageProficiencyLevelCode })}
            >
              {LANGUAGE_PROFICIENCY_LEVELS.map((v) => (
                <option key={v} value={v}>
                  {t(`languageLevel.${v}`)}
                </option>
              ))}
            </Select>
            <Button
              type="button"
              variant="danger"
              onClick={() => patch({ requiredLanguages: value.requiredLanguages.filter((_, i) => i !== index) })}
            >
              {t('removeLanguage')}
            </Button>
          </div>
        ))}
        {nextAvailableLanguage && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="self-start"
            onClick={() =>
              patch({
                requiredLanguages: [...value.requiredLanguages, { languageCode: nextAvailableLanguage, minLevel: 'Good' }],
              })
            }
          >
            {t('addLanguage')}
          </Button>
        )}
      </div>
    </section>
  )
}
