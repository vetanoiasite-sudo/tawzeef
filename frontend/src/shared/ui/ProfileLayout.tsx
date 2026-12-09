import { useRef, type ChangeEvent, type ReactNode } from 'react'
import clsx from 'clsx'

/**
 * 2026-12-09 (product owner: "شكل الصفحة الشخصية وحش" — for every account type): one profile
 * look for the job seeker, the company and office staff. A brand header band with a large
 * photo/logo you can change right there (camera button), the name, the main title in brand
 * colour and quick facts as chips; then labelled cards with an icon each.
 */

export type ProfileIconName =
  | 'person'
  | 'building'
  | 'camera'
  | 'pin'
  | 'briefcase'
  | 'level'
  | 'phone'
  | 'mail'
  | 'files'
  | 'school'
  | 'book'
  | 'globe'
  | 'star'
  | 'id'
  | 'shield'
  | 'text'
  | 'contact'
  | 'link'

const PATHS: Record<ProfileIconName, ReactNode> = {
  person: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-3.3 3.6-6 8-6s8 2.7 8 6" />
    </>
  ),
  building: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="1" />
      <path d="M8 8h2M14 8h2M8 12h2M14 12h2M8 16h2M14 16h2" />
    </>
  ),
  camera: (
    <>
      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  pin: (
    <>
      <path d="M12 22s7-7.5 7-13a7 7 0 1 0-14 0c0 5.5 7 13 7 13Z" />
      <circle cx="12" cy="9" r="2.5" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18" />
    </>
  ),
  level: <path d="M4 20h4v-5h4v-5h4V5h4" />,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  files: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </>
  ),
  school: (
    <>
      <path d="m2 9 10-5 10 5-10 5z" />
      <path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6" />
    </>
  ),
  book: (
    <>
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
      <path d="M4 19V5M8 7h7" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9" />
    </>
  ),
  star: <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" />,
  id: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="11" r="2" />
      <path d="M6 16c.5-1.5 1.6-2 3-2s2.5.5 3 2M15 10h3M15 14h3" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  text: <path d="M4 6h16M4 10h16M4 14h10M4 18h7" />,
  contact: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <circle cx="12" cy="10" r="2.5" />
      <path d="M8 16c.6-1.6 2-2.5 4-2.5s3.4.9 4 2.5" />
    </>
  ),
  link: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </>
  ),
}

export function ProfileIcon({ name, size = 18, className }: { name: ProfileIconName; size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={clsx('shrink-0', className)}
    >
      {PATHS[name]}
    </svg>
  )
}

export type ProfileFact = { icon: ProfileIconName; text: string }

