import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import clsx from 'clsx'
import { languageDisplayName, type JobSeekerLanguage } from '@/features/jobseeker-languages'
import { formatExperienceRange, type JobSeekerExperience } from '@/features/jobseeker-experiences'
import type { JobSeekerCourse } from '@/features/jobseeker-courses'
import type { EducationFields } from '@/shared/lib/educationSummary'
import { ageFromIso, formatLongDate, formatMonthNumberYear } from '@/shared/lib/arabicDates'
import { ProfileCard, type ProfileIconName } from '@/shared/ui/ProfileLayout'

export type JobSeekerBackground = EducationFields & {
  jobTitle?: string | null
  desiredCategoryName?: string | null
  careerLevel?: string | null
  detailedCareerLevel?: string | null
  hasComputerSkills?: boolean
  computerSkillsDetail?: string | null
  yearsOfExperience?: number | null
  skills?: string | null
  careerSummary?: string | null
  languages?: JobSeekerLanguage[] | null
  experiences?: JobSeekerExperience[] | null
  /** Office review detail only (2026-12-03). */
  courses?: JobSeekerCourse[] | null
}

/** Personal data — the office and the job seeker themself only, never the company. */
export type JobSeekerPersonal = {
  email?: string | null
  gender?: string | null
  dateOfBirth?: string | null
  socialStatus?: string | null
  conscriptionStatus?: string | null
  conscriptionServiceRating?: string | null
  conscriptionExemptionReason?: string | null
  governorate?: string | null
  city?: string | null
  address?: string | null
}

/**
 * A job seeker's profile, in sections ordered by importance (confirmed 2026-12-08, product owner:
 * every piece in its own section, nothing unlabeled, no bare "—"). Used by the office review page,
 * the company's applicant page and the job seeker's own profile view.
 *
 * A field whose value is `undefined` isn't part of that view (e.g. the company never gets personal
 * data) and is left out; `null`/empty means the job seeker didn't add it → "مضافش".
 */
