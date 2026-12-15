import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { useToast } from '@/shared/ui/useToast'
import { OfficeLogoUploadCard } from '../components/OfficeLogoUploadCard'
import { OfficeProfileCompletionForm } from '../components/OfficeProfileCompletionForm'
import { OfficeProfileSummaryCard } from '../components/OfficeProfileSummaryCard'
import { useMyOffice, useUpdateMyOffice, useUploadMyOfficeLogo } from '../api/officeProfile.queries'
import type { OfficeProfileFormValues } from '../schemas/officeProfile.schema'
import { useAccess } from '@/shared/auth/useAccess'
import { PlatformSettingsSection } from '@/features/platform-settings'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { LoadingState } from '@/shared/ui/LoadingState'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

export default function OfficeProfilePage() {
  const { t } = useTranslation('officeProfile')
  const toast = useToast()
  const { hasPermission, isSuperAdmin } = useAccess()
  const { data: office, isLoading, error: loadError } = useMyOffice()
  const updateOffice = useUpdateMyOffice()
  const uploadLogo = useUploadMyOfficeLogo()
  // View-first, edit-on-demand — same pattern as every other profile in this app
  // (2026-11-25 product decision).
  const [isEditing, setIsEditing] = useState(false)

  if (loadError) return <QueryErrorState error={loadError} />

  if (isLoading || !office) {
    return <LoadingState />
  }

  function handleSave(values: OfficeProfileFormValues) {
    updateOffice.mutate(
      {
        name: values.name,
        arName: values.arName || undefined,
        address: values.address || undefined,
        // PUT is a full replace — omitting governorate wiped it on every save (confirmed bug
        // 2026-12-03: all 5 offices had lost theirs), which then also locked the city picker.
        governorate: values.governorate || undefined,
        city: values.city || undefined,
        phone: values.phone || undefined,
        email: values.email || undefined,
        paymentContactPhone: values.paymentContactPhone || undefined,
      },
      {
        onSuccess: () => {
          setIsEditing(false)
          toast.success(t('saveSuccess'))
        },
      },
    )
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <BackToHomeLink />
      <PageHeader title={t('pageTitle')} />

      {/* 2026-12-15 E2E: "تعديل" only for whoever has offices.edit (أبونا and other view-only
          staff used to get an edit form the API then refused). */}
      {!isEditing && (
        <OfficeProfileSummaryCard
          office={office}
          onEdit={hasPermission('offices.edit') ? () => setIsEditing(true) : undefined}
        />
      )}

      {isEditing && (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-text">{t('profileSection')}</h2>
            <Button variant="tertiary" size="sm" onClick={() => setIsEditing(false)}>
              {t('backToProfile')}
            </Button>
          </div>

          <OfficeLogoUploadCard
            logoUrl={office.logoUrl}
            isUploading={uploadLogo.isPending}
            error={errorMessage(uploadLogo.error)}
            onUpload={(file) => uploadLogo.mutate(file)}
          />

          <Card>
            <OfficeProfileCompletionForm
              office={office}
              isSubmitting={updateOffice.isPending}
              submitError={errorMessage(updateOffice.error)}
              onSubmit={handleSave}
            />
          </Card>
        </section>
      )}

      {/* Confirmed 2026-11-29: an office member thinks of this as "my settings" even though the
       *  data itself is platform-wide (every office shares it) — kept as its own clearly-labeled
       *  section rather than blended into the office's own profile form above, so the scope stays
       *  honest. Only rendered for someone who actually holds platformsettings.view (every role
       *  that can reach this page today does, but this stays correct if that ever changes). */}
      {/* SuperAdmin-only since 2026-12-03 (product owner) — office members no longer see or edit
          platform-wide settings here; SuperAdmin has its own /super-admin/settings page. */}
      {isSuperAdmin && hasPermission('platformsettings.view') && (
        <section className="flex flex-col gap-4 border-t border-border-primary pt-6">
          <PlatformSettingsSection
            title={t('platformSettingsSectionTitle')}
            subtitle={t('platformSettingsSectionSubtitle')}
          />
        </section>
      )}
    </div>
  )
}
