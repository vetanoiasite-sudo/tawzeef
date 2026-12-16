/** What the backend read from a CV (CvReadingController, 2026-12-16): the whole text plus only
 * the fields it recognised with certainty. The national ID is never read from a CV. */
export type CvRead = {
  text: string
  mobileNumber: string | null
  email: string | null
  /** "yyyy-MM-dd" */
  dateOfBirth: string | null
  address: string | null
  skills: string | null
}
