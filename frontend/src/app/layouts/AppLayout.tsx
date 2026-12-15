import clsx from 'clsx'
import { useEffect, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { NewActivityPopup, NotificationBell } from '@/features/notifications'
import { usePublicOffices } from '@/features/auth/api/auth.queries'
import { useMyJobSeekerProfile } from '@/features/jobseeker-profile/api/jobSeekerProfile.queries'
import { jobSeekerProfileApi } from '@/features/jobseeker-profile/api/jobSeekerProfile.api'
import { EmployerOwnerSync, useMyEmployerCard } from '@/features/employer-profile'
import { useMyOfficeUserProfile, officeUserProfileApi } from '@/features/office-user-profile'
import { OfficePermissionsSync } from '@/features/office-users'
import { useAccess } from '@/shared/auth/useAccess'
import { roleLandingPath } from '@/shared/auth/roleLandingPath'
import { useSessionStore, type SessionUser } from '@/shared/auth/sessionStore'
import { useScrolled } from '@/shared/hooks/useScrolled'
import { env } from '@/shared/config/env'
import { PageHelpButton } from '@/shared/help/PageHelpButton'
import { Button } from '@/shared/ui/Button'
import { TawzeefLogo } from '@/shared/ui/TawzeefLogo'
import { useDocumentTitle } from '@/shared/help/useDocumentTitle'

const ROLE_LABELS: Record<string, string> = {
  JobSeeker: 'باحث عن عمل',
  Employer: 'صاحب عمل',
  Advertiser: 'معلن',
  OfficeAdmin: 'مدير الخدمة',
  OfficeStaff: 'موظف مكتب',
  SuperAdmin: 'سوبر أدمن',
}

// Auth screens are full-canvas (own headline, hero, chrome) — the app header
// would compete with them, so we skip it on these routes.
const BARE_ROUTES = [
  '/login',
  '/register/job-seeker',
  '/register/employer',
  '/register/advertiser',
  '/accept-invite',
  '/accept-employer-invite',
]

// Routes whose top section is a dark hero image — the header starts transparent
// over the image and solidifies once the user scrolls past it.
const HERO_ROUTES = new Set(['/'])

export function AppLayout() {
  const location = useLocation()
  useDocumentTitle()
  if (BARE_ROUTES.includes(location.pathname)) {
    return <Outlet />
  }
  return <AppLayoutChrome />
}

function AppLayoutChrome() {
  const { t } = useTranslation([
    'common',
    'auth',
    'jobSeekerProfile',
    'employerProfile',
    'officeJobSeekerReview',
    'officeEmployerReview',
    'complaints',
    'officeComplaintReview',
    'officeUsers',
    'officeDashboard',
    'superAdmin',
    'publicJobs',
    'employerJobAds',
    'officeJobAdsReview',
    'jobSeekerApplications',
    'interviewsAndReports',
    'suggestions',
    'officeSuggestionsReview',
    'notifications',
    'auditLog',
    'platformSettings',
    'jobSeekerCourses',
    'jobSeekerExperiences',
    'officeProfile',
    'officeAccounts',
    'officeEmployedJobSeekers',
    'officeUserProfile',
    'advertiserDashboard',
    'officeCommercialAdsReview',
    'officeCommercialAdPackages',
    'officeJobAdPackages',
    'officeDataEntry',
    'employerStaff',
  ])
  const { isAuthenticated, hasPermission } = useAccess()
  const user = useSessionStore((s) => s.user)
  const location = useLocation()
  // Confirmed 2026-12-01 (real bug reported): the logo used to always go to "/" (the public
  // homepage), even for a signed-in member — jarring since it reads as "logged out" when it
  // hasn't. Mirrors the post-login redirect (roleLandingPath, also used by LoginPage.tsx) so the
  // logo always means "my own home screen", for every role.
  const homeLink = user ? roleLandingPath(user.role) : '/'
  // 2026-12-09: the photo + name at the top of the menu opens the account's own profile for every
  // role that has one (it used to work for office members only).
  const ownProfilePath =
    user?.role === 'JobSeeker'
      ? '/profile'
      : user?.role === 'Employer'
        ? hasPermission('employers.viewown')
          ? '/company-profile'
          : null
        : hasPermission('officeuserprofile.view')
          ? '/office/my-profile'
          : null

  // Confirmed 2026-11-24 (real bug): clearSession alone left the user on whatever protected page
  // they were viewing; RequireAuth then redirected to /login?redirect=<that-same-page>, so logging
  // in again — even with a completely different account/role — landed back on the previous
  // account's page.
  //
  // A plain clearSession() + SPA navigate('/') doesn't fix this (confirmed by live testing, not
  // just reasoning): calling clearSession() flips isAuthenticated synchronously, while a
  // client-side navigate — even with replace: true — does not commit the new location
  // synchronously, so RequireAuth still renders against the OLD location first and wins with its
  // own /login?redirect=<old page>, reproducing the bug even with navigate('/') in the handler. A
  // hard redirect sidesteps that race (it never goes through RequireAuth/React Router at all), so
  // it's kept — but clearSession() must still run first now: the session persists to localStorage
  // (confirmed 2026-12-01, sessionStore.ts's own doc comment), so relying on the page unload alone
  // to wipe it — as this used to — would silently leave the user logged in on their next visit.
  function handleLogout() {
    useSessionStore.getState().clearSession()
    window.location.href = '/'
  }
  const scrolled = useScrolled(24)
  const [menuOpen, setMenuOpen] = useState(false)
  // On a hero route (dark image at top) the header starts transparent over the
  // image; after the first scroll it flips to the solid surface treatment.
  const overHero = HERO_ROUTES.has(location.pathname) && !scrolled && !menuOpen

  // Close the mobile drawer on every navigation, and never leave it open across routes.
  useEffect(() => setMenuOpen(false), [location.pathname])

  // Lock background scroll while the drawer is open, and let Escape close it.
  useEffect(() => {
    if (!menuOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  // Every link lives in the side drawer now, on every screen size — this app's nav list has
  // grown to ~15 items for office roles, which read as a cluttered horizontal bar on desktop
  // long before it would ever wrap on a phone, so a dedicated inline desktop nav isn't kept
  // around for comparison; one drawer behavior to maintain beats two.
  const drawerLinkClasses =
    'flex h-12 items-center rounded-200 px-3 text-[15px] font-bold text-content-secondary transition-colors duration-150 hover:bg-brand-soft hover:text-brand'

  // Parameterized even though only one caller remains below — keeps the ~15-link conditional
  // list itself in one place if a second rendering context ever comes back.
  // Only ever rendered for a signed-in user now — the drawer itself doesn't exist for an
  // anonymous visitor (every one of these links duplicates something already on the home page:
  // jobs via the hero/latest-jobs sections, registration via the bottom CTA cards).
  // Confirmed 2026-11-29: grouped by an office member's own mental model — dashboard, then the
  // day-to-day work queues, then communication, then office administration, then personal last
  // (بياناتي الشخصية moved out of its old spot right after the dashboard link) — instead of the
  // accumulated "whichever feature got built when" order this list used to have.
  function renderNavLinks(linkClassName: string) {
    // Confirmed 2026-12-03: SuperAdmin passes every hasPermission() check but has no office, so
    // office-scoped pages (and the JobSeeker/Employer-only complaints/suggestions) failed for them —
    // the backend used to answer 401 and log them out. Office-scoped links use this instead.
    const isSuperAdmin = user?.role === 'SuperAdmin'
    const officeCan = (code: string) => !isSuperAdmin && hasPermission(code)
    // Confirmed 2026-11-29: a flat reordered list still read as one undifferentiated block once
    // it reached ~15 items for an office role — these labels give each group a visible heading
    // instead of just a code comment, so the grouping is actually visible while scrolling the
    // drawer. Each label's own visibility mirrors the OR of every hasPermission()/role check its
    // group's links already use, so a group with zero visible links never shows an orphaned
    // heading.
    const showWorkQueuesGroup =
      officeCan('jobadvertisements.review') ||
      officeCan('commercialads.review') ||
      officeCan('jobseekers.view') ||
      officeCan('employers.view') ||
      officeCan('dataentry.view') ||
      (user?.role !== 'Employer' && user?.role !== 'JobSeeker' && officeCan('hiringfollowupreports.view'))
    const showCommunicationGroup =
      officeCan('complaints.viewown') ||
      officeCan('complaints.view') ||
      officeCan('suggestions.viewown') ||
      officeCan('suggestions.view')
    const showAdminGroup =
      officeCan('officeusers.view') ||
      officeCan('offices.view') ||
      officeCan('jobadvertisementpackages.view') ||
      officeCan('advertisementpayments.view') ||
      hasPermission('auditlogs.view') ||
      officeCan('reports.view') ||
      officeCan('commercialadpackages.view') ||
      (user?.role === 'SuperAdmin' && hasPermission('platformsettings.view'))
    const showPersonalGroup = hasPermission('officeuserprofile.view')

    return (
      <>
        {user?.role === 'JobSeeker' && (
          <Link to="/dashboard" className={linkClassName}>
            {t('jobSeekerProfile:dashboardNav')}
          </Link>
        )}
        {user?.role === 'Employer' && (
          <Link to="/employer/dashboard" className={linkClassName}>
            {t('employerProfile:dashboardNav')}
          </Link>
        )}
        {user?.role === 'Advertiser' && (
          <Link to="/advertiser/dashboard" className={linkClassName}>
            {t('advertiserDashboard:dashboardNav')}
          </Link>
        )}
        {user && roleLandingPath(user.role) === '/office/dashboard' && (
          <Link to="/office/dashboard" className={linkClassName}>
            {t('officeDashboard:dashboardNav')}
          </Link>
        )}
        {user?.role === 'SuperAdmin' && (
          <Link to="/super-admin/dashboard" className={linkClassName}>
            {t('superAdmin:dashboardNav')}
          </Link>
        )}

        <Link to="/jobs" className={linkClassName}>
          الوظائف
        </Link>
        {user?.role === 'JobSeeker' && (
          <Link to="/profile" className={linkClassName}>
            {t('jobSeekerProfile:pageTitle')}
          </Link>
        )}
        {user?.role === 'JobSeeker' && (
          <Link to="/my-courses" className={linkClassName}>
            {t('jobSeekerCourses:pageTitle')}
          </Link>
        )}
        {user?.role === 'JobSeeker' && (
          <Link to="/my-languages" className={linkClassName}>
            {t('jobSeekerLanguages:pageTitle')}
          </Link>
        )}
        {user?.role === 'JobSeeker' && (
          <Link to="/my-experiences" className={linkClassName}>
            {t('jobSeekerExperiences:pageTitle')}
          </Link>
        )}
        {user?.role === 'JobSeeker' && hasPermission('jobapplications.viewown') && (
          <Link to="/my-applications" className={linkClassName}>
            {t('jobSeekerApplications:pageTitle')}
          </Link>
        )}
        {user?.role === 'Employer' && hasPermission('employers.viewown') && (
          <Link to="/company-profile" className={linkClassName}>
            {t('employerProfile:pageTitle')}
          </Link>
        )}
        {user?.role === 'Employer' && hasPermission('employers.managestaff') && (
          <Link to="/employer/staff" className={linkClassName}>
            {t('employerStaff:pageTitle')}
          </Link>
        )}
        {user?.role === 'Employer' && hasPermission('jobadvertisements.view') && (
          <Link to="/employer/job-advertisements" className={linkClassName}>
            {t('employerJobAds:pageTitle')}
          </Link>
        )}

        {/* --- Office work queues --- */}
        {showWorkQueuesGroup && <NavGroupLabel>مراجعة الطلبات</NavGroupLabel>}
        {officeCan('jobadvertisements.review') && (
          <Link to="/office/job-advertisements" className={linkClassName}>
            {t('officeJobAdsReview:queueTitle')}
          </Link>
        )}
        {officeCan('commercialads.review') && (
          <Link to="/office/commercial-ads" className={linkClassName}>
            {t('officeCommercialAdsReview:queueTitle')}
          </Link>
        )}
        {officeCan('jobseekers.view') && (
          <Link to="/office/job-seekers" className={linkClassName}>
            {t('officeJobSeekerReview:queueTitle')}
          </Link>
        )}
        {officeCan('jobseekers.view') && (
          <Link to="/office/job-seekers/employed" className={linkClassName}>
            {t('officeEmployedJobSeekers:pageTitle')}
          </Link>
        )}
        {officeCan('employers.view') && (
          <Link to="/office/employers" className={linkClassName}>
            {t('officeEmployerReview:queueTitle')}
          </Link>
        )}
        {officeCan('dataentry.view') && (
          <Link to="/office/data-entry" className={linkClassName}>
            {t('officeDataEntry:pageTitle')}
          </Link>
        )}
        {/* hiringfollowupreports.view is also granted to Employer (own ads, per-application
            read — RBAC_PERMISSIONS.md §3), so this office-only queue link needs the role
            check too, not just the permission: an Employer legitimately has the code but
            not an OfficeId, and /api/office/hiring-follow-ups/due requires one. */}
        {user?.role !== 'Employer' &&
          user?.role !== 'JobSeeker' &&
          officeCan('hiringfollowupreports.view') && (
            <Link to="/office/hiring-follow-ups" className={linkClassName}>
              {t('interviewsAndReports:dueFollowUpsTitle')}
            </Link>
          )}

        {/* --- Communication --- */}
        {showCommunicationGroup && <NavGroupLabel>التواصل</NavGroupLabel>}
        {officeCan('complaints.viewown') && (
          <Link to="/complaints" className={linkClassName}>
            {t('complaints:pageTitle')}
          </Link>
        )}
        {officeCan('complaints.view') && (
          <Link to="/office/complaints" className={linkClassName}>
            {t('officeComplaintReview:queueTitle')}
          </Link>
        )}
        {officeCan('suggestions.viewown') && (
          <Link to="/suggestions" className={linkClassName}>
            {t('suggestions:pageTitle')}
          </Link>
        )}
        {officeCan('suggestions.view') && (
          <Link to="/office/suggestions" className={linkClassName}>
            {t('officeSuggestionsReview:queueTitle')}
          </Link>
        )}

        {/* --- Office administration --- */}
        {showAdminGroup && <NavGroupLabel>إدارة المكتب</NavGroupLabel>}
        {officeCan('officeusers.view') && (
          <Link to="/office/users" className={linkClassName}>
            {t('officeUsers:pageTitle')}
          </Link>
        )}
        {officeCan('offices.view') && (
          <Link to="/office/profile" className={linkClassName}>
            {t('officeProfile:pageTitle')}
          </Link>
        )}
        {officeCan('jobadvertisementpackages.view') && (
          <Link to="/office/job-advertisement-packages" className={linkClassName}>
            {t('officeJobAdPackages:pageTitle')}
          </Link>
        )}
        {officeCan('commercialadpackages.view') && (
          <Link to="/office/commercial-ad-packages" className={linkClassName}>
            {t('officeCommercialAdPackages:pageTitle')}
          </Link>
        )}
        {officeCan('advertisementpayments.view') && (
          <Link to="/office/accounts" className={linkClassName}>
            {t('officeAccounts:pageTitle')}
          </Link>
        )}
        {hasPermission('auditlogs.view') && (
          <Link to="/audit-log" className={linkClassName}>
            {t('auditLog:pageTitle')}
          </Link>
        )}
        {/* 2026-12-10: the office's period report as Excel (مدير الخدمة and أبونا). */}
        {officeCan('reports.view') && (
          <Link to="/office/reports" className={linkClassName}>
            التقارير
          </Link>
        )}
        {/* Platform-wide settings (currencies, advertisement defaults — shared by every office,
            not this office's own data) now also appears as a section inside /office/profile for
            an office member's convenience (OfficeProfilePage), so the standalone link here stays
            SuperAdmin-only — an OfficeAdmin would otherwise see it twice. */}
        {user?.role === 'SuperAdmin' && hasPermission('platformsettings.view') && (
          <Link to="/super-admin/settings" className={linkClassName}>
            {t('platformSettings:nav')}
          </Link>
        )}

        {/* --- Personal --- */}
        {showPersonalGroup && <NavGroupLabel>حسابي</NavGroupLabel>}
        {hasPermission('officeuserprofile.view') && (
          <Link to="/office/my-profile" className={linkClassName}>
            {t('officeUserProfile:pageTitle')}
          </Link>
        )}
        {officeCan('officeuserprofile.view') && (
          <Link to="/office/my-permissions" className={linkClassName}>
            {t('officeUsers:myPermissionsTitle')}
          </Link>
        )}
      </>
    )
  }

  // Welcome text + logout move into the drawer footer below (every screen size now, not just
  // mobile) — the header itself only ever needs the sign-in CTA for an anonymous visitor.
  const sessionControls = isAuthenticated ? null : (
    <Link to="/login" className="shrink-0">
      <Button variant="primary" size="sm">
        {t('auth:loginLink')}
      </Button>
    </Link>
  )

  return (
    <div className="flex min-h-screen flex-col bg-surface">
      <OfficePermissionsSync />
      <EmployerOwnerSync />
      <header
        className={clsx(
          'fixed inset-x-0 top-0 z-30 backdrop-saturate-150',
          'transition-[background-color,backdrop-filter,border-color,box-shadow] duration-300 ease-out',
          overHero
            ? 'border-b border-transparent bg-transparent backdrop-blur-0'
            : 'border-b border-border-primary bg-white/85 shadow-[0_1px_0_0_rgba(0,0,0,0.02)] backdrop-blur-xl',
          menuOpen && 'bg-surface shadow-[0_1px_0_0_rgba(0,0,0,0.02)]',
        )}
      >
        <div className="flex h-16 w-full items-center px-4 sm:px-8 xl:px-16 2xl:px-24">
          {/* Logo (start) · session controls + hamburger (end) — the nav link list itself
           *  always lives in the side drawer, never inline here (see drawerLinkClasses above). */}
          <div className="flex flex-1 items-center">
            <Link to={homeLink} className="shrink-0">
              <TawzeefLogo
                height={28}
                color={overHero ? '#FFFFFF' : '#1A23C3'}
                accentColor="#FFE343"
              />
            </Link>
          </div>

          <div className="flex flex-1 items-center justify-end gap-2">
            {sessionControls}

            {/* شرح الصفحة (2026-12-08): only renders when this screen has help text for this user. */}
            {isAuthenticated && <PageHelpButton onDark={overHero} />}

            {/* Notification bell (when signed in) stays visible next to the toggle, on every
             *  screen size — the welcome text / logout combo moved into the drawer footer. */}
            {isAuthenticated && <NotificationBell />}
            {isAuthenticated && <NewActivityPopup />}

            {/* The drawer itself only exists for a signed-in user (see renderNavLinks' own
             *  comment) — an anonymous visitor gets just the logo and sign-in button above,
             *  no hamburger at all. */}
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
                aria-expanded={menuOpen}
                className={clsx(
                  'flex size-10 shrink-0 items-center justify-center rounded-200 transition-colors duration-150',
                  overHero
                    ? 'text-white hover:bg-white/10'
                    : 'text-content-primary hover:bg-brand-soft',
                )}
              >
                {menuOpen ? <CloseIcon /> : <MenuIcon />}
              </button>
            )}
          </div>
        </div>
      </header>

      {isAuthenticated && (
        <>
          {/* Nav drawer — slides in from the end edge (the left, in RTL) matching the menu icon
           *  position, on every screen size (see drawerLinkClasses above). Backdrop click, Escape,
           *  or a route change all close it. */}
          <div
            aria-hidden={!menuOpen}
            className={clsx(
              'fixed inset-0 z-40 bg-black/40 transition-opacity duration-300',
              menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
            )}
            onClick={() => setMenuOpen(false)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="القائمة"
            className={clsx(
              'fixed inset-y-0 end-0 z-50 flex w-[85%] max-w-[340px] flex-col bg-surface shadow-[0_0_32px_rgba(0,0,0,0.18)]',
              'transition-transform duration-300 ease-out',
              menuOpen
                ? 'translate-x-0'
                : '-translate-x-full rtl:-translate-x-full ltr:translate-x-full',
            )}
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-border-primary px-4">
              <Link to={homeLink} className="shrink-0" onClick={() => setMenuOpen(false)}>
                <TawzeefLogo height={26} color="#1A23C3" accentColor="#FFE343" />
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="إغلاق القائمة"
                className="flex size-10 shrink-0 items-center justify-center rounded-200 text-content-primary transition-colors duration-150 hover:bg-brand-soft"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Profile header — the account's own photo (personal photo / job seeker photo /
             *  company logo), name and role, always first, with the link list below it. Opens the
             *  account's own profile (ownProfilePath, 2026-12-09 — every role that has one). */}
            {user && <ProfileHeader user={user} onNavigate={() => setMenuOpen(false)} profilePath={ownProfilePath} />}

            <div className="flex-1 overflow-y-auto px-4 py-3">
              <nav className="flex flex-col gap-0.5">{renderNavLinks(drawerLinkClasses)}</nav>
            </div>

            <div className="flex shrink-0 flex-col gap-3 border-t border-border-primary px-4 py-3">
              <Button variant="secondary" size="sm" fullWidth onClick={handleLogout}>
                {t('common:logout')}
              </Button>
            </div>
          </div>
        </>
      )}
      {/* `pt-16` offsets the fixed header so page content doesn't hide under it.
       *  Hero sections on HERO_ROUTES use `-mt-16` to extend under it instead. */}
      <main className="flex-1 pt-16">
        <div className="w-full">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

function ProfileHeader({
  user,
  onNavigate,
  profilePath,
}: {
  user: SessionUser
  onNavigate: () => void
  /** The account's own profile page, or null when it has none (company staff, advertiser). */
  profilePath: string | null
}) {
  const content = (
    <>
      <DrawerAvatar user={user} />
      <div className="flex min-w-0 flex-col">
        <p className="truncate text-[16px] font-bold text-content-primary">{user.fullName}</p>
        <p className="text-[13px] font-medium text-brand">{ROLE_LABELS[user.role] ?? user.role}</p>
      </div>
    </>
  )
  const className =
    'flex shrink-0 items-center gap-3 border-b border-border-primary bg-gradient-to-b from-brand-soft/70 to-transparent px-4 py-5'

  if (!profilePath) {
    return <div className={className}>{content}</div>
  }

  return (
    <Link to={profilePath} onClick={onNavigate} className={clsx(className, 'transition-colors duration-150 hover:from-brand-soft')}>
      {content}
    </Link>
  )
}

/** A small heading inside the drawer's link list, separating it into the groups renderNavLinks'
 * own doc comment describes — a thin top border (except visually right after the profile header,
 * where the border would double up) reads as a section break without a heavy divider line. */
function NavGroupLabel({ children }: { children: ReactNode }) {
  return (
    <p className="mt-3 border-t border-border-primary px-3 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-content-secondary/70 first:mt-0 first:border-t-0 first:pt-0">
      {children}
    </p>
  )
}

function AvatarFrame({ children }: { children: ReactNode }) {
  return (
    <div className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-surface text-brand shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
      {children}
    </div>
  )
}

/** Dispatches to the right photo source per role — a job seeker's own uploaded photo (private,
 * fetched as an authenticated blob), an employer's company logo or an office's photo (both public
 * URLs, served straight from `<img src>`), or a generic icon for SuperAdmin (no photo concept). */
function DrawerAvatar({ user }: { user: SessionUser }) {
  switch (user.role) {
    case 'JobSeeker':
      return <JobSeekerAvatar />
    case 'Employer':
      return <EmployerAvatar />
    case 'OfficeAdmin':
    case 'OfficeStaff':
      return <OfficeAvatar officeId={user.officeId} />
    default:
      return (
        <AvatarFrame>
          <ShieldIcon />
        </AvatarFrame>
      )
  }
}

function JobSeekerAvatar() {
  const { data: profile } = useMyJobSeekerProfile()
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!profile?.hasPhoto) {
      setPhotoUrl(null)
      return
    }
    let objectUrl: string | null = null
    let cancelled = false
    void jobSeekerProfileApi.getPhoto().then(({ blob }) => {
      if (cancelled) return
      objectUrl = URL.createObjectURL(blob)
      setPhotoUrl(objectUrl)
    })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [profile?.hasPhoto, profile?.photoVersion])

  return (
    <AvatarFrame>
      {photoUrl ? <img src={photoUrl} alt="" className="size-full object-cover" /> : <PersonIcon />}
    </AvatarFrame>
  )
}

function EmployerAvatar() {
  // me/card, not the full profile: company staff (2026-12-08) can't read the profile.
  const { data: profile } = useMyEmployerCard()
  return (
    <AvatarFrame>
      {profile?.logoUrl ? (
        <img src={`${env.apiBaseUrl}${profile.logoUrl}`} alt="" className="size-full object-cover" />
      ) : (
        <BuildingIcon />
      )}
    </AvatarFrame>
  )
}

/** Prefers the individual's own personal photo (office-user-profile, built 2026-11-29) over the
 * office's shared logo — falls back to the logo, then the generic building icon, exactly in that
 * order, so an office member who hasn't uploaded one yet still sees something familiar. */
function OfficeAvatar({ officeId }: { officeId: string | null }) {
  const { data: offices } = usePublicOffices()
  const { data: myProfile } = useMyOfficeUserProfile()
  const office = offices?.find((o) => o.id === officeId)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!myProfile?.hasPhoto) {
      setPhotoUrl(null)
      return
    }
    let objectUrl: string | null = null
    let cancelled = false
    void officeUserProfileApi.getPhoto().then(({ blob }) => {
      if (cancelled) return
      objectUrl = URL.createObjectURL(blob)
      setPhotoUrl(objectUrl)
    })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [myProfile?.hasPhoto, myProfile?.photoVersion])

  return (
    <AvatarFrame>
      {photoUrl ? (
        <img src={photoUrl} alt="" className="size-full object-cover" />
      ) : office?.logoUrl ? (
        <img src={`${env.apiBaseUrl}${office.logoUrl}`} alt="" className="size-full object-cover" />
      ) : (
        <BuildingIcon />
      )}
    </AvatarFrame>
  )
}

function PersonIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function BuildingIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="4" y="3" width="16" height="18" rx="1" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M8 8h2M14 8h2M8 12h2M14 12h2M8 16h2M14 16h2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ShieldIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
