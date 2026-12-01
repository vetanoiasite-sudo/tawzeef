import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError } from '@/shared/api/types'
import { useSessionStore } from '@/shared/auth/sessionStore'
import { roleLandingPath } from '@/shared/auth/roleLandingPath'
import { toSessionUser } from '../api/auth.mapper'
import { useAcceptStaffInvite } from '../api/auth.queries'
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
export default function AcceptStaffInvitePage() {
  const { t } = useTranslation('auth')
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const inviteToken = searchParams.get('token')
  const setSession = useSessionStore((s) => s.setSession)

  const acceptInvite = useAcceptStaffInvite()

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
        <AuthHeader title={t('acceptInviteTitle')} />
        <EmptyState message={t('acceptInviteMissingToken')} />
      </AuthScaffold>
    )
  }

  return (
    <AuthScaffold maxWidth={520}>
      <AuthHeader title={t('acceptInviteTitle')} />

      <AcceptInvitePasswordStep
        isSubmitting={acceptInvite.isPending}
        submitError={errorMessage(acceptInvite.error)}
        onSubmit={handleAccept}
      />
    </AuthScaffold>
  )
}
