import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { LanguageForm, languageDisplayName, type CreateJobSeekerLanguageFormValues } from '@/features/jobseeker-languages'
import { CourseForm } from '@/features/jobseeker-courses'
import { ExperienceForm, type CreateJobSeekerExperienceFormValues } from '@/features/jobseeker-experiences'
import { isCourseComplete, isExperienceComplete, isLanguageComplete, type StagedCourse } from '../lib/stagedLists'

function Row({
  label,
  complete,
  onEdit,
  onRemove,
  removeLabel,
}: {
  label: string
  complete: boolean
  onEdit: () => void
  onRemove: () => void
  removeLabel: string
}) {
  const { t } = useTranslation('cvReading')
  return (
    <Card className={`flex flex-wrap items-center justify-between gap-2 py-2 ${complete ? '' : 'border-danger/50'}`}>
      <div className="flex min-w-0 flex-col">
        <span className="text-sm text-text">{label}</span>
        {!complete && <span className="text-xs font-medium text-danger">{t('incomplete')}</span>}
      </div>
      <div className="flex gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={onEdit}>
          {t('edit')}
        </Button>
        <Button type="button" variant="danger" size="sm" onClick={onRemove}>
          {removeLabel}
        </Button>
      </div>
    </Card>
  )
}

type Editing = { list: 'languages' | 'courses' | 'experiences'; index: number | 'new' } | null

/**
 * Languages, courses and experiences held before they're saved (2026-12-17): the sign-up wizard
 * (the account doesn't exist yet) and a worker's CV reading in data entry. Each item can be
 * edited in its usual form or removed; one the CV left incomplete is marked until it's fixed.
 * `allowAdd` shows the "add" buttons (the wizard); data entry adds from the worker's own tabs.
 */
