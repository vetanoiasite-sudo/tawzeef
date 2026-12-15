import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { useSessionStore } from '@/shared/auth/sessionStore'
import { roleLandingPath } from '@/shared/auth/roleLandingPath'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/TextInput'
import { AuthHeader } from '../components/AuthHeader'
import { AuthScaffold } from '../components/AuthScaffold'
import { toSessionUser } from '../api/auth.mapper'
import { useLogin } from '../api/auth.queries'
import { loginSchema, type LoginFormValues } from '../schemas/auth.schemas'

export default function LoginPage() {
  const { t } = useTranslation(['auth', 'validation'])
  const navigate = useNavigate()
  const location = useLocation()
  const setSession = useSessionStore((s) => s.setSession)
  const login = useLogin()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  function onSubmit(values: LoginFormValues) {
    login.mutate(values, {
      onSuccess: (result) => {
        setSession(result.accessToken, toSessionUser(result), result.expiresAt)
        // Confirmed 2026-11-30 (real bug, reported by the user): always land on the role's own
        // first screen after login, never on whatever page RequireAuth's redirect= param carried —
        // a user bounced to /login while viewing something no longer wants to land back on that
        // exact page, especially if they're logging into a different account. Every other
        // login-success flow in this codebase (AcceptStaffInvitePage, etc.) already does this
        // unconditionally; this was the one place that didn't.
        // 2026-12-15 (UX review, confirmed by the user): the one exception — a visitor who pressed
        // "سجّل دخول وقدّم" on a job ad (?apply=<id>) and turns out to be a job seeker goes back to
        // that ad to apply. Only an id is taken (never a free path), and any other role still
        // lands on its own home.
        const applyTo = new URLSearchParams(location.search).get('apply')
        if (result.role === 'JobSeeker' && applyTo && /^[0-9a-fA-F-]{36}$/.test(applyTo)) {
          void navigate(`/jobs/${applyTo}`, { replace: true })
          return
        }
        void navigate(roleLandingPath(result.role), { replace: true })
      },
    })
  }

  const submitError = login.error instanceof ApiError ? login.error.messages[0] : undefined

  return (
    <AuthScaffold>
      <AuthHeader
        title={t('auth:loginTitle')}
        subtitle={t('auth:loginSubtitle', {
          defaultValue: 'ادخل إلى حسابك للوصول إلى المكاتب والوظائف والطلبات.',
        })}
      />

      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} className="flex flex-col gap-5">
        <TextInput
          id="identifier"
          type="text"
          autoComplete="username"
          placeholder={t('auth:loginIdentifierPlaceholder')}
          label={t('auth:loginIdentifierLabel')}
          error={errors.identifier ? t(errors.identifier.message ?? '') : undefined}
          {...register('identifier')}
        />

        <TextInput
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          label={t('auth:loginPasswordLabel')}
          error={errors.password ? t(errors.password.message ?? '') : undefined}
          {...register('password')}
        />

        <Link
          to="/forgot-password"
          className="-mt-2 self-end text-[13px] font-bold text-brand hover:text-brand-hover hover:underline"
        >
          {t('auth:forgotPasswordLink')}
        </Link>

        {submitError && (
          <div
            role="alert"
            className="rounded-200 border border-danger/30 bg-negative-soft px-4 py-3 text-[14px] font-medium text-danger"
          >
            {submitError}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          disabled={login.isPending}
          loading={login.isPending}
          loadingText={t('auth:loginSubmitting', { defaultValue: 'جارٍ تسجيل الدخول...' })}
        >
          {t('auth:loginSubmit')}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <span className="h-px flex-1 bg-border-primary" aria-hidden />
        <span className="text-[12px] font-bold uppercase tracking-[0.12em] text-content-tertiary">
          {t('auth:orDivider', { defaultValue: 'أو' })}
        </span>
        <span className="h-px flex-1 bg-border-primary" aria-hidden />
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-center text-[14px] text-content-secondary">{t('auth:noAccount')}</p>
        <div className="grid grid-cols-1 gap-2">
          <AuthLinkButton to="/register/job-seeker" icon={<SeekerIcon />}>
            {t('auth:registerLink')}
          </AuthLinkButton>
          <AuthLinkButton to="/register/employer" icon={<EmployerIcon />}>
            {t('auth:registerEmployerLink')}
          </AuthLinkButton>
          <AuthLinkButton to="/register/advertiser" icon={<AdvertiserIcon />}>
            {t('auth:registerAdvertiserLink')}
          </AuthLinkButton>
        </div>
      </div>
    </AuthScaffold>
  )
}

function AuthLinkButton({
  to,
  icon,
  children,
}: {
  to: string
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <Link
      to={to}
      className="group flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-200 border border-border-primary bg-surface px-3 text-[14px] font-bold text-content-primary transition-colors hover:border-brand hover:text-brand"
    >
      {icon}
      <span>{children}</span>
    </Link>
  )
}

function SeekerIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

function EmployerIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="7" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3 12h18" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

function AdvertiserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M16 9c1 1 1 5 0 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M19 7c2 2 2 8 0 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}
