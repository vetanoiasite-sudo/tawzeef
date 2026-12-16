import type { CvRead } from '../types/cvReading.types'

type CvField = 'mobileNumber' | 'email' | 'dateOfBirth' | 'address' | 'skills'

/** Fills each of `fields` from the CV only where the form's field is still empty — never
 * overwrites what the person already typed. Returns which were filled and which the CV lacked. */
export function fillFromCv<F extends CvField>(
  cv: CvRead,
  fields: readonly F[],
  getValue: (field: F) => unknown,
  setValue: (field: F, value: string) => void,
): { filled: F[]; missing: F[] } {
  const filled: F[] = []
  const missing: F[] = []
  for (const field of fields) {
    const value = cv[field]
    if (!value) {
      missing.push(field)
      continue
    }
    const current = getValue(field)
    if (typeof current === 'string' && current.trim() !== '') continue
    setValue(field, value)
    filled.push(field)
  }
  return { filled, missing }
}
