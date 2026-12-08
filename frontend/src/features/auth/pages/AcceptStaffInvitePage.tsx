import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { useSessionStore } from '@/shared/auth/sessionStore'
import { roleLandingPath } from '@/shared/auth/roleLandingPath'
import { toSessionUser } from '../api/auth.mapper'
import { useAcceptEmployerInvite, useAcceptStaffInvite } from '../api/auth.queries'
import { AcceptInvitePasswordStep } from '../components/AcceptInvitePasswordStep'
import { AuthHeader } from '../components/AuthHeader'
import { AuthScaffold } from '../components/AuthScaffold'
import { EmptyState } from '@/shared/ui/EmptyState'
import type { AcceptInvitePasswordFormValues } from '../schemas/auth.schemas'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

/// <summary>Only reachable from the one-time link an OfficeAdmin/SuperAdmin invite emails
/// (OfficeUsersController.Invite, confirmed 2026-11-29, revised same day) — ?token=... in the
/// URL identifies which invite this is. Email + password only, no phone number anywhere in this
/// flow — the invitee just sets their own password here. Nobody but the invitee ever sees or
/// sets it (OfficeStaffInvite's doc comment).</summary>
export default function AcceptStaffInvitePage({ kind = 'office' }: { kind?: 'office' | 'employer' }) {
  const { t } = useTranslation('auth')
  const title = kind === 'employer' ? t('acceptEmployerInviteTitle') : t('acceptInviteTitle')
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const inviteToken = searchParams.get('token')
  const setSession = useSessionStore((s) => s.setSession)

  // Same page for an office invite and (2026-12-08) a company staff invite — only the endpoint
  // and the title differ.
  const acceptOffice = useAcceptStaffInvite()
  const acceptEmployer = useAcceptEmployerInvite()
  const acceptInvite = kind === 'employer' ? acceptEmployer : acceptOffice

  function handleAccept(values: AcceptInvitePasswordFormValues) {
    if (!inviteToken) return
    acceptInvite.mutate(
      { inviteToken, password: values.password },
      {
        onSuccess: (result) => {
          setSession(result.accessToken, toSessionUser(result), result.expiresAt)
          void navigate(roleLandingPath(result.role), { replace: true })
        },
      },
    )
  }

  if (!inviteToken) {
    return (
      <AuthScaffold maxWidth={520}>
        <AuthHeader title={title} />
        <EmptyState message={t('acceptInviteMissingToken')} />
      </AuthScaffold>
    )
  }

  return (
    <AuthScaffold maxWidth={520}>
      <AuthHeader title={title} />

      <AcceptInvitePasswordStep
        isSubmitting={acceptInvite.isPending}
        submitError={errorMessage(acceptInvite.error)}
        onSubmit={handleAccept}
      />
    </AuthScaffold>
  )
}

/** /accept-employer-invite — a company staff member's invite link (2026-12-08). */
export function AcceptEmployerInvitePage() {
  return <AcceptStaffInvitePage kind="employer" />
}
