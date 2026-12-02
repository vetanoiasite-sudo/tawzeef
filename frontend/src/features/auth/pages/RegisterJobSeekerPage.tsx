import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { useSessionStore } from '@/shared/auth/sessionStore'
import {
  ALL_DOCUMENT_TYPES,
  REQUIRED_DOCUMENT_TYPES,
  useSubmitJobSeekerProfileForReview,
  useUploadJobSeekerDocument,
  type JobSeekerDocumentTypeCode,
} from '@/features/jobseeker-profile'
import { toSessionUser } from '../api/auth.mapper'
import {
  useRegisterJobSeeker,
  useRequestEmailOtp,
  useVerifyEmailOtp,
} from '../api/auth.queries'
import { AuthHeader } from '../components/AuthHeader'
import { AuthScaffold } from '../components/AuthScaffold'
import { DetailsStep } from '../components/DetailsStep'
import { DocumentsStageStep } from '../components/DocumentsStageStep'
import { EmailStep } from '../components/EmailStep'
import { OtpStep } from '../components/OtpStep'
import { REGISTRATION_STEPS_WITH_DOCUMENTS, RegistrationStepper } from '../components/RegistrationStepper'
import { TermsStep } from '../components/TermsStep'
import type { JobSeekerDetailsFormValues } from '../schemas/auth.schemas'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

// Confirmed 2026-12-01: document staging now runs BEFORE "بيانات الحساب" — the account doesn't
// exist yet at that point, so files are only picked and held in memory here (DocumentStageCard's
// own doc comment); the real, authenticated uploads happen in handleRegister's onSuccess, right
// after the account is created, before navigating away.
export default function RegisterJobSeekerPage() {
  const { t } = useTranslation(['auth', 'jobSeekerProfile'])
  const navigate = useNavigate()
  const setSession = useSessionStore((s) => s.setSession)

  const [step, setStep] = useState<'email' | 'otp' | 'terms' | 'documents' | 'details'>('email')
  const [email, setEmail] = useState('')
  const [otpToken, setOtpToken] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [stagedDocuments, setStagedDocuments] = useState<Partial<Record<JobSeekerDocumentTypeCode, File>>>({})
  const [isFinishing, setIsFinishing] = useState(false)

  const requestEmailOtp = useRequestEmailOtp()
  const verifyEmailOtp = useVerifyEmailOtp()
  const registerJobSeeker = useRegisterJobSeeker()
  const uploadDocument = useUploadJobSeekerDocument()
  const submitForReview = useSubmitJobSeekerProfileForReview()

  function handleRequestOtp(values: { email: string }) {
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

  function handleRegister(values: JobSeekerDetailsFormValues) {
    registerJobSeeker.mutate(
      {
        fullName: values.fullName,
        nationalId: values.nationalId,
        mobileNumber: values.mobileNumber,
        email,
        otpToken,
        password: values.password,
        officeIds: values.officeIds,
        allOffices: values.allOffices,
        acceptTerms,
      },
      {
        onSuccess: async (result) => {
          setSession(result.accessToken, toSessionUser(result), result.expiresAt)
          setIsFinishing(true)

          // Best-effort — a single failed upload here doesn't block account creation; the job
          // seeker can always retry from their profile page afterward.
          for (const [documentType, file] of Object.entries(stagedDocuments) as [
            JobSeekerDocumentTypeCode,
            File,
          ][]) {
            try {
              await uploadDocument.mutateAsync({ documentType, file })
            } catch {
              // intentionally swallowed — see comment above
            }
          }

          const allPresent = REQUIRED_DOCUMENT_TYPES.every((type) => stagedDocuments[type])
          if (allPresent) {
            submitForReview.mutate(undefined, {
              onSuccess: () => void navigate('/dashboard', { replace: true }),
              onError: () => void navigate('/dashboard', { replace: true }),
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

      <RegistrationStepper current={step} steps={REGISTRATION_STEPS_WITH_DOCUMENTS} />

      {step === 'email' && (
        <>
          <p className="mb-4 text-sm text-content-secondary">{t('auth:emailStepHint')}</p>
          <EmailStep
            defaultEmail={email}
            isSubmitting={requestEmailOtp.isPending}
            submitError={errorMessage(requestEmailOtp.error)}
            onSubmit={handleRequestOtp}
          />
        </>
      )}

      {step === 'otp' && (
        <OtpStep
          contact={email}
          isSubmitting={verifyEmailOtp.isPending}
          isResending={requestEmailOtp.isPending}
          submitError={errorMessage(verifyEmailOtp.error)}
          onSubmit={handleVerifyOtp}
          onResend={() => requestEmailOtp.mutate({ email })}
          onChangeContact={() => setStep('email')}
        />
      )}

      {step === 'terms' && (
        <TermsStep
          onAgree={() => {
            setAcceptTerms(true)
            setStep('documents')
          }}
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
          onContinue={() => setStep('details')}
          onBack={() => setStep('terms')}
        />
      )}

      {step === 'details' && (
        <DetailsStep
          email={email}
          isSubmitting={registerJobSeeker.isPending || isFinishing}
          submitError={errorMessage(registerJobSeeker.error)}
          onSubmit={handleRegister}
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
