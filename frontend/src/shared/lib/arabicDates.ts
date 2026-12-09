/**
 * Dates the way people read them (2026-12-08: the office saw raw "2022-01-08" and mirrored
 * ranges). Arabic month names with Latin digits, so years match what was typed in the forms.
 */

const LOCALE = 'ar-EG-u-nu-latn'

/**
 * 2026-12-09: tables showed `toLocaleString('ar-EG')` — "٨‏/١٢‏/٢٠٢٦، ٣:٤٥:١٢ م" (Arabic-Indic
 * digits, slashes, seconds) — which nobody could read. Every moment the API sends (UTC, with "Z")
 * is shown in Egypt time, the same "8 ديسمبر 2026، 3:45 م" shape the emails and notifications
 * use (ArabicDateFormatter.cs).
 */
const CAIRO = 'Africa/Cairo'

function parseInstant(iso: string | null | undefined): Date | null {
  if (!iso) return null
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? null : d
}

/** A moment from the API → "8 ديسمبر 2026". Null/empty/invalid → '—'. */
export function formatDate(iso: string | null | undefined): string {
  const d = parseInstant(iso)
  return d ? d.toLocaleDateString(LOCALE, { timeZone: CAIRO, day: 'numeric', month: 'long', year: 'numeric' }) : '—'
}

/** A moment from the API → "3:45 م". */
export function formatTime(iso: string | null | undefined): string {
  const d = parseInstant(iso)
  return d ? d.toLocaleTimeString(LOCALE, { timeZone: CAIRO, hour: 'numeric', minute: '2-digit' }) : '—'
}

/** A moment from the API → "8 ديسمبر 2026، 3:45 م". */
export function formatDateTime(iso: string | null | undefined): string {
  const d = parseInstant(iso)
  return d ? `${formatDate(iso)}، ${formatTime(iso)}` : '—'
}

/** "yyyy-mm-dd" (or "yyyy-mm") → a local Date, without the UTC shift `new Date(iso)` causes. */
function parseIsoDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(iso)
  if (!m) return null
  return new Date(Number(m[1]), Number(m[2]) - 1, m[3] ? Number(m[3]) : 1)
}

/** "15 مارس 1996" */
export function formatLongDate(iso: string | null | undefined): string | null {
  const d = iso ? parseIsoDate(iso) : null
  return d ? d.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' }) : null
}

/** "يناير 2022" */
export function formatMonthYear(iso: string | null | undefined): string | null {
  const d = iso ? parseIsoDate(iso) : null
  return d ? d.toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' }) : null
}

/** "مارس 2021" from a separate month number (1-12) and year, or just "2021". */
export function formatMonthNumberYear(month: number | null | undefined, year: number | null | undefined): string | null {
  if (!year) return null
  if (!month) return String(year)
  return new Date(year, month - 1, 1).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })
}

/** Whole years from a birth date to today. */
export function ageFromIso(iso: string | null | undefined): number | null {
  const d = iso ? parseIsoDate(iso) : null
  if (!d) return null
  const now = new Date()
  let age = now.getFullYear() - d.getFullYear()
  if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) age--
  return age >= 0 ? age : null
}

/** Spoken-Arabic year count: "سنة", "سنتين", "4 سنين", "12 سنة". */
export function yearsWord(n: number): string {
  if (n === 1) return 'سنة'
  if (n === 2) return 'سنتين'
  return n <= 10 ? `${n} سنين` : `${n} سنة`
}

function monthsWord(n: number): string {
  if (n === 1) return 'شهر'
  if (n === 2) return 'شهرين'
  return n <= 10 ? `${n} شهور` : `${n} شهر`
}

/** Spoken-Arabic length of a period: "4 سنين و11 شهر", "شهرين", "أقل من شهر". End = today when null. */
export function formatDuration(startIso: string | null | undefined, endIso?: string | null): string | null {
  const start = startIso ? parseIsoDate(startIso) : null
  if (!start) return null
  const end = (endIso ? parseIsoDate(endIso) : null) ?? new Date()
  const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth())
  if (months <= 0) return 'أقل من شهر'
  const y = Math.floor(months / 12)
  const m = months % 12
  if (y === 0) return monthsWord(m)
  if (m === 0) return yearsWord(y)
  return `${yearsWord(y)} و${monthsWord(m)}`
}
