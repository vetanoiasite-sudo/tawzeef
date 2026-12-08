export const jobSeekerProfileKeys = {
  myProfile: (scope = 'me') => ['jobSeekerProfile', scope] as const,
  myOffices: (scope = 'me') => ['jobSeekerProfile', scope, 'offices'] as const,
}
