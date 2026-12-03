import { useEffect } from 'react'
import type { FieldPath, FieldValues, UseFormGetValues, UseFormSetValue } from 'react-hook-form'

/**
 * Confirmed 2026-12-03 (same bug class fixed for jobTitle on 2026-12-02, now everywhere): a
 * native `<select>` registered with react-hook-form gets its saved value written to the DOM once,
 * at mount. When its `<option>`s load asynchronously (governorates, cities, job categories, job
 * titles…), the browser can't select a value that has no matching option yet, so it falls back to
 * the placeholder ("—") — while RHF's own state still holds the saved value and silently submits
 * it. Every time the options list changes, this re-applies RHF's current value so the DOM shows
 * what will actually be saved.
 *
 * Harmless when the value is already shown or empty: it only re-writes the value RHF already has.
 */
export function useReapplySelectValue<T extends FieldValues>(
  name: FieldPath<T>,
  options: readonly unknown[] | undefined,
  getValues: UseFormGetValues<T>,
  setValue: UseFormSetValue<T>,
) {
  useEffect(() => {
    if (!options || options.length === 0) return
    setValue(name, getValues(name))
  }, [name, options, getValues, setValue])
}
