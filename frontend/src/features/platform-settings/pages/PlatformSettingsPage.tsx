import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/shared/api/types'
import { useToast } from '@/shared/ui/useToast'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { LoadingState } from '@/shared/ui/LoadingState'
import { usePlatformSettings, useSupportedCurrencies, useUpdatePlatformSetting } from '../api/platformSettings.queries'
import type { PlatformSetting } from '../types/platformSettings.types'
import { formatDateTime } from '@/shared/lib/arabicDates'

// These two settings hold plain numbers (days / an amount).
// Backend/src/Tawzeef.Domain/Common/PlatformSettingKeys.cs is the source of truth for the keys.
const NUMERIC_SETTING_KEYS = new Set(['advertisement.duration_days', 'advertisement.default_fee_amount'])

// The currency setting must be one of a known set, not whatever an admin types by hand — the
// known set itself is the platform.supported_currencies setting (useSupportedCurrencies), not a
// value baked into this file.
const CURRENCY_SETTING_KEY = 'advertisement.default_fee_currency'

function SettingRow({ setting }: { setting: PlatformSetting }) {
  const { t } = useTranslation('platformSettings')
  const toast = useToast()
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(setting.value)
  const update = useUpdatePlatformSetting()
  const { data: currencies } = useSupportedCurrencies()

  const label = t(`settingLabel.${setting.key}`, { defaultValue: setting.key })
  const help = t(`settingHelp.${setting.key}`, { defaultValue: setting.description ?? '' })

  function handleSave() {
    update.mutate(
      { key: setting.key, value },
      {
        onSuccess: () => {
          setEditing(false)
          toast.success(t('saveSuccess'))
        },
      },
    )
  }

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-bold text-content-primary">{label}</p>
          <p className="text-sm text-content-tertiary">{help}</p>
        </div>
        {!editing && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setValue(setting.value)
              setEditing(true)
            }}
          >
            {t('editAction')}
          </Button>
        )}
      </div>

      {editing ? (
        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1">
            {setting.key === CURRENCY_SETTING_KEY ? (
              <Select value={value} onChange={(e) => setValue(e.target.value)}>
                {(currencies ?? []).map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </Select>
            ) : (
              <TextInput
                type={NUMERIC_SETTING_KEYS.has(setting.key) ? 'number' : 'text'}
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            )}
          </div>
          <Button
            size="sm"
            disabled={update.isPending}
            loading={update.isPending}
            loadingText="جارِ الحفظ..."
            onClick={handleSave}
          >
            {t('saveAction')}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={update.isPending}
            onClick={() => setEditing(false)}
          >
            {t('cancelAction')}
          </Button>
        </div>
      ) : (
        <p className="text-lg font-extrabold text-brand tabular-nums">{setting.value}</p>
      )}

      {update.isError && update.variables?.key === setting.key && (
        <p className="text-sm text-danger">
          {update.error instanceof ApiError ? update.error.messages[0] : t('updateError')}
        </p>
      )}
      <p className="text-xs text-content-tertiary">
        {t('savedAt', { date: formatDateTime(setting.updatedAt) })}
      </p>
    </Card>
  )
}

/** The settings list itself, with no page chrome (no PageHeader/max-width wrapper) — reused as-is
 * both here (PlatformSettingsPage, SuperAdmin's own dedicated entry point) and embedded as a
 * section inside OfficeProfilePage (confirmed 2026-11-29: an OfficeAdmin thinks of this as part of
 * "my office's settings" even though the data itself is platform-wide, not per-office — the
 * `title`/`subtitle` props let each caller word the section appropriately for its own context). */
export function PlatformSettingsSection({ title, subtitle }: { title?: string; subtitle?: string }) {
  const { t } = useTranslation('platformSettings')
  const { data: settings, isLoading } = usePlatformSettings()

  if (isLoading) return <LoadingState />

  return (
    <div className="flex flex-col gap-4">
      {(title || subtitle) && (
        <div>
          {title && <h2 className="text-lg font-bold text-content-primary">{title}</h2>}
          {subtitle && <p className="text-sm text-content-tertiary">{subtitle}</p>}
        </div>
      )}
      {settings?.map((setting) => (
        <SettingRow key={setting.key} setting={setting} />
      ))}
      {settings?.length === 0 && (
        <Card>
          <p className="text-sm text-content-tertiary">{t('emptyState')}</p>
        </Card>
      )}
    </div>
  )
}

export default function PlatformSettingsPage() {
  const { t } = useTranslation('platformSettings')

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
      <BackToHomeLink />
      <PageHeader title={t('pageTitle')} />
      <p className="text-sm text-content-tertiary">{t('pageSubtitle')}</p>
      <PlatformSettingsSection />
    </div>
  )
}
