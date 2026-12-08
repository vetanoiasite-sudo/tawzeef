/** Mirrors Tawzeef-Api/src/Tawzeef.Application/Features/DataEntry/DataEntryDtos.cs (2026-12-08). */

export type ApplyBlockedReason = 'AlreadyApplied' | 'NotApproved' | 'Employed'

export type DataEntryWorker = {
  profileId: string
  userId: string
  fullName: string
  nationalId: string
  mobileNumber: string
  /** JobSeekerReviewStatus at this office. */
  reviewStatus: string
  isEmployed: boolean
  enteredByName: string | null
  createdAt: string
  lastActivityByName: string | null
  lastActivityAt: string | null
  /** Only when the list was asked for a specific ad. */
  applyBlockedReason: ApplyBlockedReason | null
}

export type DataEntryActivity = {
  action: string
  byName: string | null
  at: string
}

export type DataEntryWorkerDetail = DataEntryWorker & {
  activities: DataEntryActivity[]
}

export type CreateWorkerPayload = {
  fullName: string
  nationalId: string
  mobileNumber: string
}

export type CreatedWorker = {
  profileId: string
  userId: string
  initialPassword: string
}

export type WorkersFilter = {
  search?: string
  jobAdvertisementId?: string
  pageIndex: number
  pageSize: number
}

export type ApplyStatus = 'Applied' | 'AlreadyApplied' | 'NotApproved' | 'Employed' | 'NotFound' | 'Failed'

export type ApplyForWorkerResult = {
  workerId: string
  fullName: string
  status: ApplyStatus
  message: string | null
}
