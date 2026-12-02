/**
 * Descending list of years for a <select> (confirmed 2026-12-02: a plain number input renders as
 * a spinner/counter, which the user explicitly rejected for year fields like graduation year or
 * a course's achieved year — those should be picked from a list instead).
 */
export function getYearOptions(yearsBack = 80): number[] {
  const currentYear = new Date().getFullYear()
  return Array.from({ length: yearsBack }, (_, i) => currentYear - i)
}
