import { useEffect } from 'react'
import { matchPath, useLocation } from 'react-router-dom'
import { PAGE_HELP } from './pageHelp'

/** The site name from index.html, kept as the suffix of every tab title. */
const SITE_NAME = typeof document !== 'undefined' ? document.title : ''

/** Screens with no "شرح الصفحة" entry (visitors' pages, sign-up, login, advertiser, super admin). */
const EXTRA_TITLES: { path: string; title: string }[] = [
  { path: '/login', title: 'تسجيل الدخول' },
  { path: '/register/job-seeker', title: 'تسجيل باحث عن عمل' },
  { path: '/register/employer', title: 'تسجيل صاحب عمل' },
  { path: '/register/advertiser', title: 'تسجيل معلن' },
  { path: '/forgot-password', title: 'نسيت كلمة المرور' },
  { path: '/accept-invite', title: 'قبول الدعوة' },
  { path: '/accept-employer-invite', title: 'قبول الدعوة' },
  { path: '/terms', title: 'الشروط والأحكام' },
  { path: '/jobs', title: 'الوظايف' },
  { path: '/jobs/:id', title: 'تفاصيل الوظيفة' },
  { path: '/companies', title: 'الشركات المتعاونة' },
  { path: '/companies/:id', title: 'بيانات الشركة' },
  { path: '/forbidden', title: 'مش مسموح' },
  // Advertiser and super-admin screens have no "شرح الصفحة" entry either.
  { path: '/advertiser/dashboard', title: 'إعلاناتي التجارية' },
  { path: '/advertiser/commercial-ads/new', title: 'إعلان جديد' },
  { path: '/advertiser/commercial-ads/:id', title: 'تفاصيل الإعلان' },
  { path: '/super-admin/dashboard', title: 'لوحة الإدارة' },
  { path: '/super-admin/offices', title: 'مكاتب التوظيف' },
  { path: '/super-admin/settings', title: 'إعدادات المنصة' },
]

// Static paths first, so "/office/job-seekers/employed" never resolves to ".../:id".
const ENTRIES = [
  ...EXTRA_TITLES,
  ...PAGE_HELP.map((e) => ({ path: e.path, title: Object.values(e.texts).find(Boolean)?.title ?? '' })),
].sort((a, b) => (a.path.match(/:/g)?.length ?? 0) - (b.path.match(/:/g)?.length ?? 0))

/** 2026-12-15 (UX review): every tab used to read the same "Tawzeef — توظيف", so several open
 * tabs (an office employee's usual day) couldn't be told apart. Now "<screen> — <site>"; the
 * home page and unknown screens keep the plain site name. */
export function useDocumentTitle() {
  const { pathname } = useLocation()
  useEffect(() => {
    const title = pathname === '/' ? '' : ENTRIES.find((e) => matchPath({ path: e.path, end: true }, pathname))?.title
    document.title = title ? `${title} — ${SITE_NAME}` : SITE_NAME
  }, [pathname])
}
