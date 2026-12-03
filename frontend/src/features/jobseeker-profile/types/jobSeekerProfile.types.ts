/** Mirrors backend/src/Tawzeef.Application/Features/JobSeekers/JobSeekerProfileDtos.cs. */

import type { GenderCode } from '@/shared/lib/jobRequirements'

export type { GenderCode } from '@/shared/lib/jobRequirements'

export type JobSeekerDocumentTypeCode = 'RecommendationLetter' | 'NationalId' | 'Cv' | 'NationalIdBack'

export type DocumentReviewStatusCode = 'Pending' | 'Approved' | 'Rejected'

export type JobSeekerReviewStatusCode =
  'Draft' | 'Submitted' | 'UnderReview' | 'Approved' | 'Rejected' | 'Suspended'

export type JobSeekerDocument = {
  id: string
  documentType: JobSeekerDocumentTypeCode
  originalFileName: string
  reviewStatus: DocumentReviewStatusCode
  rejectionReason: string | null
  uploadedAt: string
  /** Only ever set on the response right after uploading a Cv document, when the local
   * text-heuristic parser found something — a suggestion to review/edit, never auto-saved. */
  suggestedJobTitle?: string | null
  suggestedYearsOfExperience?: number | null
}

/** One office's own status for this job seeker — a job seeker may now submit to several
 * (confirmed 2026-11-24). "NotSubmitted" is a pseudo-status: no application row for that office
 * yet. Always null on JobSeekerProfile.officeApplication (self-view has no single office) — the
 * full per-office list is GET /api/jobseekers/me/offices instead (useMyJobSeekerOffices). */
export type JobSeekerOfficeStatus = {
  officeId: string
  officeName: string
  city: string | null
  reviewStatus: JobSeekerReviewStatusCode | 'NotSubmitted'
  rejectionReason: string | null
  suspendedAt: string | null
  suspensionReason: string | null
  employedAt: string | null
  leftJobAt: string | null
}

export type SocialStatusCode = 'Single' | 'Married' | 'MarriedWithDependents'

export type ConscriptionStatusCode = 'Completed' | 'Exempted' | 'Deferred'

export type ConscriptionServiceRatingCode = 'Acceptable' | 'Good' | 'VeryGood' | 'Excellent'

export type CareerLevelCode = 'Student' | 'Experienced' | 'Manager' | 'SeniorManagement' | 'Unspecified'

export type DetailedCareerLevelCode =
  'Intern' | 'Junior' | 'MidLevel' | 'Senior' | 'TeamLead' | 'SectionHead' | 'Manager' | 'Consultant'

export type EducationLevelCode = 'Basic' | 'Intermediate' | 'PostIntermediate' | 'Higher' | 'Postgraduate'

/** Only meaningful when educationLevel is 'Basic'. */
export type BasicEducationStageCode = 'Primary' | 'Preparatory' | 'Secondary'

/** Only meaningful when educationLevel is 'Intermediate'. */
export type IntermediateEducationTrackCode = 'Industrial' | 'Commercial' | 'Agricultural' | 'Hotel'

/** Only meaningful when educationLevel is 'PostIntermediate'. */
export type PostIntermediateTypeCode = 'Diploma5Years' | 'InstituteOrCollege2Years'

