import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import {
  useMyOfficeUserProfile,
  useUpdateMyOfficeUserProfile,
  useUploadOfficeUserPhoto,
} from '../api/officeUserProfile.queries'
import { MyPhotoCard } from '../components/MyPhotoCard'
import type { OfficeUserProfile } from '../types/officeUserProfile.types'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import { TextInput } from '@/shared/ui/TextInput'
import { Button } from '@/shared/ui/Button'
import { LoadingState } from '@/shared/ui/LoadingState'
import { useToast } from '@/shared/ui/useToast'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

export default function MyOfficeProfilePage() {
  const { t } = useTranslation('officeUserProfile')
  const toast = useToast()
  const { data: profile, isLoading, error: loadError } = useMyOfficeUserProfile()
  const updateProfile = useUpdateMyOfficeUserProfile()
  const uploadPhoto = useUploadOfficeUserPhoto()

  if (loadError) return <QueryErrorState error={loadError} />

  if (isLoading || !profile) {
    return <LoadingState />
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8 sm:px-6">
      <BackToHomeLink />
      <PageHeader title={t('pageTitle')} />

      <MyPhotoCard
        hasPhoto={profile.hasPhoto}
        photoVersion={profile.photoVersion}
        isUploading={uploadPhoto.isPending}
        error={errorMessage(uploadPhoto.error)}
        onUpload={(file) => uploadPhoto.mutate(file)}
      />

      {/* Keyed by userId so local edit-state resets correctly if the signed-in account ever
       * changes without a full page reload — same guard as every "edit-local-state-seeded-from-a-
       * fetched-record" form in this app. */}
      <ProfileForm
        key={profile.userId}
        profile={profile}
        isSaving={updateProfile.isPending}
        saveError={errorMessage(updateProfile.error)}
        onSave={(fullName) =>
          updateProfile.mutate({ fullName }, { onSuccess: () => toast.success(t('saveSuccess')) })
        }
      />
    </div>
  )
}

function ProfileForm({
  profile,
  isSaving,
  saveError,
  onSave,
}: {
  profile: OfficeUserProfile
  isSaving: boolean
  saveError?: string
  onSave: (fullName: string) => void
}) {
  const { t } = useTranslation('officeUserProfile')
  // Seeded once from the already-loaded profile (this component only ever mounts once `profile`
  // exists, and remounts via the parent's `key={profile.userId}` if the account changes) — no
  // effect-based sync needed.
  const [fullName, setFullName] = useState(profile.fullName)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSave(fullName.trim())
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextInput
          id="fullName"
          label={t('fullNameLabel')}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />

        <TextInput
          id="email"
          type="email"
          label={t('emailLabel')}
          value={profile.email}
          disabled
          helperText={t('emailHint')}
        />

        <TextInput id="role" label={t('roleLabel')} value={t(`role.${profile.role}`)} disabled />

        {profile.officeName && (
          <TextInput id="officeName" label={t('officeLabel')} value={profile.officeName} disabled />
        )}

        {saveError && <p className="text-sm text-danger">{saveError}</p>}

        <Button type="submit" variant="primary" disabled={isSaving || !fullName.trim()} className="self-start">
          {t('saveAction')}
        </Button>
      </form>
    </Card>
  )
}