export function JobSeekerBackgroundDetails({
  profile,
  personal,
  hideJobTitle = false,
  variant = 'inline',
}: {
  profile: JobSeekerBackground
  personal?: JobSeekerPersonal
  /** When the page already shows the job title as its heading. */
  hideJobTitle?: boolean
  /** 'cards' (2026-12-09, the person's own profile page): every section in its own card with an
   * icon. 'inline' (office review, company): sections separated by lines inside the page's card. */
  variant?: 'inline' | 'cards'
}) {
  const { t } = useTranslation(['jobSeekerProfile', 'jobSeekerLanguages', 'jobSeekerExperiences', 'jobSeekerCourses', 'jobRequirements'])
  const tp = (key: string) => t(`jobSeekerProfile:${key}`)

  const age = ageFromIso(personal?.dateOfBirth)
  const birthDate = formatLongDate(personal?.dateOfBirth)

  return (
    <div className={variant === 'cards' ? 'flex flex-col gap-6' : 'flex flex-col'}>
      {personal && (
        <Section variant={variant} icon="person" title={tp('sections.personal')}>
          <Fields>
            <Field label={t('jobRequirements:genderLabel')} value={personal.gender ? t(`jobRequirements:gender.${personal.gender}`) : null} />
            <Field
              label={tp('dateOfBirthLabel')}
              value={birthDate ? (age !== null ? `${birthDate} (${t('jobSeekerProfile:ageYears', { count: age })})` : birthDate) : null}
            />
            <Field label={tp('socialStatusLabel')} value={personal.socialStatus ? tp(`socialStatus.${personal.socialStatus}`) : null} />
            {personal.gender === 'Male' && (
              <>
                <Field
                  label={tp('conscriptionStatusLabel')}
                  value={personal.conscriptionStatus ? tp(`conscriptionStatus.${personal.conscriptionStatus}`) : null}
                />
                {personal.conscriptionStatus === 'Completed' && (
                  <Field
                    label={tp('conscriptionServiceRatingLabel')}
                    value={personal.conscriptionServiceRating ? tp(`conscriptionServiceRating.${personal.conscriptionServiceRating}`) : null}
                  />
                )}
                {personal.conscriptionStatus === 'Exempted' && (
                  <Field label={tp('conscriptionExemptionReasonLabel')} value={personal.conscriptionExemptionReason} />
                )}
              </>
            )}
            {personal.email !== undefined && <Field label={tp('emailLabel')} value={personal.email} ltr />}
          </Fields>
        </Section>
      )}

      {personal && (
        <Section variant={variant} icon="pin" title={tp('sections.residence')}>
          <Fields>
            <Field label={tp('governorateLabel')} value={personal.governorate} />
            <Field label={tp('cityLabel')} value={personal.city} />
            <Field label={tp('addressLabel')} value={personal.address} wide />
          </Fields>
        </Section>
      )}

      <Section variant={variant} icon="briefcase" title={tp('sections.job')}>
        <Fields>
          {profile.desiredCategoryName !== undefined && <Field label={tp('jobTitleCategoryLabel')} value={profile.desiredCategoryName} />}
          {!hideJobTitle && profile.jobTitle !== undefined && <Field label={tp('jobTitleLabel')} value={profile.jobTitle} />}
          {profile.careerLevel !== undefined && (
            <Field label={tp('careerLevelLabel')} value={profile.careerLevel ? tp(`careerLevel.${profile.careerLevel}`) : null} />
          )}
          {profile.detailedCareerLevel && (
            <Field label={tp('detailedCareerLevelLabel')} value={tp(`detailedCareerLevel.${profile.detailedCareerLevel}`)} />
          )}
          {profile.hasComputerSkills !== undefined && (
            <Field
              label={tp('hasComputerSkillsLabel')}
              value={
                profile.hasComputerSkills
                  ? profile.computerSkillsDetail
                    ? `${tp('yesLabel')} — ${profile.computerSkillsDetail}`
                    : tp('yesLabel')
                  : tp('hasComputerSkillsNo')
              }
            />
          )}
          {profile.yearsOfExperience != null && <Field label={tp('yearsOfExperienceLabel')} value={String(profile.yearsOfExperience)} />}
        </Fields>
      </Section>

      <Section variant={variant} icon="school" title={tp('sections.education')}>
        <Fields>
          <EducationFieldsView profile={profile} tp={tp} />
        </Fields>
      </Section>

      {profile.experiences !== undefined && (
        <Section variant={variant} icon="level" title={tp('sections.experiences')}>
          {(profile.experiences ?? []).length === 0 ? (
            <NotAdded text={tp('noExperiencesAdded')} />
          ) : (
            <ul className="flex flex-col gap-3">
              {(profile.experiences ?? []).map((experience) => (
                <li key={experience.id} className="flex flex-col gap-1.5 rounded-200 border border-border-primary p-3">
                  <p className="font-semibold text-content-primary">
                    {experience.jobTitle} <span className="font-normal text-content-secondary">— {experience.companyName}</span>
                  </p>
                  <p className="text-sm text-content-tertiary">{formatExperienceRange(experience, t)}</p>
                  {experience.responsibilities && (
                    <div className="flex flex-col gap-0.5 pt-1">
                      <span className="text-xs font-medium text-content-tertiary">{tp('responsibilitiesHeading')}</span>
                      <p className="text-sm whitespace-pre-line text-content-primary">{experience.responsibilities}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Section>
      )}

      {profile.courses !== undefined && (
        <Section variant={variant} icon="book" title={tp('sections.courses')}>
          {(profile.courses ?? []).length === 0 ? (
            <NotAdded text={tp('noCoursesAdded')} />
          ) : (
            <ul className="flex flex-col gap-3">
              {(profile.courses ?? []).map((course) => (
                <li key={course.id} className="flex flex-col gap-2 rounded-200 border border-border-primary p-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-content-primary">{course.title}</p>
                    <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">
                      {t(`jobSeekerCourses:kind.${course.kind}`)}
                    </span>
                  </div>
                  <Fields>
                    <Field label={tp('courseInstitutionLabel')} value={course.institution} />
                    <Field label={tp('courseDateLabel')} value={formatMonthNumberYear(course.achievedMonth, course.achievedYear)} />
                    {course.grade && <Field label={tp('courseGradeLabel')} value={course.grade} />}
                    {course.whatLearned && <Field label={tp('whatLearnedHeading')} value={course.whatLearned} wide multiline />}
                  </Fields>
                </li>
              ))}
            </ul>
          )}
        </Section>
      )}

      {profile.languages !== undefined && (
        <Section variant={variant} icon="globe" title={tp('sections.languages')}>
          {(profile.languages ?? []).length === 0 ? (
            <NotAdded text={tp('noLanguagesAdded')} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[420px] text-sm">
                <thead>
                  <tr className="text-xs text-content-tertiary">
                    <th className="py-1.5 text-start font-medium">{tp('languageColumn')}</th>
                    <th className="py-1.5 text-start font-medium">{t('jobSeekerLanguages:readingLevelLabel')}</th>
                    <th className="py-1.5 text-start font-medium">{t('jobSeekerLanguages:writingLevelLabel')}</th>
                    <th className="py-1.5 text-start font-medium">{t('jobSeekerLanguages:listeningLevelLabel')}</th>
                    <th className="py-1.5 text-start font-medium">{t('jobSeekerLanguages:speakingLevelLabel')}</th>
                  </tr>
                </thead>
                <tbody>
                  {(profile.languages ?? []).map((language) => (
                    <tr key={language.id} className="border-t border-border-primary text-content-primary">
                      <td className="py-2 font-semibold">{languageDisplayName(language, t)}</td>
                      <td className="py-2">{t(`jobSeekerLanguages:level.${language.readingLevel}`)}</td>
                      <td className="py-2">{t(`jobSeekerLanguages:level.${language.writingLevel}`)}</td>
                      <td className="py-2">{t(`jobSeekerLanguages:level.${language.listeningLevel}`)}</td>
                      <td className="py-2">{t(`jobSeekerLanguages:level.${language.speakingLevel}`)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Section>
      )}

      {(profile.skills !== undefined || profile.careerSummary !== undefined) && (
        <Section variant={variant} icon="star" title={tp('sections.skillsAndSummary')}>
          <Fields>
            {profile.skills !== undefined && <Field label={tp('skillsLabel')} value={profile.skills} wide multiline />}
            {profile.careerSummary !== undefined && <Field label={tp('careerSummaryLabel')} value={profile.careerSummary} wide multiline />}
          </Fields>
        </Section>
      )}
    </div>
  )
}

/** The education level, then each detail of that level on its own labeled line. */
function EducationFieldsView({ profile, tp }: { profile: EducationFields; tp: (key: string) => string }) {
  switch (profile.educationLevel) {
    case 'Basic':
      return (
        <>
          <Field label={tp('educationLevelLabel')} value={tp('educationLevel.Basic')} />
          <Field
            label={tp('basicEducationStageLabel')}
            value={profile.basicEducationStage ? tp(`basicEducationStage.${profile.basicEducationStage}`) : null}
          />
        </>
      )
    case 'Intermediate':
      return (
        <>
          <Field label={tp('educationLevelLabel')} value={tp('educationLevel.Intermediate')} />
          <Field
            label={tp('intermediateEducationTrackLabel')}
            value={profile.intermediateEducationTrack ? tp(`intermediateEducationTrack.${profile.intermediateEducationTrack}`) : null}
          />
        </>
      )
    case 'PostIntermediate':
      return (
        <>
          <Field label={tp('educationLevelLabel')} value={tp('educationLevel.PostIntermediate')} />
          <Field
            label={tp('postIntermediateTypeLabel')}
            value={profile.postIntermediateType ? tp(`postIntermediateType.${profile.postIntermediateType}`) : null}
          />
          <Field
            label={
              profile.postIntermediateType === 'InstituteOrCollege2Years'
                ? tp('postIntermediateDetailInstituteLabel')
                : tp('postIntermediateDetailDiplomaLabel')
            }
            value={profile.postIntermediateDetail}
          />
        </>
      )
    case 'Higher':
    case 'Postgraduate':
      return (
        <>
          <Field label={tp('educationLevelLabel')} value={tp(`educationLevel.${profile.educationLevel}`)} />
          <Field label={tp('facultyNameLabel')} value={profile.facultyName} />
          <Field label={tp('specializationLabel')} value={profile.specialization} />
          <Field label={tp('universityLabel')} value={profile.university} />
          <Field label={tp('graduationYearLabel')} value={profile.graduationYear ? String(profile.graduationYear) : null} />
        </>
      )
    case null:
    case undefined:
    default:
      // A profile from before the structured levels existed may only have the old free text.
      return profile.education ? (
        <Field label={tp('educationLabel')} value={profile.education} wide />
      ) : (
        <Field label={tp('educationLevelLabel')} value={null} />
      )
  }
}

function Section({
  title,
  icon,
  variant,
  children,
}: {
  title: string
  icon: ProfileIconName
  variant: 'inline' | 'cards'
  children: ReactNode
}) {
  if (variant === 'cards') {
    return (
      <ProfileCard icon={icon} title={title}>
        {children}
      </ProfileCard>
    )
  }
  return (
    <section className="flex flex-col gap-3 border-t border-border-primary py-4 first:border-t-0 first:pt-0 last:pb-0">
      <h3 className="text-sm font-bold text-brand">{title}</h3>
      {children}
    </section>
  )
}

function Fields({ children }: { children: ReactNode }) {
  return <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">{children}</dl>
}

function Field({
  label,
  value,
  wide = false,
  multiline = false,
  ltr = false,
}: {
  label: string
  value: string | null | undefined
  wide?: boolean
  multiline?: boolean
  ltr?: boolean
}) {
  const { t } = useTranslation('jobSeekerProfile')
  const empty = !value || !value.trim()
  return (
    <div className={clsx('flex min-w-0 flex-col gap-0.5', wide && 'sm:col-span-2')}>
      <dt className="text-xs font-medium text-content-tertiary">{label}</dt>
      <dd
        className={clsx(
          'text-sm break-words',
          empty ? 'text-content-tertiary' : 'text-content-primary',
          multiline && 'whitespace-pre-line',
        )}
      >
        {empty ? t('notAdded') : ltr ? <bdi dir="ltr">{value}</bdi> : value}
      </dd>
    </div>
  )
}

function NotAdded({ text }: { text: string }) {
  return <p className="text-sm text-content-tertiary">{text}</p>
}
