import { matchPath, useLocation } from 'react-router-dom'
import { useSessionStore, type SessionUser } from '@/shared/auth/sessionStore'
import { roleLandingPath } from '@/shared/auth/roleLandingPath'
import { PAGE_HELP, type HelpAudience, type PageHelpText } from './pageHelp'

function audienceOf(user: SessionUser | null): HelpAudience | null {
  if (!user) return null
  if (user.role === 'JobSeeker') return 'seeker'
  if (user.role === 'Employer') return user.isEmployerOwner === false ? 'employerStaff' : 'employerOwner'
  if (roleLandingPath(user.role) === '/office/dashboard') return 'office'
  return null
}

// Static paths before parameterised ones, so "/office/job-seekers/employed" never resolves to
// "/office/job-seekers/:id".
const ORDERED = [...PAGE_HELP].sort((a, b) => (a.path.match(/:/g)?.length ?? 0) - (b.path.match(/:/g)?.length ?? 0))

/** The help text for the current screen and the signed-in user's audience, or null when there
 * is none (anonymous visitors, advertisers, super admin, or a screen with no entry). */
export function usePageHelp(): PageHelpText | null {
  const { pathname } = useLocation()
  const user = useSessionStore((s) => s.user)
  const audience = audienceOf(user)
  if (!audience) return null
  const entry = ORDERED.find((e) => matchPath({ path: e.path, end: true }, pathname))
  if (!entry) return null
  const texts = entry.texts
  if (audience === 'employerOwner' || audience === 'employerStaff') return texts[audience] ?? texts.employer ?? null
  return texts[audience] ?? null
}
