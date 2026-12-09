import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useMyNotifications,
} from '../api/notifications.queries'
import { NotificationIcon } from '../components/NotificationIcon'
import { NotificationResponseActions } from '../components/NotificationResponseActions'
import { getNotificationLink } from '../utils/notificationLink'
import { useSessionStore } from '@/shared/auth/sessionStore'
import { BackToHomeLink } from '@/shared/ui/BackToHomeLink'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Button } from '@/shared/ui/Button'
import { Card } from '@/shared/ui/Card'
import { FilterChips } from '@/shared/ui/FilterChips'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'
import { Pagination } from '@/shared/ui/Pagination'
import clsx from 'clsx'
import { formatDateTime } from '@/shared/lib/arabicDates'

const PAGE_SIZE = 20

export default function NotificationsPage() {
  const { t } = useTranslation('notifications')
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [pageIndex, setPageIndex] = useState(0)
  const viewerRole = useSessionStore((s) => s.user?.role ?? null)

  const { data, isLoading } = useMyNotifications({ unreadOnly, pageIndex, pageSize: PAGE_SIZE })
  const markRead = useMarkNotificationRead()
  const markAllRead = useMarkAllNotificationsRead()
  // No persisted "answered" flag on the Notification row — this just hides the buttons for the
  // rest of this page visit, see NotificationResponseActions's own doc comment.
  const [respondedIds, setRespondedIds] = useState<Set<string>>(new Set())

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 px-4 py-8">
      <BackToHomeLink />
      <PageHeader
        title={t('pageTitle')}
        action={
          <Button
            variant="secondary"
            disabled={markAllRead.isPending}
            loading={markAllRead.isPending}
            loadingText="جارِ التحديث..."
            onClick={() => markAllRead.mutate()}
          >
            {t('markAllRead')}
          </Button>
        }
      />

      <FilterChips
        options={[
          { value: 'all', label: t('all') },
          { value: 'unread', label: t('unreadOnly') },
        ]}
        value={unreadOnly ? 'unread' : 'all'}
        onChange={(v) => {
          setUnreadOnly(v === 'unread')
          setPageIndex(0)
        }}
      />

      {isLoading && <LoadingState />}

      {!isLoading && data && data.items.length === 0 && <EmptyState message={t('emptyList')} />}

      {!isLoading && data && data.items.length > 0 && (
        <div className="flex flex-col gap-2">
          {data.items.map((n) => {
            const link = getNotificationLink(n, viewerRole)
            return (
              <Card
                key={n.id}
                className={clsx(
                  'flex items-start justify-between gap-3',
                  !n.readAt && 'border-primary bg-primary/5',
                )}
              >
                <div className="flex items-start gap-3">
                  <NotificationIcon eventType={n.eventType} />
                  <div className="flex flex-col gap-2">
                    <p className="text-sm text-text">{n.message}</p>
                    <p className="text-xs text-text-muted">
                      {formatDateTime(n.createdAt)}
                    </p>
                    {!respondedIds.has(n.id) && (
                      <NotificationResponseActions
                        eventType={n.eventType}
                        relatedId={n.relatedId}
                        onResponded={() => {
                          setRespondedIds((prev) => new Set(prev).add(n.id))
                          if (!n.readAt) markRead.mutate(n.id)
                        }}
                      />
                    )}
                    {link && (
                      <Link to={link} onClick={() => !n.readAt && markRead.mutate(n.id)} className="self-start">
                        <Button variant="secondary" size="sm">
                          {t('openAction')}
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
                {!n.readAt && (
                  <Button
                    variant="ghost"
                    // One markRead mutation is shared across every row (confirmed 2026-12-02,
                    // same real bug as MyApplicationsPage's withdraw button) — gate the visible
                    // loading state on `variables` (the id last passed to it), not just
                    // `isPending`, or marking one notification read would show every row's
                    // button as "جارِ التحديث..." too.
                    disabled={markRead.isPending}
                    loading={markRead.isPending && markRead.variables === n.id}
                    loadingText="جارِ التحديث..."
                    onClick={() => markRead.mutate(n.id)}
                    className="shrink-0 px-2"
                  >
                    {t('markRead')}
                  </Button>
                )}
              </Card>
            )
          })}
        </div>
      )}

      {data && (
        <Pagination
          pageIndex={pageIndex}
          totalPages={data.pagination.totalPages}
          onChange={setPageIndex}
        />
      )}
    </div>
  )
}
