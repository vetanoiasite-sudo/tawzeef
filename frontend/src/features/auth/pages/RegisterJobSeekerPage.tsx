import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { useSessionStore } from '@/shared/auth/sessionStore'
import { useToast } from '@/shared/ui/useToast'
import {
  ALL_DOCUMENT_TYPES,
  REQUIRED_DOCUMENT_TYPES,
  useSubmitJobSeekerProfileForReview,
  useUpdateDesiredCategory,
  useUpdateMyJobSeekerProfile,
  useUploadJobSeekerDocument,
  type JobSeekerDocumentTypeCode,
  type UpdateJobSeekerProfilePayload,
} from '@/features/jobseeker-profile'
import {
  useCreateLanguage,
  type CreateJobSeekerLanguageFormValues,
} from '@/features/jobseeker-languages'
import { useCreateCourse, useUploadCourseCertificate } from '@/features/jobseeker-courses'
import {
  toExperiencePayload,
  useCreateExperience,
  type CreateJobSeekerExperienceFormValues,
} from '@/features/jobseeker-experiences'
import { toSessionUser } from '../api/auth.mapper'
import {
  useCheckRegistrationAvailability,
  useRegisterJobSeeker,
  useRequestEmailOtp,
  useVerifyEmailOtp,
} from '../api/auth.queries'
import { AuthHeader } from '../components/AuthHeader'
import { AuthScaffold } from '../components/AuthScaffold'
import { DocumentsStageStep } from '../components/DocumentsStageStep'
import { EmailStep } from '../components/EmailStep'
import { JobDataStep, type StagedCourse } from '../components/JobDataStep'
import { OtpStep } from '../components/OtpStep'
import { PersonalDataStep } from '../components/PersonalDataStep'
import { REGISTRATION_STEPS_JOB_SEEKER, RegistrationStepper } from '../components/RegistrationStepper'
import { TermsStep } from '../components/TermsStep'
import type {
  JobSeekerJobDataFormValues,
  JobSeekerPersonalDataFormValues,
} from '../schemas/auth.schemas'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

