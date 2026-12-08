import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type SessionUser = {
  id: string
  fullName: string
  officeId: string | null
  isSuperAdmin: boolean
  /** "SuperAdmin" | "OfficeAdmin" | "OfficeStaff" | "JobSeeker" | "Employer" — API_DOCUMENTATION.md
   * §3.1. Drives the role-implied "...own" permissions in useAccess(); office-staff grants still
   * come from `permissions` below. */
  role: string
  /** Permission codes the UI gates on — "module.action", RBAC_PERMISSIONS.md §2. */
  permissions: string[]
  /** 2026-12-08: false for a company staff member (role "Employer" too). Missing on sessions
   * saved before this existed — those were all owners. */
  isEmployerOwner?: boolean
}

type SessionState = {
  accessToken: string | null
  user: SessionUser | null
  /** From AuthResultDto.ExpiresAt (ISO string) — the token's real server-side lifetime
   * (JwtTokenGenerator.cs: 8 hours). Checked on rehydration below so a token that's actually
   * expired is never silently restored and retried. */
  expiresAt: string | null
  setSession: (accessToken: string, user: SessionUser, expiresAt: string) => void
  clearSession: () => void
}

// Persisted to localStorage — confirmed 2026-12-01 (real bug reported: every tester, every role,
// was getting bounced back to /login within a few minutes). The previous in-memory-only store
// wiped the session on any page reload, which is far more often than the token's real 8-hour
// lifetime — nothing here was actually honoring that 8 hours. onRehydrateStorage clears a
// genuinely expired session instead of restoring a dead token.
export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      accessToken: null,
      user: null,
      expiresAt: null,
      setSession: (accessToken, user, expiresAt) => set({ accessToken, user, expiresAt }),
      clearSession: () => set({ accessToken: null, user: null, expiresAt: null }),
    }),
    {
      name: 'tawzeef-session',
      partialize: (state) => ({
        accessToken: state.accessToken,
        user: state.user,
        expiresAt: state.expiresAt,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.expiresAt && new Date(state.expiresAt).getTime() <= Date.now()) {
          state.clearSession()
        }
      },
    },
  ),
)
