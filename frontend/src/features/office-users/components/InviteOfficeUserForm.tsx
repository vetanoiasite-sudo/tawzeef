import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { RolePermissionsPicker } from './RolePermissionsPicker'
import type { InviteOfficeUserPayload, OfficePermissionCatalogue, OfficeUserRoleCode } from '../types/officeUser.types'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'

export function InviteOfficeUserForm({
  catalogue,
  callerIsAdmin,
  isSubmitting,
  error,
  onSubmit,
  onCancel,
}: {
  catalogue?: OfficePermissionCatalogue
  /** Only مدير الخدمة may invite another مدير الخدمة (2026-12-08). */
  callerIsAdmin: boolean
  isSubmitting: boolean
  error?: string
  onSubmit: (payload: InviteOfficeUserPayload) => void
  onCancel: () => void
}) {
  const { t } = useTranslation('officeUsers')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<OfficeUserRoleCode>('OfficeStaff')
  const [assignment, setAssignment] = useState<{ templateCodes: string[]; permissionCodes: string[] }>({
    templateCodes: [],
    permissionCodes: [],
  })

  const isStaff = role === 'OfficeStaff'
  const hasAssignment = assignment.templateCodes.length > 0 || assignment.permissionCodes.length > 0

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSubmit({
      fullName: fullName.trim(),
      email: email.trim(),
      role,
      templateCodes: isStaff ? assignment.templateCodes : [],
      permissionCodes: isStaff ? assignment.permissionCodes : [],
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card className="flex flex-col gap-4">
        <TextInput id="fullName" label={t('fullNameLabel')} value={fullName} onChange={(e) => setFullName(e.target.value)} />

        <TextInput id="email" type="email" label={t('emailLabel')} value={email} onChange={(e) => setEmail(e.target.value)} />

        {callerIsAdmin && (
          <Select id="role" label={t('accountTypeLabel')} value={role} onChange={(e) => setRole(e.target.value as OfficeUserRoleCode)}>
            <option value="OfficeStaff">{t('role.OfficeStaff')}</option>
            <option value="OfficeAdmin">{t('role.OfficeAdmin')}</option>
          </Select>
        )}

        {!isStaff && <p className="rounded-md bg-surface-muted p-3 text-sm text-text-muted">{t('adminHasAll')}</p>}

        {isStaff && catalogue && (
          <RolePermissionsPicker
            catalogue={catalogue}
            templateCodes={assignment.templateCodes}
            permissionCodes={assignment.permissionCodes}
            callerIsAdmin={callerIsAdmin}
            onChange={setAssignment}
          />
        )}

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="flex gap-2">
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting || !fullName.trim() || !email.trim() || (isStaff && !hasAssignment)}
            loading={isSubmitting}
            loadingText="جارِ الإرسال..."
          >
            {t('send')}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t('cancel')}
          </Button>
        </div>
      </Card>
    </form>
  )
}
