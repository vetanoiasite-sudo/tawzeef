import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useJobCategories } from '@/features/job-categories'
import { Select } from '@/shared/ui/Select'
import { TextInput } from '@/shared/ui/TextInput'
import { Button } from '@/shared/ui/Button'

const NEW_CATEGORY_VALUE = '__new__'

/** Office-only — the final category is always the office's own call, confirmed 2026-11-30 (never
 * auto-applied even when the employer's pick matched an existing one exactly). Picking "+ تخصص
 * جديد" from the dropdown reveals a text input to name the new category inline —
 * IJobAdvertisementReviewService.AssignCategoryAsync's doc comment. When the employer's own search
 * matched an existing category (suggestedCategoryId set), this pre-fills the picker with it so
 * confirming is one click instead of searching from scratch. */
export function CategoryAssignmentForm({
  employerSuggestion,
  suggestedCategoryId,
  suggestedCategoryName,
  currentCategoryId,
  currentCategoryName,
  isSubmitting,
  error,
  onAssign,
}: {
  employerSuggestion: string | null
  suggestedCategoryId: string | null
  suggestedCategoryName: string | null
  currentCategoryId: string | null
  currentCategoryName: string | null
  isSubmitting: boolean
  error?: string
  onAssign: (vars: { existingCategoryId?: string; newCategoryName?: string }) => void
}) {
  const { t } = useTranslation('officeJobAdsReview')
  const { data: categories, isLoading } = useJobCategories()
  const [selected, setSelected] = useState(currentCategoryId ?? suggestedCategoryId ?? '')
  const [newName, setNewName] = useState('')

  function handleSave() {
    if (selected === NEW_CATEGORY_VALUE) {
      if (!newName.trim()) return
      onAssign({ newCategoryName: newName.trim() })
    } else if (selected) {
      onAssign({ existingCategoryId: selected })
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-md border border-surface-muted p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold text-text">{t('categorySectionTitle')}</h2>
        {!currentCategoryId &&
          (suggestedCategoryId ? (
            <span className="inline-flex items-center rounded-full bg-success/10 px-2.5 py-1 text-xs font-medium text-success">
              {t('existingCategoryMatchBadge')}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-warning/10 px-2.5 py-1 text-xs font-medium text-warning">
              {t('newCategorySuggestedBadge')}
            </span>
          ))}
      </div>

      {suggestedCategoryId && (
        <p className="text-sm text-text-muted">
          {t('employerPickedCategoryLabel')}: <span className="text-text">{suggestedCategoryName}</span>
        </p>
      )}
      {!suggestedCategoryId && employerSuggestion && (
        <p className="text-sm text-text-muted">
          {t('employerSuggestedCategoryLabel')}: <span className="text-text">{employerSuggestion}</span>
        </p>
      )}

      <p className="text-sm text-text-muted">
        {t('assignedCategoryLabel')}:{' '}
        <span className="text-text">{currentCategoryName ?? t('noCategoryAssigned')}</span>
      </p>

      <Select
        label={t('existingCategoryLabel')}
        value={selected}
        onChange={(e) => setSelected(e.target.value)}
        disabled={isLoading}
      >
        <option value="">—</option>
        {categories?.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
        <option value={NEW_CATEGORY_VALUE}>{t('newCategoryOption')}</option>
      </Select>

      {selected === NEW_CATEGORY_VALUE && (
        <TextInput
          label={t('newCategoryLabel')}
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
      )}

      {error && <p className="text-sm text-danger">{error}</p>}

      <Button
        variant="primary"
        size="sm"
        className="self-start"
        disabled={isSubmitting || !selected || (selected === NEW_CATEGORY_VALUE && !newName.trim())}
        loading={isSubmitting}
        loadingText="جارِ الحفظ..."
        onClick={handleSave}
      >
        {t('assignCategoryAction')}
      </Button>
    </div>
  )
}
