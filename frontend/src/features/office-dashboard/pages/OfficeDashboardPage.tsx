import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useSessionStore } from '@/shared/auth/sessionStore'
import { useAccess } from '@/shared/auth/useAccess'
import { useReviewQueue as useJobSeekerReviewQueue } from '@/features/office-jobseeker-review/api/officeJobSeekerReview.queries'
import { useReviewQueue as useEmployerReviewQueue } from '@/features/office-employer-review/api/officeEmployerReview.queries'
import { useReviewQueue as useJobAdReviewQueue } from '@/features/office-job-ads-review/api/officeJobAdsReview.queries'
import { useCommercialAdsReviewQueue } from '@/features/office-commercial-ads-review/api/officeCommercialAdsReview.queries'
import { useComplaintQueue } from '@/features/office-complaints-review/api/officeComplaintReview.queries'
import { useSuggestionQueue } from '@/features/office-suggestions-review/api/officeSuggestionsReview.queries'
import { useDueFollowUps } from '@/features/interviews-and-reports/api/interviewsAndReports.queries'
import { PageHeader } from '@/shared/ui/PageHeader'
import { Card } from '@/shared/ui/Card'
import clsx from 'clsx'
import type { CSSProperties, ReactNode } from 'react'

/** The page any office member (OfficeAdmin or OfficeStaff) lands on right after login — an
 * overview of what needs their attention, plus quick access to the rest of the office area,
 * instead of dropping straight into one review queue with no context. Each tile/shortcut only
 * renders if the signed-in member actually holds that queue's permission, mirroring the exact
 * same gates AppLayout's nav already uses — an OfficeStaff member with a narrow grant set sees
 * fewer cards, not a 403. Redesigned 2026-11-29: visual hierarchy (attention first, then quick
 * nav), icons, and a subtle load-in/hover animation — the plain stat-grid this page used to be
 * read as empty and unfinished on first login. */
