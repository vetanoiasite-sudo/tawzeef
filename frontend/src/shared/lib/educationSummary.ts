/** The structured education fields the registration wizard / profile form write — shared shape
 * of JobSeekerProfile (self + office review) and the employer's ApplicantProfile. */
export type EducationFields = {
  education?: string | null
  educationLevel?: string | null
  basicEducationStage?: string | null
  intermediateEducationTrack?: string | null
  postIntermediateType?: string | null
  postIntermediateDetail?: string | null
  facultyName?: string | null
  specialization?: string | null
  university?: string | null
  graduationYear?: number | null
}

/** One-line education summary. Falls back to the legacy free-text `education` only for older
 * profiles that never set a structured level (confirmed 2026-12-03: every place that shows a job
 * seeker's education uses this, so the office/employer views stop showing "—" for new accounts). */
export function formatEducationSummary(profile: EducationFields, t: (key: string) => string): string | null {
  const join = (parts: (string | null | undefined)[]) => parts.filter(Boolean).join(' — ') || null

  switch (profile.educationLevel) {
    case 'Basic':
      return join([
        t('jobSeekerProfile:educationLevel.Basic'),
        profile.basicEducationStage ? t(`jobSeekerProfile:basicEducationStage.${profile.basicEducationStage}`) : null,
      ])
    case 'Intermediate':
      return join([
        t('jobSeekerProfile:educationLevel.Intermediate'),
        profile.intermediateEducationTrack
          ? t(`jobSeekerProfile:intermediateEducationTrack.${profile.intermediateEducationTrack}`)
          : null,
      ])
    case 'PostIntermediate':
      return join([
        t('jobSeekerProfile:educationLevel.PostIntermediate'),
        profile.postIntermediateType ? t(`jobSeekerProfile:postIntermediateType.${profile.postIntermediateType}`) : null,
        profile.postIntermediateDetail,
      ])
    case 'Higher':
    case 'Postgraduate': {
      const specializationPart = profile.specialization
        ? [profile.facultyName, `(${profile.specialization})`].filter(Boolean).join(' ')
        : profile.facultyName
      return join([
        t(`jobSeekerProfile:educationLevel.${profile.educationLevel}`),
        specializationPart,
        profile.university,
        profile.graduationYear ? String(profile.graduationYear) : null,
      ])
    }
    case null:
    case undefined:
    default:
      return profile.education ?? null
  }
}
