import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { useSessionStore } from '@/shared/auth/sessionStore'
import {
  REQUIRED_DOCUMENT_TYPES,
  useSubmitEmployerProfileForReview,
  useUploadEmployerDocument,
  type EmployerDocumentTypeCode,
} from '@/features/employer-profile'
import { toSessionUser } from '../api/auth.mapper'
import {
  useRegisterEmployer,
  useRequestEmailOtp,
  useVerifyEmailOtp,
} from '../api/auth.queries'
import { AuthHeader } from '../components/AuthHeader'
import { AuthScaffold } from '../components/AuthScaffold'
import { DocumentsStageStep } from '../components/DocumentsStageStep'
import { EmailStep } from '../components/EmailStep'
import { EmployerDetailsStep } from '../components/EmployerDetailsStep'
import { OtpStep } from '../components/OtpStep'
import { REGISTRATION_STEPS_WITH_DOCUMENTS, RegistrationStepper } from '../components/RegistrationStepper'
import { TermsStep } from '../components/TermsStep'
import type { EmployerDetailsFormValues } from '../schemas/auth.schemas'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

// Confirmed 2026-12-01: mirrors RegisterJobSeekerPage exactly — document staging runs BEFORE
// "بيانات الحساب" (the account doesn't exist yet there), and the real, authenticated uploads
// happen in handleRegister's onSuccess, right after the account is created.
export default function RegisterEmployerPage() {
  const { t } = useTranslation(['auth', 'employerProfile'])
  const navigate = useNavigate()
  const setSession = useSessionStore((s) => s.setSession)

  const [step, setStep] = useState<'email' | 'otp' | 'terms' | 'documents' | 'details'>('email')
  const [email, setEmail] = useState('')
  const [otpToken, setOtpToken] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [stagedDocuments, setStagedDocuments] = useState<Partial<Record<EmployerDocumentTypeCode, File>>>({})
  const [isFinishing, setIsFinishing] = useState(false)

  const requestEmailOtp = useRequestEmailOtp()
  const verifyEmailOtp = useVerifyEmailOtp()
  const registerEmployer = useRegisterEmployer()
  const uploadDocument = useUploadEmployerDocument()
  const submitForReview = useSubmitEmployerProfileForReview()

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

  function handleRegister(values: EmployerDetailsFormValues) {
    registerEmployer.mutate(
      {
        representativeName: values.representativeName,
        mobileNumber: values.mobileNumber,
        email,
        otpToken,
        password: values.password,
        legalName: values.legalName,
        displayName: values.displayName,
        officeIds: values.officeIds,
        allOffices: values.allOffices,
        acceptTerms,
      },
      {
        onSuccess: async (result) => {
          setSession(result.accessToken, toSessionUser(result), result.expiresAt)
          setIsFinishing(true)

          // Best-effort — a single failed upload here doesn't block account creation; the
          // employer can always retry from their company-profile page afterward.
          for (const [documentType, file] of Object.entries(stagedDocuments) as [
            EmployerDocumentTypeCode,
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
              onSuccess: () => void navigate('/employer/dashboard', { replace: true }),
              onError: () => void navigate('/employer/dashboard', { replace: true }),
            })
          } else {
            void navigate('/employer/dashboard', { replace: true })
          }
        },
      },
    )
  }

  return (
    <AuthScaffold maxWidth={520}>
      <AuthHeader title={t('auth:registerEmployerTitle')} />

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
          items={REQUIRED_DOCUMENT_TYPES.map((type) => ({
            type,
            label: t(`employerProfile:documentType.${type}`),
            file: stagedDocuments[type],
          }))}
          hint={t('auth:documentsStepHint')}
          onSelect={(type, file) => setStagedDocuments((prev) => ({ ...prev, [type]: file }))}
          onContinue={() => setStep('details')}
          onBack={() => setStep('terms')}
        />
      )}

      {step === 'details' && (
        <EmployerDetailsStep
          email={email}
          isSubmitting={registerEmployer.isPending || isFinishing}
          submitError={errorMessage(registerEmployer.error)}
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
          to="/register/job-seeker"
          className="font-bold text-brand hover:text-brand-hover hover:underline"
        >
          {t('auth:registerLink')}
        </Link>
      </p>
    </AuthScaffold>
  )
}
