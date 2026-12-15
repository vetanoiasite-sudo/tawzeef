import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { RolePermissionsPicker } from './RolePermissionsPicker'
import type { OfficePermissionCatalogue, OfficeUser } from '../types/officeUser.types'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { StatusTag } from '@/shared/ui/StatusTag'

export function OfficeUserRow({
  user,
  catalogue,
  callerIsAdmin,
  canEdit,
  canDeactivate,
  isSavingPermissions,
  permissionsError,
  isRevoking,
  onSavePermissions,
  onRevoke,
}: {
  user: OfficeUser
  catalogue?: OfficePermissionCatalogue
  callerIsAdmin: boolean
  /** 2026-12-15 (E2E): the caller's own officeusers.edit / officeusers.deactivate — user.canManage
   * only says the target is below them, so view-only roles saw both buttons. */
  canEdit: boolean
  canDeactivate: boolean
  isSavingPermissions: boolean
  permissionsError?: string
  isRevoking: boolean
  /** onDone closes the editor — called only once the save succeeded, so permissionsError stays visible. */
  onSavePermissions: (next: { templateCodes: string[]; permissionCodes: string[] }, onDone: () => void) => void
  onRevoke: () => void
}) {
  const { t } = useTranslation('officeUsers')
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({ templateCodes: user.templateCodes, permissionCodes: user.permissionCodes })
  const [showAll, setShowAll] = useState(false)

  const isAdmin = user.role === 'OfficeAdmin'
  const templateNames = user.templateCodes
    .map((code) => catalogue?.templates.find((tpl) => tpl.code === code)?.name ?? code)
  const extraLabels = user.permissionCodes
    .map((code) => catalogue?.permissions.find((p) => p.code === code)?.label ?? code)
  const effectiveLabels = (catalogue?.permissions ?? [])
    .filter((p) => user.effectivePermissionCodes.includes(p.code))
    .map((p) => p.label)

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-medium text-text">{user.fullName}</p>
          <p className="truncate text-sm text-text-muted" dir="ltr">{user.email || user.mobileNumber}</p>
        </div>
        <StatusTag domain="officeMembership" value={user.membershipStatus} label={t(`status.${user.membershipStatus}`)} />
      </div>

      {!editing && (
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex flex-wrap gap-1.5">
            {isAdmin ? (
              <span className="inline-flex items-center rounded-full bg-brand px-2.5 py-1 text-xs font-semibold text-white">
                {t('role.OfficeAdmin')}
              </span>
            ) : templateNames.length > 0 ? (
              templateNames.map((name) => (
                <span key={name} className="inline-flex items-center rounded-full bg-brand-soft px-2.5 py-1 text-xs font-medium text-brand">
                  {name}
                </span>
              ))
            ) : (
              <span className="text-text-muted">{t('noRoles')}</span>
            )}
          </div>
          {!isAdmin && extraLabels.length > 0 && (
            <p className="text-text-muted">
              <span className="font-medium text-text">{t('extraPermissionsLabel')}: </span>
              {extraLabels.join('، ')}
            </p>
          )}
          {!isAdmin && effectiveLabels.length > 0 && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="self-start text-xs font-medium text-brand hover:underline">
              {showAll ? t('hideAllPermissions') : t('showAllPermissions', { count: effectiveLabels.length })}
            </button>
          )}
          {showAll && <p className="text-xs leading-5 text-text-muted">{effectiveLabels.join('، ')}</p>}
        </div>
      )}

      {user.canManage && (canEdit || canDeactivate) && !editing && (
        <div className="flex flex-wrap gap-2">
          {canEdit && !isAdmin && catalogue && (
            <Button
              variant="secondary"
              onClick={() => {
                setDraft({ templateCodes: user.templateCodes, permissionCodes: user.permissionCodes })
                setEditing(true)
              }}
            >
              {t('editPermissions')}
            </Button>
          )}
          {canDeactivate && (
          <Button
            variant="danger"
            disabled={isRevoking}
            onClick={() => {
              if (window.confirm(t('revokeConfirm'))) onRevoke()
            }}
          >
            {t('revoke')}
          </Button>
          )}
        </div>
      )}

      {editing && catalogue && (
        <div className="flex flex-col gap-3 border-t border-surface-muted pt-3">
          <RolePermissionsPicker
            catalogue={catalogue}
            templateCodes={draft.templateCodes}
            permissionCodes={draft.permissionCodes}
            callerIsAdmin={callerIsAdmin}
            onChange={setDraft}
          />
          {permissionsError && <p className="text-sm text-danger">{permissionsError}</p>}
          <div className="flex gap-2">
            <Button
              variant="primary"
              disabled={isSavingPermissions}
              loading={isSavingPermissions}
              onClick={() => onSavePermissions(draft, () => setEditing(false))}
            >
              {t('saveChanges')}
            </Button>
            <Button variant="secondary" onClick={() => setEditing(false)}>
              {t('cancel')}
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}
