import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { useSessionStore } from '@/shared/auth/sessionStore'
import { toSessionUser } from '../api/auth.mapper'
import { useRegisterAdvertiser, useRequestEmailOtp, useVerifyEmailOtp } from '../api/auth.queries'
import { AdvertiserDetailsStep } from '../components/AdvertiserDetailsStep'
import { AuthHeader } from '../components/AuthHeader'
import { AuthScaffold } from '../components/AuthScaffold'
import { EmailStep } from '../components/EmailStep'
import { OtpStep } from '../components/OtpStep'
import { RegistrationStepper } from '../components/RegistrationStepper'
import { TermsStep } from '../components/TermsStep'
import type { AdvertiserDetailsFormValues } from '../schemas/auth.schemas'
import { LoadingState } from '@/shared/ui/LoadingState'
import { useToast } from '@/shared/ui/useToast'
import { useRegistrationDraft, useWizardStep, withoutPasswords } from '../lib/registrationDraft'

const STEPS = ['email', 'otp', 'terms', 'details'] as const
type Step = (typeof STEPS)[number]
type DetailsDraft = Partial<Omit<AdvertiserDetailsFormValues, 'password' | 'confirmPassword'>>
/** What the browser keeps between reloads (lib/registrationDraft.ts) — never the password. */
type AdvertiserDraft = {
  step: Step
  email: string
  otpToken: string
  acceptTerms: boolean
  detailsDraft: DetailsDraft | null
}

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

// Advertiser has no document/KYC step (RegisterAdvertiserDto's doc comment) — the wizard ends at
// "details" and goes straight to the dashboard, unlike RegisterEmployerPage's 4-step flow.
export default function RegisterAdvertiserPage() {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const setSession = useSessionStore((s) => s.setSession)
  const toast = useToast()

  const [email, setEmail] = useState('')
  const [otpToken, setOtpToken] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [detailsDraft, setDetailsDraft] = useState<DetailsDraft | null>(null)
  const [restoredAtDetails, setRestoredAtDetails] = useState(false)

  // 2026-12-15 (UX review, product owner — "يكمّل من مكانه"): same as RegisterJobSeekerPage.
  const [step, setStep] = useWizardStep<Step>(STEPS, (candidate) =>
    candidate === 'email' ? true : candidate === 'otp' ? email !== '' : otpToken !== '',
  )
  const draftSnapshot = useMemo<AdvertiserDraft>(
    () => ({ step, email, otpToken, acceptTerms, detailsDraft }),
    [step, email, otpToken, acceptTerms, detailsDraft],
  )
  const draft = useRegistrationDraft<AdvertiserDraft>('advertiser', draftSnapshot, (saved) => {
    setEmail(saved.email)
    setOtpToken(saved.otpToken)
    setAcceptTerms(saved.acceptTerms)
    setDetailsDraft(saved.detailsDraft)
    setRestoredAtDetails(saved.step === 'details')
    setStep(saved.step, { replace: true })
    if (saved.step !== 'email') toast.success(t('registrationDraftRestored'))
  })

  const requestEmailOtp = useRequestEmailOtp()
  const verifyEmailOtp = useVerifyEmailOtp()
  const registerAdvertiser = useRegisterAdvertiser()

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

  function handleRegister(values: AdvertiserDetailsFormValues) {
    registerAdvertiser.mutate(
      {
        displayName: values.displayName,
        representativeName: values.representativeName,
        mobileNumber: values.mobileNumber,
        email,
        otpToken,
        password: values.password,
        officeIds: values.officeIds,
        allOffices: values.allOffices,
        acceptTerms,
      },
      {
        onSuccess: (result) => {
          setSession(result.accessToken, toSessionUser(result), result.expiresAt)
          // The account exists now — the browser draft goes.
          void draft.clear().then(() => navigate('/advertiser/dashboard', { replace: true }))
        },
      },
    )
  }

  return (
    <AuthScaffold maxWidth={520}>
      <AuthHeader title={t('registerAdvertiserTitle')} />

      <RegistrationStepper current={step} />

      {!draft.ready && <LoadingState />}

      {draft.ready && step === 'email' && (
        <>
          <p className="mb-4 text-sm text-content-secondary">{t('emailStepHint')}</p>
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
          onAgree={() => setStep('details')}
          onBack={() => setStep('otp')}
        />
      )}

      {draft.ready && step === 'details' && (
        <>
          {restoredAtDetails && (
            <p
              role="status"
              className="mb-4 rounded-200 border border-brand/30 bg-brand-soft/40 px-4 py-3 text-sm font-medium text-content-primary"
            >
              {t('registrationDraftRetypePassword')}
            </p>
          )}
          <AdvertiserDetailsStep
            email={email}
            defaultValues={detailsDraft ?? undefined}
            onDraftChange={(values) => setDetailsDraft(withoutPasswords(values))}
            isSubmitting={registerAdvertiser.isPending}
            submitError={errorMessage(registerAdvertiser.error)}
            onSubmit={handleRegister}
          />
        </>
      )}

      <p className="mt-6 text-center text-[14px] text-content-secondary">
        {t('alreadyHaveAccount')}{' '}
        <Link to="/login" className="font-bold text-brand hover:text-brand-hover hover:underline">
          {t('loginLink')}
        </Link>
      </p>
    </AuthScaffold>
  )
}