export type JobSeekerProfile = {
  id: string
  fullName: string
  mobileNumber: string
  email: string | null
  address: string | null
  /** Confirmed 2026-12-02: now a real governorate->city cascade (shared/features/cities), not a
   * second copy of the governorate list. */
  governorate: string | null
  city: string | null
  dateOfBirth: string | null
  /** Null only on legacy profiles registered before gender was collected. */
  gender: GenderCode | null
  education: string | null
  yearsOfExperience: number | null
  skills: string | null
  careerSummary: string | null
  jobTitle: string | null
  /** The job seeker's own single preferred category — drives the "new ad in your field"
   * notification; set automatically from the job-title category via useUpdateDesiredCategory
   * (never through UpdateMyProfile, so it never reverts an Approved office application). */
  desiredCategoryId: string | null
  socialStatus: SocialStatusCode | null
  /** Only meaningful for males. */
  conscriptionStatus: ConscriptionStatusCode | null
  /** Only meaningful when conscriptionStatus is 'Completed'. */
  conscriptionServiceRating: ConscriptionServiceRatingCode | null
  /** Only meaningful when conscriptionStatus is 'Exempted'. */
  conscriptionExemptionReason: string | null
  hasComputerSkills: boolean
  /** Only meaningful when hasComputerSkills is true. */
  computerSkillsDetail: string | null
  careerLevel: CareerLevelCode | null
  detailedCareerLevel: DetailedCareerLevelCode | null
  educationLevel: EducationLevelCode | null
  /** Only meaningful when educationLevel is 'Basic'. */
  basicEducationStage: BasicEducationStageCode | null
  /** Only meaningful when educationLevel is 'Intermediate'. */
  intermediateEducationTrack: IntermediateEducationTrackCode | null
  /** Only meaningful when educationLevel is 'PostIntermediate'. */
  postIntermediateType: PostIntermediateTypeCode | null
  postIntermediateDetail: string | null
  facultyName: string | null
  specialization: string | null
  university: string | null
  graduationYear: number | null
  /** No raw URL — the photo is private, fetched through the authenticated
   * GET /api/jobseekers/me/photo (see photoApi). */
  hasPhoto: boolean
  /** Changes on every new upload (audit 🟡 2026-12-03) — re-fetch the photo when it changes. */
  photoVersion: string | null
  officeApplication: JobSeekerOfficeStatus | null
  documents: JobSeekerDocument[]
}

export type UpdateDesiredCategoryPayload = {
  desiredCategoryId?: string
}

export type SubmitJobSeekerOfficesPayload = {
  officeIds: string[]
  allOffices: boolean
}

export type UpdateJobSeekerProfilePayload = {
  email?: string
  address?: string
  governorate?: string
  city?: string
  dateOfBirth?: string
  gender?: GenderCode
  education?: string
  yearsOfExperience?: number
  skills?: string
  careerSummary?: string
  jobTitle?: string
  socialStatus?: SocialStatusCode
  conscriptionStatus?: ConscriptionStatusCode
  conscriptionServiceRating?: ConscriptionServiceRatingCode
  conscriptionExemptionReason?: string
  hasComputerSkills: boolean
  computerSkillsDetail?: string
  careerLevel?: CareerLevelCode
  detailedCareerLevel?: DetailedCareerLevelCode
  educationLevel?: EducationLevelCode
  basicEducationStage?: BasicEducationStageCode
  intermediateEducationTrack?: IntermediateEducationTrackCode
  postIntermediateType?: PostIntermediateTypeCode
  postIntermediateDetail?: string
  facultyName?: string
  specialization?: string
  university?: string
  graduationYear?: number
}

/** The documents a job seeker's profile must have before it can be submitted for review — fixed,
 * not server-driven. Confirmed 2026-12-02: Cv is optional (ALL_DOCUMENT_TYPES below), so it's
 * deliberately left out of this list — it no longer blocks registration or submitting for
 * review. */
export const REQUIRED_DOCUMENT_TYPES: JobSeekerDocumentTypeCode[] = [
  'RecommendationLetter',
  'NationalId',
  'NationalIdBack',
]

/** Every document type the profile page offers an upload slot for — REQUIRED_DOCUMENT_TYPES plus
 * the optional Cv. Registration's own documents step only offers REQUIRED_DOCUMENT_TYPES (Cv can
 * be added later from the profile page once the account exists). */
export const ALL_DOCUMENT_TYPES: JobSeekerDocumentTypeCode[] = [...REQUIRED_DOCUMENT_TYPES, 'Cv']
