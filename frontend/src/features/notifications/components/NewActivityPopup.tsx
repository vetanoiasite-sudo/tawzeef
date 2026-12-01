import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLatestUnreadNotification } from '../api/notifications.queries'
import { NotificationIcon } from './NotificationIcon'
import { getNotificationLink } from '../utils/notificationLink'
import { useSessionStore } from '@/shared/auth/sessionStore'
import type { Notification } from '../types/notifications.types'

const VISIBLE_MS = 5000

/**
 * A brief, auto-dismissing popup for a notification that arrives while the member already has
 * the app open (confirmed 2026-12-01) — distinct from NotificationBell's badge (always-current
 * unread count) and from ToastViewport (this session's own action feedback, bottom-center). No
 * push channel exists (useLatestUnreadNotification's own doc comment), so this rides the same
 * 60s poll: on first load it just records the current latest unread id as a baseline (no popup
 * for a backlog that already existed before this page opened), and from then on a NEWER id
 * triggers the popup. Fixed top-end, under the header, auto-hides after VISIBLE_MS.
 */
export function NewActivityPopup() {
  const { data: latest } = useLatestUnreadNotification()
  const viewerRole = useSessionStore((s) => s.user?.role ?? null)
  const lastSeenIdRef = useRef<string | null>(null)
  const hasBaselineRef = useRef(false)
  const [visible, setVisible] = useState<Notification | null>(null)

  useEffect(() => {
    if (!latest) return
    if (!hasBaselineRef.current) {
      lastSeenIdRef.current = latest.id
      hasBaselineRef.current = true
      return
    }
    if (latest.id !== lastSeenIdRef.current) {
      lastSeenIdRef.current = latest.id
      setVisible(latest)
    }
  }, [latest])

  useEffect(() => {
    if (!visible) return
    const timer = setTimeout(() => setVisible(null), VISIBLE_MS)
    return () => clearTimeout(timer)
  }, [visible])

  if (!visible) return null

  const link = getNotificationLink(visible, viewerRole)
  const content = (
    <>
      <NotificationIcon eventType={visible.eventType} />
      <p className="text-[13px] font-bold leading-5 text-content-primary">{visible.message}</p>
    </>
  )

  return (
    <div className="pointer-events-none fixed top-20 end-4 z-50 flex max-w-xs">
      {link ? (
        <Link
          to={link}
          onClick={() => setVisible(null)}
          className="pointer-events-auto flex animate-fade-in-up items-start gap-2.5 rounded-200 border border-border-primary bg-white px-4 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-[transform,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(0,0,0,0.16)] motion-reduce:animate-none"
        >
          {content}
        </Link>
      ) : (
        <div className="pointer-events-auto flex animate-fade-in-up items-start gap-2.5 rounded-200 border border-border-primary bg-white px-4 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)] motion-reduce:animate-none">
          {content}
        </div>
      )}
    </div>
  )
}
