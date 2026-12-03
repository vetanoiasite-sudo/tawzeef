import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { useToast } from '@/shared/ui/useToast'
import { InviteOfficeUserForm } from '../components/InviteOfficeUserForm'
import { OfficeUserRow } from '../components/OfficeUserRow'
import {
  useDeactivateOfficeUser,
  useInviteOfficeUser,
  useOfficeUsers,
  useUpdateOfficeUserPermissions,
} from '../api/officeUser.queries'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

export default function OfficeUsersPage() {
  const { t } = useTranslation('officeUsers')
  const toast = useToast()
  const [showInvite, setShowInvite] = useState(false)

  const { data: users, isLoading } = useOfficeUsers()
  const inviteUser = useInviteOfficeUser()
  const updatePermissions = useUpdateOfficeUserPermissions()
  const deactivateUser = useDeactivateOfficeUser()

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <BackToHomeLink />
      <PageHeader
        title={t('pageTitle')}
        action={
          !showInvite && (
            <Button variant="primary" onClick={() => setShowInvite(true)}>
              {t('inviteNew')}
            </Button>
          )
        }
      />

      {showInvite && (
        <InviteOfficeUserForm
          isSubmitting={inviteUser.isPending}
          error={errorMessage(inviteUser.error)}
          onSubmit={(payload) =>
            inviteUser.mutate(payload, {
              onSuccess: () => {
                setShowInvite(false)
                toast.success(t('inviteSuccess'))
              },
            })
          }
          onCancel={() => setShowInvite(false)}
        />
      )}

      {/* e.g. "can't revoke yourself" / "last admin" — used to fail silently (2026-12-03). */}
      {deactivateUser.error && <p className="text-sm text-danger">{errorMessage(deactivateUser.error)}</p>}

      {isLoading && <LoadingState />}

      {!isLoading && users && users.length === 0 && <EmptyState message={t('emptyList')} />}

      {!isLoading && users && users.length > 0 && (
        <div className="flex flex-col gap-3">
          {users.map((user) => (
            <OfficeUserRow
              key={user.membershipId}
              user={user}
              // Both mutations are shared across every row (confirmed 2026-12-02, same bug class
              // as MyApplicationsPage's withdraw button) — scope to this row's own membership the
              // same way `permissionsError` below already does, or acting on one user would show
              // every other row as busy too.
              isSavingPermissions={updatePermissions.isPending && updatePermissions.variables?.membershipId === user.membershipId}
              permissionsError={
                updatePermissions.variables?.membershipId === user.membershipId
                  ? errorMessage(updatePermissions.error)
                  : undefined
              }
              isRevoking={deactivateUser.isPending && deactivateUser.variables === user.membershipId}
              onSavePermissions={(permissionCodes, onDone) =>
                updatePermissions.mutate(
                  { membershipId: user.membershipId, permissionCodes },
                  {
                    onSuccess: () => {
                      onDone()
                      toast.success(t('permissionsSaveSuccess'))
                    },
                  },
                )
              }
              onRevoke={() => deactivateUser.mutate(user.membershipId)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
