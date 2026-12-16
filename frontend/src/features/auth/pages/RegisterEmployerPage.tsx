import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { useSessionStore } from '@/shared/auth/sessionStore'
import {
  EMPLOYER_BUSINESS_TYPES,
  requiredDocumentTypesFor,
  useSubmitEmployerProfileForReview,
  useUploadEmployerDocument,
  type EmployerBusinessTypeCode,
  type EmployerDocumentTypeCode,
} from '@/features/employer-profile'
import { Select } from '@/shared/ui/Select'
import { LoadingState } from '@/shared/ui/LoadingState'
import { useToast } from '@/shared/ui/useToast'
import { toSessionUser } from '../api/auth.mapper'
import { useRegisterEmployer, useRequestEmailOtp, useVerifyEmailOtp } from '../api/auth.queries'
import { AuthHeader } from '../components/AuthHeader'
import { AuthScaffold } from '../components/AuthScaffold'
import { DocumentsStageStep } from '../components/DocumentsStageStep'
import { EmailStep } from '../components/EmailStep'
import { EmployerDetailsStep } from '../components/EmployerDetailsStep'
import { OtpStep } from '../components/OtpStep'
import {
  REGISTRATION_STEPS_WITH_DOCUMENTS,
  RegistrationStepper,
} from '../components/RegistrationStepper'
import { TermsStep } from '../components/TermsStep'
import { useRegistrationDraft, useWizardStep, withoutPasswords } from '../lib/registrationDraft'
import type { EmployerDetailsFormValues } from '../schemas/auth.schemas'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

const STEPS = ['email', 'otp', 'terms', 'documents', 'details'] as const
type Step = (typeof STEPS)[number]
type DetailsDraft = Partial<Omit<EmployerDetailsFormValues, 'password' | 'confirmPassword'>>

/** What the browser keeps between reloads (lib/registrationDraft.ts) — never the password. */
type EmployerDraft = {
  step: Step
  email: string
  otpToken: string
  acceptTerms: boolean
  stagedDocuments: Partial<Record<EmployerDocumentTypeCode, File>>
  businessType: EmployerBusinessTypeCode | ''
  detailsDraft: DetailsDraft | null
}

