import { Link } from 'react-router-dom'
import { useSessionStore } from '@/shared/auth/sessionStore'
import { roleLandingPath } from '@/shared/auth/roleLandingPath'

/**
 * Confirmed 2026-12-02 (real complaint): several top-level "my X" pages (my applications, my
 * suggestions, my complaints...) had no way back except the header logo or the nav drawer — this
 * is the same small text link many detail pages already show above their own card (e.g.
 * JobDetailPage's "عودة لكل الوظائف"), just pointed at the signed-in member's own home/dashboard
 * (roleLandingPath, same destination the logo itself now uses) instead of a feature's list page.
 * Only meaningful once signed in — renders nothing for an anonymous visitor.
 */
export function BackToHomeLink({ className }: { className?: string }) {
  const role = useSessionStore((s) => s.user?.role)
  if (!role) return null

  return (
    <Link
      to={roleLandingPath(role)}
      className={className ?? 'text-sm font-medium text-primary hover:underline'}
    >
      العودة للرئيسية
    </Link>
  )
}
