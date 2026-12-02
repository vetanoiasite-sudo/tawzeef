import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useJobCategories, type AssignJobCategoryPayload } from '@/features/job-categories'
import { useJobTitleOptions } from '@/features/job-titles'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'

/** Office-only — the final category is always the office's own call (confirmed 2026-11-30),
 * pre-filled with whatever the employer picked from the same fixed list. */
export function CategoryAssignmentForm({
  currentCategoryId,
  currentCategoryName,
  currentJobTitle,
  isSubmitting,
  error,
  onAssign,
}: {
  currentCategoryId: string | null
  currentCategoryName: string | null
  currentJobTitle: string | null
  isSubmitting: boolean
  error?: string
  onAssign: (payload: AssignJobCategoryPayload) => void
}) {
  const { t } = useTranslation(['officeJobAdsReview', 'jobRequirements'])
  const { data: categories, isLoading } = useJobCategories()
  const [categoryId, setCategoryId] = useState(currentCategoryId ?? '')
  const [jobTitle, setJobTitle] = useState(currentJobTitle ?? '')
  const { data: jobTitleOptions } = useJobTitleOptions(categoryId || undefined)
  const titleMissingFromOptions =
    !!jobTitle && !!jobTitleOptions && !jobTitleOptions.some((o) => o.name === jobTitle)

  return (
    <div className="flex flex-col gap-3 rounded-md border border-surface-muted p-4">
      <h2 className="font-semibold text-text">{t('officeJobAdsReview:categorySectionTitle')}</h2>

      <p className="text-sm text-text-muted">
        {t('officeJobAdsReview:assignedCategoryLabel')}:{' '}
        <span className="text-text">{currentCategoryName ?? t('officeJobAdsReview:noCategoryAssigned')}</span>
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {/* Remount once options arrive so a preselected value renders selected. */}
        <Select
          key={categories ? 'categories-loaded' : 'categories-loading'}
          id="assignCategoryId"
          label={t('jobRequirements:categoryLabel')}
          value={categoryId}
          disabled={isLoading}
          onChange={(e) => {
            setCategoryId(e.target.value)
            setJobTitle('')
          }}
        >
          <option value="" disabled>
            {t('jobRequirements:categoryPlaceholder')}
          </option>
          {categories?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>

        <Select
          key={jobTitleOptions ? `titles-${categoryId}` : 'titles-loading'}
          id="assignJobTitle"
          label={t('jobRequirements:jobTitleLabel')}
          value={jobTitle}
          disabled={!categoryId}
          onChange={(e) => setJobTitle(e.target.value)}
        >
          <option value="">{t('jobRequirements:anyJobTitle')}</option>
          {titleMissingFromOptions && <option value={jobTitle}>{jobTitle}</option>}
          {(jobTitleOptions ?? []).map((o) => (
            <option key={o.id} value={o.name}>
              {o.name}
            </option>
          ))}
        </Select>
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      <Button
        variant="primary"
        size="sm"
        className="self-start"
        disabled={isSubmitting || !categoryId}
        loading={isSubmitting}
        loadingText="جارِ الحفظ..."
        onClick={() => onAssign({ categoryId, requiredJobTitle: jobTitle || null })}
      >
        {t('officeJobAdsReview:assignCategoryAction')}
      </Button>
    </div>
  )
}
