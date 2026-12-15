import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { useAccess } from '@/shared/auth/useAccess'
import { useSessionStore } from '@/shared/auth/sessionStore'
import { useToast } from '@/shared/ui/useToast'
import { InviteOfficeUserForm } from '../components/InviteOfficeUserForm'
import { OfficeUserRow } from '../components/OfficeUserRow'
import { PendingInvitesSection } from '../components/PendingInvitesSection'
import {
  useDeactivateOfficeUser,
  useInviteOfficeUser,
  useOfficePermissionCatalogue,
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

/** صلاحيات موظفين المكتب (2026-12-08): every staff member with their roles and permissions.
 * Open to anyone with officeusers.view (أبونا sees it read-only); مدير الخدمة and مسئول
 * الصلاحيات can invite and change — each row says whether the caller may manage that member. */
export default function OfficeUsersPage() {
  const { t } = useTranslation('officeUsers')
  const toast = useToast()
  const { hasPermission } = useAccess()
  const callerIsAdmin = useSessionStore((s) => s.user?.role === 'OfficeAdmin' || s.user?.isSuperAdmin === true)
  const canInvite = hasPermission('officeusers.invite')
  const [showInvite, setShowInvite] = useState(false)

  const { data: users, isLoading } = useOfficeUsers()
  const { data: catalogue } = useOfficePermissionCatalogue()
  const inviteUser = useInviteOfficeUser()
  const updatePermissions = useUpdateOfficeUserPermissions()
  const deactivateUser = useDeactivateOfficeUser()

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8">
      <BackToHomeLink />
      <PageHeader
        title={t('pageTitle')}
        action={
          canInvite &&
          !showInvite && (
            <Button variant="primary" onClick={() => setShowInvite(true)}>
              {t('inviteNew')}
            </Button>
          )
        }
      />

      {showInvite && (
        <InviteOfficeUserForm
          catalogue={catalogue}
          callerIsAdmin={callerIsAdmin}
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

      <PendingInvitesSection canInvite={canInvite} />

      {deactivateUser.error && <p className="text-sm text-danger">{errorMessage(deactivateUser.error)}</p>}

      {isLoading && <LoadingState />}

      {!isLoading && users && users.length === 0 && <EmptyState message={t('emptyList')} />}

      {!isLoading && users && users.length > 0 && (
        <div className="flex flex-col gap-3">
          {users.map((user) => (
            <OfficeUserRow
              key={user.membershipId}
              user={user}
              catalogue={catalogue}
              callerIsAdmin={callerIsAdmin}
              canEdit={hasPermission('officeusers.edit')}
              canDeactivate={hasPermission('officeusers.deactivate')}
              isSavingPermissions={updatePermissions.isPending && updatePermissions.variables?.membershipId === user.membershipId}
              permissionsError={
                updatePermissions.variables?.membershipId === user.membershipId ? errorMessage(updatePermissions.error) : undefined
              }
              isRevoking={deactivateUser.isPending && deactivateUser.variables === user.membershipId}
              onSavePermissions={(next, onDone) =>
                updatePermissions.mutate(
                  { membershipId: user.membershipId, ...next },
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
