/** What the backend read from a CV (CvReadingController; widened 2026-12-17 to every field its rules
 * can find). Each value is null when the CV didn't have it. The national ID is never read. */
export type CvRead = {
  text: string
  fullName: string | null
  mobileNumber: string | null
  email: string | null
  /** "yyyy-MM-dd" */
  dateOfBirth: string | null
  gender: 'Male' | 'Female' | null
  socialStatus: 'Single' | 'Married' | 'MarriedWithDependents' | null
  conscriptionStatus: 'Completed' | 'Exempted' | 'Deferred' | null
  conscriptionServiceRating: 'Acceptable' | 'Good' | 'VeryGood' | 'Excellent' | null
  conscriptionExemptionReason: string | null
  /** Exactly a name from the governorates / cities lists. */
  governorate: string | null
  city: string | null
  address: string | null
  /** Exactly a title from the fixed job-title list, with its category. */
  jobTitle: string | null
  jobTitleCategoryId: string | null
  careerLevel: 'Student' | 'Experienced' | null
  yearsOfExperience: number | null
  educationLevel: 'Basic' | 'Intermediate' | 'PostIntermediate' | 'Higher' | 'Postgraduate' | null
  basicEducationStage: 'Primary' | 'Preparatory' | 'Secondary' | null
  intermediateEducationTrack: 'Industrial' | 'Commercial' | 'Agricultural' | 'Hotel' | null
  postIntermediateType: 'Diploma5Years' | 'InstituteOrCollege2Years' | null
  postIntermediateDetail: string | null
  facultyName: string | null
  specialization: string | null
  university: string | null
  graduationYear: number | null
  hasComputerSkills: boolean | null
  computerSkillsDetail: string | null
  skills: string | null
  careerSummary: string | null
  languages: CvLanguage[]
  experiences: CvExperience[]
  courses: CvCourse[]
}

export type CvLanguage = {
  languageCode: string
  otherLanguageName: string | null
  /** Used for reading, writing, listening and speaking alike ("Good" when the CV gave none). */
  level: string
}

/** Any part may be missing — the list marks it for the person to complete. */
export type CvExperience = {
  companyName: string | null
  jobTitle: string | null
  startDate: string | null
  endDate: string | null
  isCurrent: boolean
  responsibilities: string | null
}

export type CvCourse = {
  title: string
  institution: string | null
  kind: 'Training' | 'Certificate'
  achievedMonth: number | null
  achievedYear: number | null
  grade: string | null
}
