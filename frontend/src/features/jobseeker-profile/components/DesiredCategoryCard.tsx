import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useJobCategories } from '@/features/job-categories'
import { useSuggestJobCategory, useUpdateDesiredCategory } from '../api/jobSeekerProfile.queries'
import type { JobSeekerProfile } from '../types/jobSeekerProfile.types'
import { Card } from '@/shared/ui/Card'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import { TextInput } from '@/shared/ui/TextInput'
import { useToast } from '@/shared/ui/useToast'

/** Kept out of ProfileCompletionForm on purpose — a notification preference, not reviewable
 * profile content, saved through its own endpoint that never reverts an Approved office
 * application (see UpdateDesiredCategoryDto's doc comment). */
export function DesiredCategoryCard({ profile }: { profile: JobSeekerProfile }) {
  const { t } = useTranslation('jobSeekerProfile')
  const { data: categories } = useJobCategories()
  const updateDesiredCategory = useUpdateDesiredCategory()
  const suggestCategory = useSuggestJobCategory()
  const toast = useToast()
  const [value, setValue] = useState(profile.desiredCategoryId ?? '')
  const [suggestOpen, setSuggestOpen] = useState(false)
  const [suggestName, setSuggestName] = useState('')

  const isDirty = value !== (profile.desiredCategoryId ?? '')

  function handleSuggestSubmit() {
    const name = suggestName.trim()
    if (!name) return
    suggestCategory.mutate(name, {
      onSuccess: () => {
        toast.success(t('suggestCategorySuccess'))
        setSuggestName('')
        setSuggestOpen(false)
      },
    })
  }

  return (
    <Card className="flex flex-col gap-3">
      <div>
        <p className="font-bold text-content-primary">{t('desiredCategoryTitle')}</p>
        <p className="mt-0.5 text-xs text-content-tertiary">{t('desiredCategoryHint')}</p>
      </div>

      <div className="flex flex-wrap items-end gap-2">
        <div className="min-w-48 flex-1">
          <Select id="desiredCategory" value={value} onChange={(e) => setValue(e.target.value)}>
            <option value="">{t('desiredCategoryPlaceholder')}</option>
            {(categories ?? []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <Button
          size="sm"
          disabled={!isDirty || updateDesiredCategory.isPending}
          loading={updateDesiredCategory.isPending}
          loadingText="جارِ الحفظ..."
          onClick={() => updateDesiredCategory.mutate({ desiredCategoryId: value || undefined })}
        >
          {t('save')}
        </Button>
      </div>

      {!suggestOpen ? (
        <button
          type="button"
          onClick={() => setSuggestOpen(true)}
          className="self-start text-xs font-bold text-brand hover:underline"
        >
          {t('suggestCategoryLink')}
        </button>
      ) : (
        <div className="flex flex-wrap items-end gap-2">
          <div className="min-w-48 flex-1">
            <TextInput
              id="suggestCategoryName"
              label={t('suggestCategoryInputLabel')}
              value={suggestName}
              onChange={(e) => setSuggestName(e.target.value)}
            />
          </div>
          <Button
            size="sm"
            disabled={!suggestName.trim() || suggestCategory.isPending}
            loading={suggestCategory.isPending}
            loadingText="جارِ الإرسال..."
            onClick={handleSuggestSubmit}
          >
            {t('suggestCategorySubmit')}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setSuggestOpen(false)}>
            {t('cancel')}
          </Button>
        </div>
      )}
    </Card>
  )
}