export function ProfileHero({
  avatarUrl,
  avatarShape = 'circle',
  fallbackIcon = 'person',
  name,
  title,
  subtitle,
  facts = [],
  badges,
  actions,
  onPhotoSelected,
  isUploadingPhoto = false,
  photoLabel,
  photoHint,
  photoError,
}: {
  avatarUrl: string | null
  avatarShape?: 'circle' | 'square'
  fallbackIcon?: ProfileIconName
  name: string
  /** The main title under the name (job title, business type, role) — in brand colour. */
  title?: string | null
  /** A quieter second line (legal name, office name). */
  subtitle?: string | null
  facts?: ProfileFact[]
  badges?: ReactNode
  actions?: ReactNode
  /** Shows the camera button on the photo when given. */
  onPhotoSelected?: (file: File) => void
  isUploadingPhoto?: boolean
  /** Accessible name of the camera button ("تغيير الصورة"). */
  photoLabel?: string
  photoHint?: string
  photoError?: string
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const round = avatarShape === 'circle' ? 'rounded-full' : 'rounded-400'

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) onPhotoSelected?.(file)
    e.target.value = ''
  }

  return (
    <section className="overflow-hidden rounded-400 border border-border-primary bg-surface shadow-100">
      <div className="relative h-28 overflow-hidden bg-brand sm:h-36" aria-hidden>
        <div className="absolute -top-16 -left-10 size-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-white/5" />
        <div className="absolute -top-10 right-1/4 size-32 rounded-full bg-brand-active/40" />
      </div>

      <div className="flex flex-col gap-4 px-5 pb-6 sm:flex-row sm:items-end sm:gap-6 sm:px-8">
        <div className="relative -mt-16 shrink-0 self-center sm:-mt-20 sm:self-auto">
          <div
            className={clsx(
              'flex size-32 items-center justify-center overflow-hidden border-4 border-surface bg-brand-soft shadow-200 sm:size-40',
              round,
            )}
          >
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={name}
                className={clsx('size-full', avatarShape === 'circle' ? 'object-cover' : 'bg-surface object-contain p-2')}
              />
            ) : (
              <ProfileIcon name={fallbackIcon} size={56} className="text-brand/60" />
            )}
            {isUploadingPhoto && (
              <div className={clsx('absolute inset-1 flex items-center justify-center bg-black/40', round)}>
                <span className="size-8 animate-spin rounded-full border-4 border-white/40 border-t-white" />
              </div>
            )}
          </div>
          {onPhotoSelected && (
            <>
              <input ref={inputRef} type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" className="hidden" onChange={handleFile} />
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={isUploadingPhoto}
                aria-label={photoLabel}
                title={photoLabel}
                className="absolute bottom-2 left-2 flex size-10 items-center justify-center rounded-full border-2 border-surface bg-brand text-white shadow-100 transition-colors duration-150 hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-60"
              >
                <ProfileIcon name="camera" size={18} />
              </button>
            </>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col items-center gap-2 text-center sm:items-start sm:pt-4 sm:text-start">
          <h1 className="text-2xl font-bold break-words text-content-primary sm:text-3xl">{name}</h1>
          {title && <p className="text-base font-semibold text-brand sm:text-lg">{title}</p>}
          {subtitle && <p className="text-sm text-content-secondary">{subtitle}</p>}
          {(facts.length > 0 || badges) && (
            <div className="mt-1 flex flex-wrap justify-center gap-2 sm:justify-start">
              {facts.map((fact) => (
                <span
                  key={`${fact.icon}-${fact.text}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-sm text-content-secondary"
                >
                  <ProfileIcon name={fact.icon} size={15} className="text-brand" />
                  {fact.text}
                </span>
              ))}
              {badges}
            </div>
          )}
        </div>

        {actions && <div className="flex shrink-0 flex-wrap justify-center gap-2 sm:self-center">{actions}</div>}
      </div>

      {(photoHint || photoError) && (
        <div className="border-t border-border-primary px-5 py-2 text-center sm:px-8 sm:text-start">
          {photoError ? <p className="text-sm text-danger">{photoError}</p> : <p className="text-xs text-content-tertiary">{photoHint}</p>}
        </div>
      )}
    </section>
  )
}

/** A labelled card with an icon — the building block under the hero. */
export function ProfileCard({
  icon,
  title,
  action,
  children,
  className,
}: {
  icon: ProfileIconName
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={clsx('flex flex-col gap-4 rounded-300 border border-border-primary bg-surface p-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2.5 text-base font-bold text-content-primary">
          <span className="flex size-9 items-center justify-center rounded-full bg-brand-soft text-brand">
            <ProfileIcon name={icon} size={18} />
          </span>
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

/** One icon + label + value line (contact details, side facts). */
export function ProfileInfoItem({
  icon,
  label,
  value,
  ltr = false,
  emptyText,
}: {
  icon: ProfileIconName
  label: string
  value: ReactNode
  ltr?: boolean
  emptyText?: string
}) {
  const empty = value === null || value === undefined || (typeof value === 'string' && !value.trim())
  return (
    <div className="flex items-start gap-3">
      <ProfileIcon name={icon} size={18} className="mt-0.5 text-content-tertiary" />
      <div className="flex min-w-0 flex-col">
        <span className="text-xs text-content-tertiary">{label}</span>
        <span className={clsx('text-sm break-words', empty ? 'text-content-tertiary' : 'font-medium text-content-primary')}>
          {empty ? emptyText : ltr ? <bdi dir="ltr">{value}</bdi> : value}
        </span>
      </div>
    </div>
  )
}

/** The page frame: back link + hero full width, then a side column and a main column on desktop. */
export function ProfilePage({ top, hero, side, children }: { top?: ReactNode; hero: ReactNode; side?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      {top}
      {hero}
      {side ? (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
          <aside className="flex flex-col gap-6 lg:sticky lg:top-24">{side}</aside>
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-2">{children}</div>
        </div>
      ) : (
        <div className="flex flex-col gap-6">{children}</div>
      )}
    </div>
  )
}
