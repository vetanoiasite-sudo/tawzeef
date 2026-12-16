import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { CourseCard } from '../components/CourseCard'
import { CourseForm } from '../components/CourseForm'
import {
  useCreateCourse,
  useDeleteCourse,
  useMyCourses,
  useUpdateCourse,
  useUploadCourseCertificate,
} from '../api/jobSeekerCourse.queries'
import type { CreateJobSeekerCourseFormValues } from '../schemas/jobSeekerCourse.schema'
import type { CreateJobSeekerCoursePayload, JobSeekerCourse } from '../types/jobSeekerCourse.types'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { useJobSeekerSubject } from '@/shared/jobSeekerSubject'
import { PageHeader } from '@/shared/ui/PageHeader'
import { ReReviewNotice } from '@/features/jobseeker-profile'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

function toCoursePayload(values: CreateJobSeekerCourseFormValues): CreateJobSeekerCoursePayload {
  return {
    title: values.title,
    institution: values.institution,
    whatLearned: values.whatLearned || undefined,
    kind: values.kind,
    achievedMonth: values.achievedMonth ? Number(values.achievedMonth) : undefined,
    achievedYear: values.achievedYear ? Number(values.achievedYear) : undefined,
    grade: values.grade || undefined,
  }
}

function toCourseFormValues(course: JobSeekerCourse): CreateJobSeekerCourseFormValues {
  return {
    title: course.title,
    institution: course.institution,
    whatLearned: course.whatLearned ?? '',
    kind: course.kind,
    achievedMonth: course.achievedMonth ? String(course.achievedMonth) : '',
    achievedYear: course.achievedYear ? String(course.achievedYear) : '',
    grade: course.grade ?? '',
  }
}

export default function MyCoursesPage() {
  const { t } = useTranslation('jobSeekerCourses')
  // Office data entry renders this same page for a worker (JobSeekerSubject) — no "back home"
  // link and a neutral title there, since it's one tab of the worker's page.
  const embedded = !!useJobSeekerSubject().workerId
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const { data: courses, isLoading } = useMyCourses()
  const createCourse = useCreateCourse()
  const uploadCertificate = useUploadCourseCertificate()
  const deleteCourse = useDeleteCourse()
  const updateCourse = useUpdateCourse()

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      {!embedded && <BackToHomeLink />}
      <PageHeader
        title={embedded ? t('workerSectionTitle') : t('pageTitle')}
        action={
          !showForm && (
            <Button variant="primary" onClick={() => setShowForm(true)}>
              {t('addNew')}
            </Button>
          )
        }
      />

      <ReReviewNotice about="list" />

      {showForm && (
        <CourseForm
          isSubmitting={createCourse.isPending || uploadCertificate.isPending}
          submitError={errorMessage(createCourse.error)}
          onSubmit={(values, certificateFile) =>
            createCourse.mutate(toCoursePayload(values), {
              onSuccess: (newCourse) => {
                setShowForm(false)
                // Same submit, no separate step (confirmed 2026-11-25 user report) — the
                // certificate can only go up once the course exists, so this chains right
                // after create succeeds instead of making the user come back for it.
                if (certificateFile)
                  uploadCertificate.mutate({ id: newCourse.id, file: certificateFile })
              },
            })
          }
          onCancel={() => setShowForm(false)}
        />
      )}

      {isLoading && <LoadingState />}

      {!isLoading && courses && courses.length === 0 && <EmptyState message={t('emptyList')} />}

      {!isLoading && courses && courses.length > 0 && (
        <div className="flex flex-col gap-3">
          {courses.map((course) =>
            editingId === course.id ? (
              <CourseForm
                key={course.id}
                initialValues={toCourseFormValues(course)}
                existingCertificateName={course.hasCertificate ? course.certificateFileName : null}
                isSubmitting={updateCourse.isPending || uploadCertificate.isPending}
                submitError={errorMessage(updateCourse.error)}
                onSubmit={(values, certificateFile) =>
                  updateCourse.mutate(
                    { id: course.id, payload: toCoursePayload(values) },
                    {
                      onSuccess: () => {
                        setEditingId(null)
                        if (certificateFile)
                          uploadCertificate.mutate({ id: course.id, file: certificateFile })
                      },
                    },
                  )
                }
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <CourseCard
                key={course.id}
                course={course}
                // Each mutation is shared across every course card (confirmed 2026-12-02, same bug
                // class as MyApplicationsPage's withdraw button) — scope to this card's own course
                // the same way `certificateError` below already does, or acting on one course would
                // show every other card as busy too.
                isUploadingCertificate={
                  uploadCertificate.isPending && uploadCertificate.variables?.id === course.id
                }
                certificateError={
                  uploadCertificate.variables?.id === course.id
                    ? errorMessage(uploadCertificate.error)
                    : undefined
                }
                isDeleting={deleteCourse.isPending && deleteCourse.variables === course.id}
                onUploadCertificate={(file) => uploadCertificate.mutate({ id: course.id, file })}
                onEdit={() => {
                  updateCourse.reset()
                  setEditingId(course.id)
                }}
                onDelete={() => {
                  if (window.confirm(t('deleteConfirm'))) deleteCourse.mutate(course.id)
                }}
              />
            ),
          )}
        </div>
      )}
    </div>
  )
}
