import { useEffect } from 'react'
import { useSessionStore, type SessionUser } from '@/shared/auth/sessionStore'
import { useMyEmployerCard } from '../api/employerProfile.queries'

/** Keeps a signed-in company account's owner flag in line with the server (2026-12-09): sign-up
 * used to leave it out, so a company that had just registered was treated as company staff — no
 * "ملف الشركة" link and the page blocked — until it signed out and in again. me/card says who the
 * owner really is. Renders nothing — mounted once in AppLayout. */
export function EmployerOwnerSync() {
  const user = useSessionStore((s) => s.user)
  if (user?.role !== 'Employer') return null
  return <Sync user={user} />
}

function Sync({ user }: { user: SessionUser }) {
  const { data: card } = useMyEmployerCard()

  useEffect(() => {
    if (!card || card.isOwner === user.isEmployerOwner) return
    const { accessToken, expiresAt, setSession } = useSessionStore.getState()
    if (accessToken && expiresAt) setSession(accessToken, { ...user, isEmployerOwner: card.isOwner }, expiresAt)
  }, [card, user])

  return null
}
