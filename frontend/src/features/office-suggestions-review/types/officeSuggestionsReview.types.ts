/** Mirrors backend/src/Tawzeef.Application/Features/Suggestions/SuggestionDtos.cs. */

export type SuggestionStatusCode = 'New' | 'UnderReview' | 'Responded' | 'Closed'

export type Suggestion = {
  id: string
  /** BUSINESS_REQUIREMENTS §11.2 — sender type and identity (2026-12-03). */
  senderType: 'JobSeeker' | 'Employer'
  senderName: string | null
  content: string
  status: SuggestionStatusCode
  officeNotes: string | null
  creationDate: string
}

export type SuggestionQueueFilter = {
  /** 2026-12-15: the list's search box (backend OfficeListSearch). */
  search?: string
  status?: SuggestionStatusCode
  pageIndex: number
  pageSize: number
}