// Confirmed 2026-12-02 (خطوات التسجيل لطالب العمل.docx): document staging runs BEFORE "بيانات
// الحساب" — the account doesn't exist yet at that point, so files are only picked and held in
// memory here (DocumentStageCard's own doc comment); the real, authenticated uploads happen in
// handleFinish's onSuccess, right after the account is created, before navigating away. Same
// staging approach now covers languages and courses (job-data step), split from "بيانات الحساب"
// into its own "البيانات الوظيفية" step.
export default function RegisterJobSeekerPage() {
  const { t } = useTranslation(['auth', 'jobSeekerProfile'])
  const navigate = useNavigate()
  const toast = useToast()
  const setSession = useSessionStore((s) => s.setSession)

  const [step, setStep] = useState<
    'email' | 'otp' | 'terms' | 'documents' | 'personal-data' | 'job-data'
  >('email')
  const [email, setEmail] = useState('')
  const [otpToken, setOtpToken] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [stagedDocuments, setStagedDocuments] = useState<Partial<Record<JobSeekerDocumentTypeCode, File>>>({})
  const [personalData, setPersonalData] = useState<JobSeekerPersonalDataFormValues | null>(null)
  // Draft of JobDataStep's own fields (languages/courses are already staged separately below) —
  // captured on every "back" so a half-filled step survives leaving it, same as personalData.
  const [jobDataDraft, setJobDataDraft] = useState<Partial<JobSeekerJobDataFormValues> | null>(null)
  const [stagedLanguages, setStagedLanguages] = useState<CreateJobSeekerLanguageFormValues[]>([])
  const [stagedCourses, setStagedCourses] = useState<StagedCourse[]>([])
  const [stagedExperiences, setStagedExperiences] = useState<CreateJobSeekerExperienceFormValues[]>([])
  const [isFinishing, setIsFinishing] = useState(false)
  // Confirmed 2026-12-02: validate per step (email here, mobile/national-ID in
  // handlePersonalDataSubmit) instead of only finding out at the very last step's final submit.
  const [emailCheckError, setEmailCheckError] = useState<string | undefined>()
  const [personalDataCheckError, setPersonalDataCheckError] = useState<string | undefined>()

  const requestEmailOtp = useRequestEmailOtp()
  const verifyEmailOtp = useVerifyEmailOtp()
  const checkAvailability = useCheckRegistrationAvailability()
  const registerJobSeeker = useRegisterJobSeeker()
  const uploadDocument = useUploadJobSeekerDocument()
  const updateProfile = useUpdateMyJobSeekerProfile()
  const updateDesiredCategory = useUpdateDesiredCategory()
  const createLanguage = useCreateLanguage()
  const createCourse = useCreateCourse()
  const uploadCourseCertificate = useUploadCourseCertificate()
  const createExperience = useCreateExperience()
  const submitForReview = useSubmitJobSeekerProfileForReview()

  async function handleRequestOtp(values: { email: string }) {
    setEmailCheckError(undefined)
    let availability
    try {
      availability = await checkAvailability.mutateAsync({ email: values.email })
    } catch (error) {
      // Network/server failure — say so instead of leaving the button doing nothing.
      setEmailCheckError(errorMessage(error) ?? t('auth:availabilityCheckFailed'))
      return
    }
    if (availability.emailTaken) {
      setEmailCheckError(t('auth:emailAlreadyRegistered'))
      return
    }

    requestEmailOtp.mutate(
      { email: values.email },
      {
        onSuccess: () => {
          setEmail(values.email)
          setStep('otp')
        },
      },
    )
  }

  function handleVerifyOtp(values: { code: string }) {
    verifyEmailOtp.mutate(
      { email, code: values.code },
      {
        onSuccess: (result) => {
          setOtpToken(result.otpToken)
          setStep('terms')
        },
      },
    )
  }

  async function handlePersonalDataSubmit(values: JobSeekerPersonalDataFormValues) {
    setPersonalDataCheckError(undefined)
    let availability
    try {
      availability = await checkAvailability.mutateAsync({
        mobileNumber: values.mobileNumber,
        nationalId: values.nationalId,
      })
    } catch (error) {
      setPersonalDataCheckError(errorMessage(error) ?? t('auth:availabilityCheckFailed'))
      return
    }
    if (availability.mobileNumberTaken) {
      setPersonalDataCheckError(t('auth:mobileNumberAlreadyRegistered'))
      return
    }
    if (availability.nationalIdTaken) {
      setPersonalDataCheckError(t('auth:nationalIdAlreadyRegistered'))
      return
    }

    setPersonalData(values)
    setStep('job-data')
  }

  function handleFinish(jobData: JobSeekerJobDataFormValues) {
    if (!personalData) return

    registerJobSeeker.mutate(
      {
        fullName: personalData.fullName,
        nationalId: personalData.nationalId,
        mobileNumber: personalData.mobileNumber,
        email,
        otpToken,
        password: personalData.password,
        officeIds: personalData.officeIds,
        allOffices: personalData.allOffices,
        acceptTerms,
      },
      {
        onSuccess: async (result) => {
          setSession(result.accessToken, toSessionUser(result), result.expiresAt)
          setIsFinishing(true)

          // Best-effort — a single failed step here doesn't block account creation; the job
          // seeker can always retry/add any of this from their profile page afterward. Failed
          // documents ARE reported though (2026-12-03) — they used to vanish without a word.
          const uploadedTypes = new Set<JobSeekerDocumentTypeCode>()
          const failedDocumentLabels: string[] = []
          for (const [documentType, file] of Object.entries(stagedDocuments) as [
            JobSeekerDocumentTypeCode,
            File,
          ][]) {
            try {
              await uploadDocument.mutateAsync({ documentType, file })
              uploadedTypes.add(documentType)
            } catch {
              failedDocumentLabels.push(t(`jobSeekerProfile:documentType.${documentType}`))
            }
          }
          if (failedDocumentLabels.length > 0) {
            toast.error(t('auth:documentsUploadFailed', { documents: failedDocumentLabels.join('، ') }))
          }

          // PUT /me is a full replace — Email MUST be sent or it wipes the verified address
          // registration just stored (confirmed bug 2026-12-03).
          const profilePayload: UpdateJobSeekerProfilePayload = {
            email,
            governorate: personalData.governorate || undefined,
            city: personalData.city || undefined,
            address: personalData.address || undefined,
            dateOfBirth: personalData.dateOfBirth || undefined,
            gender: personalData.gender || undefined,
            socialStatus: personalData.socialStatus || undefined,
            ...(personalData.gender === 'Male' && {
              conscriptionStatus: personalData.conscriptionStatus || undefined,
              conscriptionServiceRating: personalData.conscriptionServiceRating || undefined,
              conscriptionExemptionReason: personalData.conscriptionExemptionReason || undefined,
            }),
            jobTitle: jobData.jobTitle || undefined,
            skills: jobData.skills || undefined,
            careerSummary: jobData.careerSummary || undefined,
            hasComputerSkills: jobData.hasComputerSkills,
            computerSkillsDetail: jobData.computerSkillsDetail || undefined,
            careerLevel: jobData.careerLevel || undefined,
            detailedCareerLevel: jobData.detailedCareerLevel || undefined,
            educationLevel: jobData.educationLevel || undefined,
            basicEducationStage: jobData.basicEducationStage || undefined,
            intermediateEducationTrack: jobData.intermediateEducationTrack || undefined,
            postIntermediateType: jobData.postIntermediateType || undefined,
            postIntermediateDetail: jobData.postIntermediateDetail || undefined,
            facultyName: jobData.facultyName || undefined,
            specialization: jobData.specialization || undefined,
            university: jobData.university || undefined,
            graduationYear: jobData.graduationYear ? Number(jobData.graduationYear) : undefined,
          }
          // 2026-12-08: no longer silent — if the personal/job data didn't save, the job seeker
          // must know, otherwise the profile would quietly reach the office incomplete (the
          // backend refuses that now anyway, see submitForReview below).
          try {
            await updateProfile.mutateAsync(profilePayload)
          } catch (error) {
            toast.error(errorMessage(error) ?? t('auth:profileDataSaveFailed'))
          }

          // Confirmed 2026-12-02: the job-title category picked above IS the job seeker's desired
          // category now (the two taxonomies merged — JobTitleOption.cs's own doc comment), so
          // registration sets it automatically instead of leaving "التخصص المرغوب" unset and
          // disconnected from what was just chosen.
          if (jobData.jobTitleCategoryId) {
            try {
              await updateDesiredCategory.mutateAsync({ desiredCategoryId: jobData.jobTitleCategoryId })
            } catch {
              // intentionally swallowed — see comment above
            }
          }

          for (const language of stagedLanguages) {
            try {
              await createLanguage.mutateAsync(language)
            } catch {
              // intentionally swallowed — see comment above
            }
          }

          for (const course of stagedCourses) {
            try {
              const created = await createCourse.mutateAsync({
                title: course.values.title,
                institution: course.values.institution,
                whatLearned: course.values.whatLearned || undefined,
                kind: course.values.kind,
                achievedMonth: course.values.achievedMonth ? Number(course.values.achievedMonth) : undefined,
                achievedYear: course.values.achievedYear ? Number(course.values.achievedYear) : undefined,
                grade: course.values.grade || undefined,
              })
              if (course.certificateFile) {
                await uploadCourseCertificate.mutateAsync({ id: created.id, file: course.certificateFile })
              }
            } catch {
              // intentionally swallowed — see comment above
            }
          }

          for (const experience of stagedExperiences) {
            try {
              await createExperience.mutateAsync(toExperiencePayload(experience))
            } catch {
              // intentionally swallowed — see comment above
            }
          }

          // Only what actually reached the server counts — not what was merely picked.
          const allPresent = REQUIRED_DOCUMENT_TYPES.every((type) => uploadedTypes.has(type))
          if (allPresent) {
            submitForReview.mutate(undefined, {
              onSuccess: () => void navigate('/dashboard', { replace: true }),
              onError: (error) => {
                toast.error(errorMessage(error) ?? t('auth:profileDataSaveFailed'))
                void navigate('/dashboard', { replace: true })
              },
            })
          } else {
            void navigate('/dashboard', { replace: true })
          }
        },
      },
    )
  }

  return (
    <AuthScaffold maxWidth={520}>
      <AuthHeader title={t('auth:registerTitle')} />

      <RegistrationStepper current={step} steps={REGISTRATION_STEPS_JOB_SEEKER} />

      {step === 'email' && (
        <>
          <p className="mb-4 text-sm text-content-secondary">{t('auth:emailStepHint')}</p>
          <EmailStep
            defaultEmail={email}
            isSubmitting={checkAvailability.isPending || requestEmailOtp.isPending}
            submitError={emailCheckError ?? errorMessage(requestEmailOtp.error)}
            onSubmit={(values) => void handleRequestOtp(values)}
          />
        </>
      )}

      {step === 'otp' && (
        <OtpStep
          contact={email}
          isSubmitting={verifyEmailOtp.isPending}
          isResending={requestEmailOtp.isPending}
          submitError={errorMessage(verifyEmailOtp.error) ?? errorMessage(requestEmailOtp.error)}
          onSubmit={handleVerifyOtp}
          onResend={() => requestEmailOtp.mutate({ email })}
          onChangeContact={() => setStep('email')}
        />
      )}

      {step === 'terms' && (
        <TermsStep
          checked={acceptTerms}
          onCheckedChange={setAcceptTerms}
          onAgree={() => setStep('documents')}
          onBack={() => setStep('otp')}
        />
      )}

      {step === 'documents' && (
        <DocumentsStageStep
          // Confirmed 2026-12-02: Cv is optional (not required for review, see the
          // allPresent check below, which still only checks REQUIRED_DOCUMENT_TYPES) but must
          // still be offered here — removing it from this step entirely was a mistake, it should
          // only ever have skipped the mandatory *validation*, never the upload slot itself.
          items={ALL_DOCUMENT_TYPES.map((type) => ({
            type,
            label: t(`jobSeekerProfile:documentType.${type}`),
            file: stagedDocuments[type],
          }))}
          hint={t('auth:documentsStepHint')}
          onSelect={(type, file) => setStagedDocuments((prev) => ({ ...prev, [type]: file }))}
          onContinue={() => setStep('personal-data')}
          onBack={() => setStep('terms')}
        />
      )}

      {step === 'personal-data' && (
        <PersonalDataStep
          email={email}
          defaultValues={personalData ?? undefined}
          isSubmitting={checkAvailability.isPending}
          submitError={personalDataCheckError}
          onSubmit={(values) => void handlePersonalDataSubmit(values)}
          onBack={(values) => {
            setPersonalData(values)
            setStep('documents')
          }}
        />
      )}

      {step === 'job-data' && (
        <JobDataStep
          defaultValues={jobDataDraft ?? undefined}
          isSubmitting={registerJobSeeker.isPending || isFinishing}
          submitError={errorMessage(registerJobSeeker.error)}
          stagedLanguages={stagedLanguages}
          onAddLanguage={(values) => setStagedLanguages((prev) => [...prev, values])}
          onRemoveLanguage={(index) => setStagedLanguages((prev) => prev.filter((_, i) => i !== index))}
          stagedCourses={stagedCourses}
          onAddCourse={(values, certificateFile) =>
            setStagedCourses((prev) => [...prev, { values, certificateFile }])
          }
          onRemoveCourse={(index) => setStagedCourses((prev) => prev.filter((_, i) => i !== index))}
          stagedExperiences={stagedExperiences}
          onAddExperience={(values) => setStagedExperiences((prev) => [...prev, values])}
          onRemoveExperience={(index) => setStagedExperiences((prev) => prev.filter((_, i) => i !== index))}
          onSubmit={handleFinish}
          onBack={(values) => {
            setJobDataDraft(values)
            // A stale registration error (e.g. "national ID taken") must not still show after
            // going back to fix it.
            registerJobSeeker.reset()
            setStep('personal-data')
          }}
        />
      )}

      <p className="mt-6 text-center text-[14px] text-content-secondary">
        {t('auth:alreadyHaveAccount')}{' '}
        <Link to="/login" className="font-bold text-brand hover:text-brand-hover hover:underline">
          {t('auth:loginLink')}
        </Link>
        {' · '}
        <Link
          to="/register/employer"
          className="font-bold text-brand hover:text-brand-hover hover:underline"
        >
          {t('auth:registerEmployerLink')}
        </Link>
      </p>
    </AuthScaffold>
  )
}
