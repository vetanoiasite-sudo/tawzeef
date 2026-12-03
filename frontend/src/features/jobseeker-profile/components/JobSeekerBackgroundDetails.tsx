import { useTranslation } from 'react-i18next'
import { languageDisplayName, type JobSeekerLanguage } from '@/features/jobseeker-languages'
import { formatExperienceRange, type JobSeekerExperience } from '@/features/jobseeker-experiences'
import type { JobSeekerCourse } from '@/features/jobseeker-courses'
import { formatEducationSummary, type EducationFields } from '@/shared/lib/educationSummary'

export type JobSeekerBackground = EducationFields & {
  jobTitle?: string | null
  desiredCategoryName?: string | null
  careerLevel?: string | null
  detailedCareerLevel?: string | null
  hasComputerSkills?: boolean
  computerSkillsDetail?: string | null
  yearsOfExperience?: number | null
  languages?: JobSeekerLanguage[] | null
  experiences?: JobSeekerExperience[] | null
  /** Office review detail only (2026-12-03). */
  courses?: JobSeekerCourse[] | null
}

/** The job data a job seeker entered at registration / in their profile (category, title,
 * career level, education, computer skills, languages, experiences) — read-only, for the people
 * reviewing them: the office's review page and the employer's applicant page (confirmed
 * 2026-12-03: both had only shown the legacy free-text education, so every new account read "—"). */
export function JobSeekerBackgroundDetails({ profile }: { profile: JobSeekerBackground }) {
  const { t } = useTranslation(['jobSeekerProfile', 'jobSeekerLanguages', 'jobSeekerExperiences', 'jobSeekerCourses', 'jobRequirements'])

  const rows: { label: string; value: string | null | undefined }[] = [
    { label: t('jobSeekerProfile:jobTitleCategoryLabel'), value: profile.desiredCategoryName },
    { label: t('jobSeekerProfile:jobTitleLabel'), value: profile.jobTitle },
    {
      label: t('jobSeekerProfile:careerLevelLabel'),
      value: profile.careerLevel ? t(`jobSeekerProfile:careerLevel.${profile.careerLevel}`) : null,
    },
    {
      label: t('jobSeekerProfile:detailedCareerLevelLabel'),
      value: profile.detailedCareerLevel
        ? t(`jobSeekerProfile:detailedCareerLevel.${profile.detailedCareerLevel}`)
        : null,
    },
    { label: t('jobSeekerProfile:educationLabel'), value: formatEducationSummary(profile, t) },
    {
      label: t('jobSeekerProfile:yearsOfExperienceLabel'),
      value: profile.yearsOfExperience != null ? String(profile.yearsOfExperience) : null,
    },
    {
      label: t('jobSeekerProfile:hasComputerSkillsLabel'),
      value: profile.hasComputerSkills ? profile.computerSkillsDetail || t('jobSeekerProfile:yesLabel') : null,
    },
  ]
  const languages = profile.languages ?? []
  const experiences = profile.experiences ?? []
  const courses = profile.courses ?? []

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
        {rows.map((row) =>
          row.value ? (
            <div key={row.label} className="flex flex-col gap-0.5">
              <span className="text-xs font-medium text-content-tertiary">{row.label}</span>
              <span className="text-sm text-content-primary">{row.value}</span>
            </div>
          ) : null,
        )}
      </div>

      {languages.length > 0 && (
        <section className="flex flex-col gap-1.5">
          <h3 className="text-xs font-bold text-content-tertiary">{t('jobSeekerLanguages:sectionTitle')}</h3>
          <ul className="flex flex-col gap-1 text-sm text-content-primary">
            {languages.map((language) => (
              <li key={language.id}>
                <span className="font-medium">{languageDisplayName(language, t)}</span>
                {' — '}
                {t('jobSeekerLanguages:readingLevelLabel')}: {t(`jobSeekerLanguages:level.${language.readingLevel}`)}،{' '}
                {t('jobSeekerLanguages:writingLevelLabel')}: {t(`jobSeekerLanguages:level.${language.writingLevel}`)}،{' '}
                {t('jobSeekerLanguages:listeningLevelLabel')}: {t(`jobSeekerLanguages:level.${language.listeningLevel}`)}،{' '}
                {t('jobSeekerLanguages:speakingLevelLabel')}: {t(`jobSeekerLanguages:level.${language.speakingLevel}`)}
              </li>
            ))}
          </ul>
        </section>
      )}

      {experiences.length > 0 && (
        <section className="flex flex-col gap-1.5">
          <h3 className="text-xs font-bold text-content-tertiary">{t('jobSeekerExperiences:sectionTitle')}</h3>
          <ul className="flex flex-col gap-2 text-sm text-content-primary">
            {experiences.map((experience) => (
              <li key={experience.id} className="flex flex-col">
                <span className="font-medium">
                  {experience.companyName} — {experience.jobTitle}
                </span>
                <span className="text-content-tertiary">{formatExperienceRange(experience, t)}</span>
                {experience.responsibilities && <span>{experience.responsibilities}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {courses.length > 0 && (
        <section className="flex flex-col gap-1.5">
          <h3 className="text-xs font-bold text-content-tertiary">{t('jobSeekerCourses:pageTitle')}</h3>
          <ul className="flex flex-col gap-1 text-sm text-content-primary">
            {courses.map((course) => (
              <li key={course.id}>
                <span className="font-medium">{course.title}</span>
                {' — '}
                {[
                  course.institution,
                  t(`jobSeekerCourses:kind.${course.kind}`),
                  course.achievedYear ? String(course.achievedYear) : null,
                  course.grade,
                ]
                  .filter(Boolean)
                  .join(' — ')}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
