import { useEffect, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { officeUserProfileApi } from '../api/officeUserProfile.api'
import {
  useMyOfficeUserProfile,
  useUpdateMyOfficeUserProfile,
  useUploadOfficeUserPhoto,
} from '../api/officeUserProfile.queries'
import type { OfficeUserProfile } from '../types/officeUserProfile.types'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { TextInput } from '@/shared/ui/TextInput'
import { Button } from '@/shared/ui/Button'
import { LoadingState } from '@/shared/ui/LoadingState'
import { useToast } from '@/shared/ui/useToast'
import { QueryErrorState } from '@/shared/ui/QueryErrorState'
import { ProfileCard, ProfileHero, ProfileInfoItem, ProfilePage } from '@/shared/ui/ProfileLayout'

function errorMessage(error: unknown): string | undefined {
  return error instanceof ApiError ? error.messages[0] : undefined
}

/** Private, self-only photo — never a public URL (unlike the office's own logo), fetched as an
 * authenticated blob and re-fetched when photoVersion changes. */
function useMyPhotoUrl(hasPhoto: boolean, photoVersion: string | null | undefined): string | null {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!hasPhoto) return
    let objectUrl: string | null = null
    let cancelled = false
    void officeUserProfileApi.getPhoto().then(({ blob }) => {
      if (cancelled) return
      objectUrl = URL.createObjectURL(blob)
      setPhotoUrl(objectUrl)
    })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [hasPhoto, photoVersion])
  // Never show a stale blob URL once the server says there's no photo anymore.
  return hasPhoto ? photoUrl : null
}

export default function MyOfficeProfilePage() {
  const { t } = useTranslation('officeUserProfile')
  const toast = useToast()
  const { data: profile, isLoading, error: loadError } = useMyOfficeUserProfile()
  const updateProfile = useUpdateMyOfficeUserProfile()
  const uploadPhoto = useUploadOfficeUserPhoto()
  const photoUrl = useMyPhotoUrl(profile?.hasPhoto ?? false, profile?.photoVersion)

  if (loadError) return <QueryErrorState error={loadError} />

  if (isLoading || !profile) {
    return <LoadingState />
  }

  return (
    <ProfilePage
      top={<BackToHomeLink />}
      hero={
        <ProfileHero
          avatarUrl={photoUrl}
          name={profile.fullName}
          title={t(`role.${profile.role}`)}
          subtitle={profile.officeName}
          facts={[{ icon: 'mail', text: profile.email }]}
          onPhotoSelected={(file) => uploadPhoto.mutate(file)}
          isUploadingPhoto={uploadPhoto.isPending}
          photoLabel={profile.hasPhoto ? t('replacePhoto') : t('uploadPhoto')}
          photoHint={profile.hasPhoto ? t('photoHint') : `${t('noPhotoUploaded')} ${t('photoCameraHint')} ${t('photoHint')}`}
          photoError={errorMessage(uploadPhoto.error)}
        />
      }
    >
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <ProfileCard icon="id" title={t('accountSection')}>
          <div className="flex flex-col gap-4">
            <ProfileInfoItem icon="mail" label={t('emailLabel')} value={profile.email} ltr />
            <ProfileInfoItem icon="shield" label={t('roleLabel')} value={t(`role.${profile.role}`)} />
            {profile.officeName && <ProfileInfoItem icon="building" label={t('officeLabel')} value={profile.officeName} />}
            <p className="rounded-200 bg-surface-muted p-3 text-xs text-content-tertiary">{t('emailHint')}</p>
          </div>
        </ProfileCard>

        {/* Keyed by userId so local edit-state resets correctly if the signed-in account ever
         * changes without a full page reload. */}
        <ProfileCard icon="person" title={t('editSection')}>
          <NameForm
            key={profile.userId}
            profile={profile}
            isSaving={updateProfile.isPending}
            saveError={errorMessage(updateProfile.error)}
            onSave={(fullName) => updateProfile.mutate({ fullName }, { onSuccess: () => toast.success(t('saveSuccess')) })}
          />
        </ProfileCard>
      </div>
    </ProfilePage>
  )
}

function NameForm({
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
  // Seeded once from the already-loaded profile; the parent remounts this via `key` if the
  // account changes — no effect-based sync needed.
  const [fullName, setFullName] = useState(profile.fullName)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onSave(fullName.trim())
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextInput id="fullName" label={t('fullNameLabel')} value={fullName} onChange={(e) => setFullName(e.target.value)} />
      {saveError && <p className="text-sm text-danger">{saveError}</p>}
      <Button
        type="submit"
        variant="primary"
        disabled={isSaving || !fullName.trim() || fullName.trim() === profile.fullName}
        loading={isSaving}
        className="self-start"
      >
        {t('saveAction')}
      </Button>
    </form>
  )
}
