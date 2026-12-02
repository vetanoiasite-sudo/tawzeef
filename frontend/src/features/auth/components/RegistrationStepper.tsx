import clsx from 'clsx'
import { useTranslation } from 'react-i18next'

// Confirmed 2026-12-01: terms acceptance is its own wizard step (full text + checkbox, gating
// the "continue" button), the same way "documents" already is — not a link out of the details
// form (TermsStep's own doc comment explains why).
const DEFAULT_STEPS = ['email', 'otp', 'terms', 'details'] as const
// Job-seeker AND employer registration (2026-11-24 product request, confirmed for both roles):
// document upload is its own step inside the wizard. Confirmed 2026-12-01: it now runs BEFORE
// "بيانات الحساب" — files are only staged client-side here (DocumentStageCard's own doc comment)
// and actually uploaded right after the account is created at the details step.
export const REGISTRATION_STEPS_WITH_DOCUMENTS = ['email', 'otp', 'terms', 'documents', 'details'] as const
// Confirmed 2026-12-02 (خطوات التسجيل لطالب العمل.docx): job-seeker registration only — "بيانات
// الحساب" splits into "البيانات الشخصية" then "البيانات الوظيفية", so this flow gets its own
// 6-step list instead of REGISTRATION_STEPS_WITH_DOCUMENTS' single "details" step.
export const REGISTRATION_STEPS_JOB_SEEKER = [
  'email',
  'otp',
  'terms',
  'documents',
  'personal-data',
  'job-data',
] as const
type Step = 'email' | 'otp' | 'terms' | 'details' | 'documents' | 'personal-data' | 'job-data'

const LABEL_KEY: Record<Step, string> = {
  email: 'auth:stepEmail',
  otp: 'auth:stepOtp',
  terms: 'auth:stepTerms',
  details: 'auth:stepDetails',
  documents: 'auth:stepDocuments',
  'personal-data': 'auth:stepPersonalData',
  'job-data': 'auth:stepJobData',
}

/**
 * Horizontal progress stepper placed at the top of registration cards. Each
 * step is a numbered circle connected by a track; completed steps use the
 * brand color, the current step is highlighted, and upcoming steps are muted.
 * Shared across job-seeker registration and employer registration — each
 * passes its own `steps` list (they don't have the same step count).
 */
export function RegistrationStepper({
  current,
  steps = DEFAULT_STEPS,
}: {
  current: Step
  steps?: readonly Step[]
}) {
  const { t } = useTranslation('auth')
  const currentIndex = steps.indexOf(current)

  return (
    <div className="mb-6">
      <p className="mb-3 text-center text-[12px] font-bold uppercase tracking-[0.14em] text-brand">
        {t('stepProgress', {
          defaultValue: 'الخطوة {{current}} من {{total}}',
          current: currentIndex + 1,
          total: steps.length,
        })}
      </p>
      <ol className="flex items-start justify-between" aria-label="progress">
        {steps.map((step, index) => {
          const isDone = index < currentIndex
          const isCurrent = index === currentIndex
          return (
            <li
              key={step}
              className="relative flex flex-1 flex-col items-center"
              aria-current={isCurrent ? 'step' : undefined}
            >
              {index > 0 && (
                <span
                  aria-hidden
                  className={clsx(
                    'absolute top-[14px] h-[2px] w-1/2 -translate-y-1/2',
                    'end-1/2',
                    isDone || isCurrent ? 'bg-brand' : 'bg-border-primary',
                  )}
                />
              )}
              {index < steps.length - 1 && (
                <span
                  aria-hidden
                  className={clsx(
                    'absolute top-[14px] h-[2px] w-1/2 -translate-y-1/2',
                    'start-1/2',
                    isDone ? 'bg-brand' : 'bg-border-primary',
                  )}
                />
              )}
              <span
                className={clsx(
                  'relative z-10 flex h-7 w-7 items-center justify-center rounded-full border text-[12px] font-bold transition-colors',
                  isDone && 'border-brand bg-brand text-white',
                  isCurrent && 'border-brand bg-brand text-white',
                  !isDone && !isCurrent && 'border-border-primary bg-surface text-content-tertiary',
                )}
              >
                {isDone ? <CheckIcon /> : index + 1}
              </span>
              <span
                className={clsx(
                  'mt-2 text-center text-[12px] leading-[16px]',
                  isCurrent ? 'font-bold text-content-primary' : 'text-content-tertiary',
                )}
              >
                {t(LABEL_KEY[step])}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M5 12l5 5L20 7"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
