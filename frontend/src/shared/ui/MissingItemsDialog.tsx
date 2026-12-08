import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Button } from './Button'

/** "You skipped these — continue anyway?" (2026-12-08): shown before saving a job seeker's data
 * with optional items left empty. Same look as the page-help popup; Escape / backdrop = go back. */
export function MissingItemsDialog({
  title,
  body,
  items,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: {
  title: string
  body: string
  items: string[]
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onCancel: () => void
}) {
  const cancelRef = useRef<HTMLButtonElement>(null)

  // Once per opening: lock the page scroll, focus the safe button, give focus back on close.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    cancelRef.current?.focus()
    return () => {
      document.body.style.overflow = previousOverflow
      opener?.focus()
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onCancel])

  return createPortal(
    <>
      <button type="button" aria-label={cancelLabel} tabIndex={-1} className="fixed inset-0 z-40 cursor-default bg-black/40" onClick={onCancel} />
      <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="missing-items-title"
          aria-describedby="missing-items-body"
          dir="rtl"
          className="pointer-events-auto flex max-h-full w-full max-w-md flex-col gap-4 overflow-y-auto rounded-300 border border-border-primary bg-surface p-5 shadow-[0_0_32px_rgba(0,0,0,0.18)] sm:p-6"
        >
          <div className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-warning/15 text-lg font-black text-warning"
            >
              !
            </span>
            <h2 id="missing-items-title" className="pt-1.5 text-lg font-bold text-content-primary">
              {title}
            </h2>
          </div>
          <p id="missing-items-body" className="text-[15px] leading-7 text-content-secondary">
            {body}
          </p>
          <ul className="flex flex-wrap gap-2">
            {items.map((item) => (
              <li key={item} className="rounded-full bg-surface-muted px-3 py-1 text-sm font-semibold text-content-primary">
                {item}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap justify-end gap-2">
            <Button ref={cancelRef} type="button" variant="secondary" onClick={onCancel}>
              {cancelLabel}
            </Button>
            <Button type="button" variant="primary" onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </div>
        </div>
      </div>
    </>,
    document.body,
  )
}
