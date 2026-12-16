import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { httpClient } from '@/shared/api/httpClient'
import { useToast } from '@/shared/ui/useToast'
import { useInviteOfficeUser } from '@/features/office-users/api/officeUser.queries'
import { OfficeForm } from '../components/OfficeForm'
import { OfficeRow } from '../components/OfficeRow'
import {
  useActivateOffice,
  useCreateOffice,
  useDeactivateOffice,
  useOffices,
  useUpdateOffice,
  useUploadOfficeLogo,
} from '../api/superAdmin.queries'
import type { CreateOfficePayload } from '../types/superAdmin.types'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Button } from '@/shared/ui/Button'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

export default function SuperAdminOfficesPage() {
  const { t } = useTranslation('superAdmin')
  const toast = useToast()
  const [showCreate, setShowCreate] = useState(false)
  const [exporting, setExporting] = useState(false)

  const { data: offices, isLoading } = useOffices()
  const createOffice = useCreateOffice()
  const updateOffice = useUpdateOffice()
  const activateOffice = useActivateOffice()
  const deactivateOffice = useDeactivateOffice()
  const inviteOfficeAdmin = useInviteOfficeUser()
  const uploadLogo = useUploadOfficeLogo()

  async function handleExport() {
    setExporting(true)
    try {
      const { blob, fileName } = await httpClient.getBlob('/api/offices/export')
      const url = URL.createObjectURL(blob)
      const link = window.document.createElement('a')
      link.href = url
      link.download = fileName
      link.click()
      URL.revokeObjectURL(url)
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <PageHeader
        title={t('officesPageTitle')}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" disabled={exporting} onClick={() => void handleExport()}>
              {t('exportAction')}
            </Button>
            {!showCreate && (
              <Button variant="primary" onClick={() => setShowCreate(true)}>
                {t('createOfficeAction')}
              </Button>
            )}
          </div>
        }
      />

      {showCreate && (
        <OfficeForm
          isSubmitting={createOffice.isPending}
          error={errorMessage(createOffice.error)}
          onSubmit={(payload) =>
            createOffice.mutate(payload as CreateOfficePayload, {
              onSuccess: () => {
                setShowCreate(false)
                toast.success(t('createSuccess'))
              },
            })
          }
          onCancel={() => setShowCreate(false)}
        />
      )}

      {isLoading && <LoadingState />}

      {!isLoading && offices && offices.length === 0 && <EmptyState message={t('emptyList')} />}

      {!isLoading && offices && offices.length > 0 && (
        <div className="flex flex-col gap-3">
          {offices.map((office) => (
            <OfficeRow
              key={office.id}
              office={office}
              // All three mutations are shared across every office row (confirmed 2026-12-02,
              // same bug class as MyApplicationsPage's withdraw button) — scope each to this
              // row's own office the same way `saveError`/`inviteError`/`isUploadingLogo` below
              // already do, or acting on one office would show every other row as busy too.
              isSaving={updateOffice.isPending && updateOffice.variables?.id === office.id}
              saveError={
                updateOffice.variables?.id === office.id
                  ? errorMessage(updateOffice.error)
                  : undefined
              }
              isTogglingStatus={
                (activateOffice.isPending && activateOffice.variables === office.id) ||
                (deactivateOffice.isPending && deactivateOffice.variables === office.id)
              }
              isInviting={inviteOfficeAdmin.isPending && inviteOfficeAdmin.variables?.officeId === office.id}
              inviteError={
                inviteOfficeAdmin.variables?.officeId === office.id
                  ? errorMessage(inviteOfficeAdmin.error)
                  : undefined
              }
              onSave={(payload) =>
                updateOffice.mutate(
                  { id: office.id, payload },
                  { onSuccess: () => toast.success(t('updateSuccess')) },
                )
              }
              // Failures used to vanish silently (2026-12-03) — surface them as a toast.
              onToggleStatus={() =>
                office.status === 'Active'
                  ? deactivateOffice.mutate(office.id, { onError: (e) => toast.error(errorMessage(e) ?? '') })
                  : activateOffice.mutate(office.id, { onError: (e) => toast.error(errorMessage(e) ?? '') })
              }
              onInviteAdmin={(payload) =>
                inviteOfficeAdmin.mutate(payload, {
                  onSuccess: () => toast.success(t('inviteOfficeAdminSuccess')),
                })
              }
              isUploadingLogo={uploadLogo.isPending && uploadLogo.variables?.id === office.id}
              onUploadLogo={(file) =>
                uploadLogo.mutate({ id: office.id, file }, { onError: (e) => toast.error(errorMessage(e) ?? '') })
              }
            />
          ))}
        </div>
      )}
    </div>
  )
}