export function StagedListsEditor({
  languages,
  onLanguagesChange,
  courses,
  onCoursesChange,
  experiences,
  onExperiencesChange,
  allowAdd = false,
  hideEmpty = false,
}: {
  languages: CreateJobSeekerLanguageFormValues[]
  onLanguagesChange: (next: CreateJobSeekerLanguageFormValues[]) => void
  courses: StagedCourse[]
  onCoursesChange: (next: StagedCourse[]) => void
  experiences: CreateJobSeekerExperienceFormValues[]
  onExperiencesChange: (next: CreateJobSeekerExperienceFormValues[]) => void
  allowAdd?: boolean
  /** Skip a list that has nothing in it (data entry shows only what the CV found). */
  hideEmpty?: boolean
}) {
  const { t } = useTranslation(['cvReading', 'jobSeekerLanguages', 'jobSeekerCourses', 'jobSeekerExperiences'])
  const [editing, setEditing] = useState<Editing>(null)
  const close = () => setEditing(null)
  const isEditing = (list: NonNullable<Editing>['list'], index: number | 'new') =>
    editing?.list === list && editing.index === index

  const replaceAt = <T,>(items: T[], index: number | 'new', item: T) =>
    index === 'new' ? [...items, item] : items.map((x, i) => (i === index ? item : x))

  const showLanguages = !hideEmpty || languages.length > 0
  const showCourses = !hideEmpty || courses.length > 0
  const showExperiences = !hideEmpty || experiences.length > 0

  return (
    <>
      {showLanguages && (
        <div className="flex flex-col gap-2 border-t border-border-primary pt-4">
          <span className="text-sm font-bold text-content-primary">{t('jobSeekerLanguages:sectionTitle')}</span>
          {languages.map((lang, i) =>
            isEditing('languages', i) ? (
              <LanguageForm
                key={i}
                isSubmitting={false}
                initialValues={lang}
                existingLanguages={languages.filter((_, j) => j !== i)}
                onSubmit={(values) => {
                  onLanguagesChange(replaceAt(languages, i, values))
                  close()
                }}
                onCancel={close}
              />
            ) : (
              <Row
                key={i}
                label={languageDisplayName({ languageCode: lang.languageCode, otherLanguageName: lang.otherLanguageName }, t)}
                complete={isLanguageComplete(lang)}
                onEdit={() => setEditing({ list: 'languages', index: i })}
                onRemove={() => onLanguagesChange(languages.filter((_, j) => j !== i))}
                removeLabel={t('jobSeekerLanguages:delete')}
              />
            ),
          )}
          {isEditing('languages', 'new') ? (
            <LanguageForm
              isSubmitting={false}
              existingLanguages={languages}
              onSubmit={(values) => {
                onLanguagesChange(replaceAt(languages, 'new', values))
                close()
              }}
              onCancel={close}
            />
          ) : (
            allowAdd && (
              <Button type="button" variant="secondary" className="self-start" onClick={() => setEditing({ list: 'languages', index: 'new' })}>
                {t('jobSeekerLanguages:addNew')}
              </Button>
            )
          )}
        </div>
      )}

      {showCourses && (
        <div className="flex flex-col gap-2 border-t border-border-primary pt-4">
          <span className="text-sm font-bold text-content-primary">{t('jobSeekerCourses:pageTitle')}</span>
          {courses.map((course, i) =>
            isEditing('courses', i) ? (
              <CourseForm
                key={i}
                isSubmitting={false}
                initialValues={course.values}
                existingCertificateName={course.certificateFile?.name ?? null}
                onSubmit={(values, certificateFile) => {
                  onCoursesChange(replaceAt(courses, i, { values, certificateFile: certificateFile ?? course.certificateFile }))
                  close()
                }}
                onCancel={close}
              />
            ) : (
              <Row
                key={i}
                label={course.values.title || '—'}
                complete={isCourseComplete(course.values)}
                onEdit={() => setEditing({ list: 'courses', index: i })}
                onRemove={() => onCoursesChange(courses.filter((_, j) => j !== i))}
                removeLabel={t('jobSeekerCourses:delete')}
              />
            ),
          )}
          {isEditing('courses', 'new') ? (
            <CourseForm
              isSubmitting={false}
              onSubmit={(values, certificateFile) => {
                onCoursesChange(replaceAt(courses, 'new', { values, certificateFile }))
                close()
              }}
              onCancel={close}
            />
          ) : (
            allowAdd && (
              <Button type="button" variant="secondary" className="self-start" onClick={() => setEditing({ list: 'courses', index: 'new' })}>
                {t('jobSeekerCourses:addNew')}
              </Button>
            )
          )}
        </div>
      )}

      {showExperiences && (
        <div className="flex flex-col gap-2 border-t border-border-primary pt-4">
          <span className="text-sm font-bold text-content-primary">{t('jobSeekerExperiences:sectionTitle')}</span>
          {experiences.map((experience, i) =>
            isEditing('experiences', i) ? (
              <ExperienceForm
                key={i}
                isSubmitting={false}
                initialValues={experience}
                onSubmit={(values) => {
                  onExperiencesChange(replaceAt(experiences, i, values))
                  close()
                }}
                onCancel={close}
              />
            ) : (
              <Row
                key={i}
                label={[experience.companyName, experience.jobTitle].filter(Boolean).join(' — ') || '—'}
                complete={isExperienceComplete(experience)}
                onEdit={() => setEditing({ list: 'experiences', index: i })}
                onRemove={() => onExperiencesChange(experiences.filter((_, j) => j !== i))}
                removeLabel={t('jobSeekerExperiences:delete')}
              />
            ),
          )}
          {isEditing('experiences', 'new') ? (
            <ExperienceForm
              isSubmitting={false}
              onSubmit={(values) => {
                onExperiencesChange(replaceAt(experiences, 'new', values))
                close()
              }}
              onCancel={close}
            />
          ) : (
            allowAdd && (
              <Button type="button" variant="secondary" className="self-start" onClick={() => setEditing({ list: 'experiences', index: 'new' })}>
                {t('jobSeekerExperiences:addNew')}
              </Button>
            )
          )}
        </div>
      )}
    </>
  )
}
