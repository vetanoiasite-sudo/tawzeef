import { z } from 'zod'

/**
 * Confirmed 2026-12-15 (UX review, product owner): a person's own mobile is an Egyptian mobile
 * only — 01 then 0/1/2/5 then 8 digits. Typed as "010…", "+2010…", "2010…" or "002010…", with
 * spaces/dashes or Arabic digits, it's all the same number; the backend (EgyptianMobile.cs)
 * stores it as "01XXXXXXXXX", so "+2010…" and "010…" can no longer be two accounts.
 * Company landlines are not this rule.
 */
export function normalizeEgyptianMobile(raw: string | null | undefined): string | null {
  if (!raw) return null
  let digits = ''
  for (const ch of raw.trim()) {
    const code = ch.charCodeAt(0)
    if (ch >= '0' && ch <= '9') digits += ch
    else if (code >= 0x0660 && code <= 0x0669)
      digits += String(code - 0x0660) // ٠-٩
    else if (code >= 0x06f0 && code <= 0x06f9)
      digits += String(code - 0x06f0) // ۰-۹
    else if (ch === ' ' || ch === '-' || ch === '(' || ch === ')' || ch === ' ') continue
    else if (ch === '+' && digits === '') continue
    else return null
  }
  if (digits.startsWith('0020')) digits = '0' + digits.slice(4)
  else if (digits.startsWith('20') && digits.length === 12) digits = '0' + digits.slice(2)
  return /^01[0125]\d{8}$/.test(digits) ? digits : null
}

export const isEgyptianMobile = (value: string) => normalizeEgyptianMobile(value) !== null

/** Required Egyptian mobile (message key validation:egyptianMobile). */
export const egyptianMobileSchema = z
  .string()
  .trim()
  .min(1, 'validation:required')
  .refine(isEgyptianMobile, 'validation:egyptianMobile')

/** Same rule, but an empty value is allowed. */
export const optionalEgyptianMobileSchema = z
  .string()
  .trim()
  .refine((v) => v === '' || isEgyptianMobile(v), 'validation:egyptianMobile')
