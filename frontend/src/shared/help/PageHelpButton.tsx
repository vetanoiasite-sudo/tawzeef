import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { Button } from '@/shared/ui/Button'
import type { PageHelpText } from './pageHelp'
import { usePageHelp } from './usePageHelp'

/** شرح الصفحة (2026-12-08): a round "؟" button in the header that opens a short, plain-language
 * explanation of the current screen — what it is for and what to do here. */
export function PageHelpButton({ onDark = false }: { onDark?: boolean }) {
  const help = usePageHelp()
  const { pathname } = useLocation()
  // Remembers which screen the popup was opened on, so moving to another screen closes it.
  const [openOn, setOpenOn] = useState<string | null>(null)
  const open = openOn === pathname

  if (!help) return null

  return (
    <>
      <button
        type="button"
        onClick={() => setOpenOn(pathname)}
        aria-label="شرح الصفحة دي"
        title="شرح الصفحة دي"
        aria-haspopup="dialog"
        className={
          onDark
            ? 'inline-flex size-9 shrink-0 items-center justify-center rounded-full text-white transition-colors duration-150 hover:bg-white/10'
            : 'inline-flex size-9 shrink-0 items-center justify-center rounded-full text-brand transition-colors duration-150 hover:bg-brand-soft'
        }
      >
        <span
          aria-hidden="true"
          className="flex size-6 items-center justify-center rounded-full border-2 border-current text-sm font-black leading-none"
        >
          {/* 2026-12-15 (UX review): was "!", which reads as a warning; "؟" reads as help. */}
          ؟
        </span>
      </button>
      {open && <PageHelpDialog help={help} onClose={() => setOpenOn(null)} />}
    </>
  )
}

function PageHelpDialog({ help, onClose }: { help: PageHelpText; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)

  // Once per opening: lock the page scroll, focus the safe button, give focus back on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      opener?.focus()
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return createPortal(
    <>
      <button type="button" aria-label="إغلاق" tabIndex={-1} className="fixed inset-0 z-40 cursor-default bg-black/40" onClick={onClose} />
      <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="page-help-title"
          dir="rtl"
          className="pointer-events-auto flex max-h-full w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-300 border border-border-primary bg-surface p-5 shadow-[0_0_32px_rgba(0,0,0,0.18)] sm:p-6"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-lg font-black text-brand"
            >
              !
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-xs font-semibold text-content-tertiary">إزاي تستخدم الصفحة دي؟</p>
              <h2 id="page-help-title" className="text-lg font-bold text-content-primary">
                {help.title}
              </h2>
            </div>
          </div>

          <ol className="flex flex-col gap-3">
            {help.points.map((point, i) => (
              <li key={i} className="flex gap-3 text-[15px] leading-7 text-content-primary">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-surface-muted text-xs font-bold text-content-secondary"
                >
                  {i + 1}
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ol>

          <Button ref={closeRef} type="button" variant="primary" className="self-end" onClick={onClose}>
            تمام، فهمت
          </Button>
        </div>
      </div>
    </>,
    document.body,
  )
}