export default function OfficeDashboardPage() {
  const { t } = useTranslation([
    'officeDashboard',
    'officeJobSeekerReview',
    'officeEmployerReview',
    'officeJobAdsReview',
    'officeComplaintReview',
    'officeSuggestionsReview',
    'interviewsAndReports',
  ])
  const user = useSessionStore((s) => s.user)
  const { hasPermission } = useAccess()

  const canReviewJobSeekers = hasPermission('jobseekers.view')
  const canReviewEmployers = hasPermission('employers.view')
  const canReviewJobAds = hasPermission('jobadvertisements.review')
  const canReviewCommercialAds = hasPermission('commercialads.review')
  const canReviewComplaints = hasPermission('complaints.view')
  const canReviewSuggestions = hasPermission('suggestions.view')
  const canViewFollowUps =
    user?.role !== 'Employer' &&
    user?.role !== 'JobSeeker' &&
    hasPermission('hiringfollowupreports.view')
  const canManageOfficeUsers = hasPermission('officeusers.view')
  const canViewAccounts = hasPermission('advertisementpayments.view')
  const canManageJobAdPackages = hasPermission('jobadvertisementpackages.view')
  const canManageCommercialAdPackages = hasPermission('commercialadpackages.view')
  const canViewOfficeSettings = hasPermission('offices.view')
  // 2026-12-16: the smaller roles (data entry) had an empty
  // dashboard — the same links their menu already has, with the menu's own permissions.
  const canUseDataEntry = hasPermission('dataentry.view')
  const canViewReports = hasPermission('reports.view')
  const canViewMyProfile = hasPermission('officeuserprofile.view')

  // Hooks can't be called conditionally, so every queue is always queried with pageSize: 1 (just
  // enough for the totalCount header) — a tile whose permission check above is false never uses
  // its result (filtered out of `tiles` below), so its request either never fires in practice
  // (React Query dedupes against the same queue page already cached from that feature's own list
  // page) or quietly 403s in the background with nothing rendered from it.
  // Confirmed 2026-12-01: each queue-backed card now shows its TOTAL count as the big number
  // (the category overall, e.g. "كل الشكاوي") with the awaiting-review count as a small
  // notification-style badge on the icon (NotificationBell's own corner-badge pattern) — instead
  // of the big number itself being just the pending count. One extra no-status-filter query per
  // card (same hook, just omitting the status field) gets the total; the existing pending/new
  // query becomes the badge.
  const totalJobSeekers = useJobSeekerReviewQueue({ pageIndex: 0, pageSize: 1 })
  const pendingJobSeekers = useJobSeekerReviewQueue({
    reviewStatus: 'Submitted',
    pageIndex: 0,
    pageSize: 1,
  })
  const totalEmployers = useEmployerReviewQueue({ pageIndex: 0, pageSize: 1 })
  const pendingEmployers = useEmployerReviewQueue({
    verificationStatus: 'Submitted',
    pageIndex: 0,
    pageSize: 1,
  })
  const totalJobAds = useJobAdReviewQueue({ pageIndex: 0, pageSize: 1 })
  const pendingJobAds = useJobAdReviewQueue({
    status: 'SubmittedForReview',
    pageIndex: 0,
    pageSize: 1,
  })
  // "Awaiting payment" = live ads with no payment recorded yet plus (2026-12-09) the ones stopped
  // for non-payment — the server applies that when no status is given.
  // Already an actionable "needs you now" count on its own — no separate total/badge split.
  const awaitingPayment = useJobAdReviewQueue({
    awaitingPaymentOnly: true,
    pageIndex: 0,
    pageSize: 1,
  })
  const totalCommercialAds = useCommercialAdsReviewQueue({ pageIndex: 0, pageSize: 1 })
  const pendingCommercialAds = useCommercialAdsReviewQueue({
    status: 'SubmittedForReview',
    pageIndex: 0,
    pageSize: 1,
  })
  const totalComplaints = useComplaintQueue({ pageIndex: 0, pageSize: 1 })
  const newComplaints = useComplaintQueue({ status: 'New', pageIndex: 0, pageSize: 1 })
  const totalSuggestions = useSuggestionQueue({ pageIndex: 0, pageSize: 1 })
  const newSuggestions = useSuggestionQueue({ status: 'New', pageIndex: 0, pageSize: 1 })
  const dueFollowUps = useDueFollowUps({ pageIndex: 0, pageSize: 1 })

  const tiles = [
    canReviewJobSeekers && {
      id: 'jobSeekers',
      label: t('officeDashboard:jobSeekersLabel'),
      value: totalJobSeekers.data?.pagination.totalCount,
      badgeValue: pendingJobSeekers.data?.pagination.totalCount,
      to: '/office/job-seekers',
      icon: <PersonIcon />,
    },
    canReviewEmployers && {
      id: 'employers',
      label: t('officeDashboard:employersLabel'),
      value: totalEmployers.data?.pagination.totalCount,
      badgeValue: pendingEmployers.data?.pagination.totalCount,
      to: '/office/employers',
      icon: <BuildingIcon />,
    },
    canReviewJobAds && {
      id: 'jobAds',
      label: t('officeDashboard:jobAdsLabel'),
      value: totalJobAds.data?.pagination.totalCount,
      badgeValue: pendingJobAds.data?.pagination.totalCount,
      to: '/office/job-advertisements',
      icon: <DocumentIcon />,
    },
    canReviewJobAds && {
      id: 'awaitingPayment',
      label: t('officeDashboard:awaitingPaymentLabel'),
      value: awaitingPayment.data?.pagination.totalCount,
      to: '/office/job-advertisements',
      icon: <WalletIcon />,
    },
    canReviewCommercialAds && {
      id: 'commercialAds',
      label: t('officeDashboard:commercialAdsLabel'),
      value: totalCommercialAds.data?.pagination.totalCount,
      badgeValue: pendingCommercialAds.data?.pagination.totalCount,
      to: '/office/commercial-ads',
      icon: <ImageIcon />,
    },
    canReviewComplaints && {
      id: 'complaints',
      label: t('officeDashboard:complaintsLabel'),
      value: totalComplaints.data?.pagination.totalCount,
      badgeValue: newComplaints.data?.pagination.totalCount,
      waitingKind: 'new',
      to: '/office/complaints',
      icon: <AlertIcon />,
    },
    canReviewSuggestions && {
      id: 'suggestions',
      label: t('officeDashboard:suggestionsLabel'),
      value: totalSuggestions.data?.pagination.totalCount,
      badgeValue: newSuggestions.data?.pagination.totalCount,
      waitingKind: 'new',
      to: '/office/suggestions',
      icon: <BulbIcon />,
    },
    canViewFollowUps && {
      id: 'followUps',
      label: t('officeDashboard:dueFollowUpsLabel'),
      value: dueFollowUps.data?.pagination.totalCount,
      to: '/office/hiring-follow-ups',
      icon: <ClockIcon />,
    },
  ].filter(Boolean) as {
    id: string
    label: string
    value: number | undefined
    badgeValue?: number | undefined
    waitingKind?: 'review' | 'new'
    to: string
    icon: ReactNode
  }[]

  const quickNav = [
    canReviewJobAds && {
      label: t('officeDashboard:quickNav.jobAdsReview'),
      to: '/office/job-advertisements',
      icon: <DocumentIcon />,
    },
    canReviewCommercialAds && {
      label: t('officeDashboard:quickNav.commercialAdsReview'),
      to: '/office/commercial-ads',
      icon: <ImageIcon />,
    },
    canReviewJobSeekers && {
      label: t('officeDashboard:quickNav.jobSeekersReview'),
      to: '/office/job-seekers',
      icon: <PersonIcon />,
    },
    canReviewEmployers && {
      label: t('officeDashboard:quickNav.employersReview'),
      to: '/office/employers',
      icon: <BuildingIcon />,
    },
    canViewFollowUps && {
      label: t('officeDashboard:quickNav.hiringFollowUps'),
      to: '/office/hiring-follow-ups',
      icon: <ClockIcon />,
    },
    canReviewComplaints && {
      label: t('officeDashboard:quickNav.complaints'),
      to: '/office/complaints',
      icon: <AlertIcon />,
    },
    canReviewSuggestions && {
      label: t('officeDashboard:quickNav.suggestions'),
      to: '/office/suggestions',
      icon: <BulbIcon />,
    },
    canManageOfficeUsers && {
      label: t('officeDashboard:quickNav.officeUsers'),
      to: '/office/users',
      icon: <UsersIcon />,
    },
    canViewAccounts && {
      label: t('officeDashboard:quickNav.accounts'),
      to: '/office/accounts',
      icon: <WalletIcon />,
    },
    canManageJobAdPackages && {
      label: t('officeDashboard:quickNav.jobAdPackages'),
      to: '/office/job-advertisement-packages',
      icon: <DocumentIcon />,
    },
    canManageCommercialAdPackages && {
      label: t('officeDashboard:quickNav.commercialAdPackages'),
      to: '/office/commercial-ad-packages',
      icon: <ImageIcon />,
    },
    canViewOfficeSettings && {
      label: t('officeDashboard:quickNav.officeSettings'),
      to: '/office/profile',
      icon: <GearIcon />,
    },
    canUseDataEntry && {
      label: t('officeDashboard:quickNav.dataEntry'),
      to: '/office/data-entry',
      icon: <PersonIcon />,
    },
    canViewReports && {
      label: t('officeDashboard:quickNav.reports'),
      to: '/office/reports',
      icon: <DocumentIcon />,
    },
    canViewMyProfile && {
      label: t('officeDashboard:quickNav.myProfile'),
      to: '/office/my-profile',
      icon: <UsersIcon />,
    },
  ].filter(Boolean) as { label: string; to: string; icon: ReactNode }[]

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-1.5">
        <PageHeader
          title={t('officeDashboard:dashboardGreeting', { name: user?.fullName ?? '' })}
        />
        <p className="text-sm text-content-tertiary">{t('officeDashboard:dashboardSubtitle')}</p>
      </div>

      {tiles.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-bold text-content-primary">
            {t('officeDashboard:needsAttentionSection')}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tiles.map((tile, i) => (
              <StatCard key={tile.id} index={i} {...tile} />
            ))}
          </div>
        </section>
      )}

      {quickNav.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-base font-bold text-content-primary">
            {t('officeDashboard:quickLinksSection')}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {quickNav.map((item, i) => (
              <QuickNavCard key={item.to} index={tiles.length + i} {...item} />
            ))}
          </div>
        </section>
      )}

      {tiles.length === 0 && quickNav.length === 0 && (
        <Card>
          <p className="text-sm text-content-secondary">
            {t('officeDashboard:needsAttentionEmpty')}
          </p>
        </Card>
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  badgeValue,
  waitingKind = 'review',
  to,
  icon,
  index,
}: {
  label: string
  value: number | undefined
  /** Confirmed 2026-12-01: the "needs review now" count, shown as a small notification-style
   * badge on the icon (mirrors NotificationBell's own corner badge) — `value` itself is now the
   * category's total, not this. Omitted entirely for a card with no such split (e.g. "awaiting
   * payment", which is already an actionable count on its own). */
  badgeValue?: number
  /** 2026-12-15 (UX review, product owner): the waiting count is also written under the label —
   * "مستني مراجعة: 2" (or "جديد: 2" for complaints/suggestions) — so the big total under
   * "يحتاج انتباهك" no longer reads as the number that needs action. */
  waitingKind?: 'review' | 'new'
  to: string
  icon: ReactNode
  index: number
}) {
  const { t } = useTranslation('officeDashboard')
  const hasBadge = typeof badgeValue === 'number' && badgeValue > 0
  return (
    <Link
      to={to}
      className="animate-fade-in-up motion-reduce:animate-none"
      style={{ '--fade-delay': `${index * 40}ms` } as CSSProperties}
    >
      <Card
        className={clsx(
          'flex h-full flex-col gap-3 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:shadow-200',
          hasBadge ? 'border-warning/40 hover:border-warning' : 'hover:border-brand',
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={clsx(
              'relative flex size-10 items-center justify-center rounded-200',
              hasBadge ? 'bg-orange-50 text-warning' : 'bg-surface-muted text-content-tertiary',
            )}
          >
            {icon}
            {hasBadge && (
              <span className="absolute -end-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
                {badgeValue > 99 ? '99+' : badgeValue}
              </span>
            )}
          </span>
          <p className="text-3xl font-extrabold tabular-nums text-content-primary">
            {value ?? '—'}
          </p>
        </div>
        <p className="text-sm font-bold text-content-secondary">{label}</p>
        {typeof badgeValue === 'number' && (
          <p
            className={clsx(
              'text-xs font-semibold',
              hasBadge ? 'text-warning' : 'text-content-tertiary',
            )}
          >
            {hasBadge
              ? t(
                  waitingKind === 'new'
                    ? 'officeDashboard:waitingNew'
                    : 'officeDashboard:waitingReview',
                  {
                    count: badgeValue,
                  },
                )
              : t('officeDashboard:nothingWaiting')}
          </p>
        )}
      </Card>
    </Link>
  )
}

function QuickNavCard({
  label,
  to,
  icon,
  index,
}: {
  label: string
  to: string
  icon: ReactNode
  index: number
}) {
  return (
    <Link
      to={to}
      className="animate-fade-in-up motion-reduce:animate-none"
      style={{ '--fade-delay': `${index * 40}ms` } as CSSProperties}
    >
      <Card className="flex h-full flex-col items-center gap-2 p-4 text-center transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-brand hover:shadow-200">
        <span className="flex size-10 items-center justify-center rounded-200 bg-brand-soft text-brand">
          {icon}
        </span>
        <p className="text-[13px] font-bold text-content-secondary">{label}</p>
      </Card>
    </Link>
  )
}

function PersonIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

function BuildingIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="4" y="3" width="16" height="18" rx="1" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M8 8h2M14 8h2M8 12h2M14 12h2M8 16h2M14 16h2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

function DocumentIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M7 3h7l4 4v14H7V3Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M14 3v4h4" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path
        d="M9.5 12h5M9.5 15.5h5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

function WalletIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="6" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M3 10h18" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="16.5" cy="14" r="1.3" fill="currentColor" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3 2 20h20L12 3Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M12 10v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="12" cy="17" r="1" fill="currentColor" />
    </svg>
  )
}

function BulbIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M9 18h6M10 21h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      <path
        d="M12 3a6 6 0 0 0-3.5 10.9c.6.5.9 1.2.9 2.1h5.2c0-.9.3-1.6.9-2.1A6 6 0 0 0 12 3Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M12 7v5l3.5 2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function UsersIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="9" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M3 20c0-2.9 2.7-5.2 6-5.2s6 2.3 6 5.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M15.5 5.5a3.2 3.2 0 0 1 0 6.3M18.5 20c0-2.4-1.9-4.4-4.5-5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ImageIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="8.5" cy="9.5" r="1.5" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="m3 17 5-5 4 4 3-3 6 6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function GearIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.3.9a7 7 0 0 0-2-1.2L14.2 3H9.8l-.4 2.5a7 7 0 0 0-2 1.2l-2.3-.9-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.3-.9a7 7 0 0 0 2 1.2l.4 2.5h4.4l.4-2.5a7 7 0 0 0 2-1.2l2.3.9 2-3.4-2-1.6c.067-.395.1-.796.1-1.2Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}