// Confirmed 2026-12-01: mirrors RegisterJobSeekerPage exactly — document staging runs BEFORE
// "بيانات الحساب" (the account doesn't exist yet there), and the real, authenticated uploads
// happen in handleRegister's onSuccess, right after the account is created.
export default function RegisterEmployerPage() {
  const { t } = useTranslation(['auth', 'employerProfile'])
  const navigate = useNavigate()
  const setSession = useSessionStore((s) => s.setSession)
  const toast = useToast()

  const [email, setEmail] = useState('')
  const [otpToken, setOtpToken] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [stagedDocuments, setStagedDocuments] = useState<
    Partial<Record<EmployerDocumentTypeCode, File>>
  >({})
  // 2026-12-03: picked in the documents step — it decides which documents are required there.
  const [businessType, setBusinessType] = useState<EmployerBusinessTypeCode | ''>('')
  const requiredTypes = businessType ? requiredDocumentTypesFor(businessType) : []
  const [isFinishing, setIsFinishing] = useState(false)
  const [detailsDraft, setDetailsDraft] = useState<DetailsDraft | null>(null)
  const [restoredAtDetails, setRestoredAtDetails] = useState(false)

  // 2026-12-15 (UX review, product owner — "يكمّل من مكانه"): same as RegisterJobSeekerPage —
  // the step is in the address (browser back = previous step) and everything except the password
  // is kept in this browser and restored after a reload.
  const [step, setStep] = useWizardStep<Step>(STEPS, (candidate) =>
    candidate === 'email' ? true : candidate === 'otp' ? email !== '' : otpToken !== '',
  )
  const draftSnapshot = useMemo<EmployerDraft>(
    () => ({ step, email, otpToken, acceptTerms, stagedDocuments, businessType, detailsDraft }),
    [step, email, otpToken, acceptTerms, stagedDocuments, businessType, detailsDraft],
  )
  const draft = useRegistrationDraft<EmployerDraft>('employer', draftSnapshot, (saved) => {
    setEmail(saved.email)
    setOtpToken(saved.otpToken)
    setAcceptTerms(saved.acceptTerms)
    setStagedDocuments(saved.stagedDocuments ?? {})
    setBusinessType(saved.businessType ?? '')
    setDetailsDraft(saved.detailsDraft)
    setRestoredAtDetails(saved.step === 'details')
    setStep(saved.step, { replace: true })
    if (saved.step !== 'email') toast.success(t('auth:registrationDraftRestored'))
  })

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
        businessType: businessType || 'Other',
        website: values.website || undefined,
        governorate: values.governorate,
        city: values.city,
        address: values.address,
        businessActivity: values.businessActivity,
        hiringContactName: values.hiringContactName,
        hiringContactPhone: values.hiringContactPhone,
        hiringContactEmail: values.hiringContactEmail || undefined,
        officeIds: values.officeIds,
        allOffices: values.allOffices,
        acceptTerms,
      },
      {
        onSuccess: async (result) => {
          setSession(result.accessToken, toSessionUser(result), result.expiresAt)
          setIsFinishing(true)
          // The account exists now — the browser draft goes.
          await draft.clear()

          // Best-effort — a single failed upload here doesn't block account creation; the
          // employer can always retry from their company-profile page afterward.
          // Only the documents the chosen business type needs — a file staged before switching
          // type (e.g. a shop licence, then type changed to pharmacy) is not uploaded.
          for (const [documentType, file] of Object.entries(stagedDocuments) as [
            EmployerDocumentTypeCode,
            File,
          ][]) {
            if (!requiredTypes.includes(documentType)) continue
            try {
              await uploadDocument.mutateAsync({ documentType, file })
            } catch {
              // intentionally swallowed — see comment above
            }
          }

          const allPresent = requiredTypes.every((type) => stagedDocuments[type])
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

      {!draft.ready && <LoadingState />}

      {draft.ready && step === 'email' && (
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

      {draft.ready && step === 'otp' && (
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

      {draft.ready && step === 'terms' && (
        <TermsStep
          checked={acceptTerms}
          onCheckedChange={setAcceptTerms}
          onAgree={() => setStep('documents')}
          onBack={() => setStep('otp')}
        />
      )}

      {draft.ready && step === 'documents' && (
        <DocumentsStageStep
          header={
            <div className="flex flex-col gap-1.5">
              <Select
                id="businessType"
                label={t('employerProfile:businessTypeLabel')}
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value as EmployerBusinessTypeCode | '')}
              >
                <option value="">{t('employerProfile:businessTypePlaceholder')}</option>
                {EMPLOYER_BUSINESS_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {t(`employerProfile:businessType.${type}`)}
                  </option>
                ))}
              </Select>
              <p className="text-xs text-content-tertiary">
                {t('employerProfile:businessTypeHint')}
              </p>
            </div>
          }
          continueDisabled={!businessType}
          items={requiredTypes.map((type) => ({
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

      {draft.ready && step === 'details' && (
        <>
          {restoredAtDetails && (
            <p
              role="status"
              className="mb-4 rounded-200 border border-brand/30 bg-brand-soft/40 px-4 py-3 text-sm font-medium text-content-primary"
            >
              {t('auth:registrationDraftRetypePassword')}
            </p>
          )}
          <EmployerDetailsStep
            email={email}
            defaultValues={detailsDraft ?? undefined}
            onDraftChange={(values) => setDetailsDraft(withoutPasswords(values))}
            isSubmitting={registerEmployer.isPending || isFinishing}
            submitError={errorMessage(registerEmployer.error)}
            onSubmit={handleRegister}
          />
        </>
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
