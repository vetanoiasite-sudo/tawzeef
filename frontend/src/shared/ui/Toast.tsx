import { useEffect, useState } from 'react'
import clsx from 'clsx'
import { useToastStore, type ToastItem } from './toastStore'

/** Mounted once, at the app root (AppProviders) — every `useToast()` call anywhere in the app
 * renders here. Fixed bottom-center (RTL-neutral — no start/end ambiguity to get wrong), stacking
 * upward, auto-dismissing (toastStore) with a manual close button too. `role="status"` +
 * `aria-live="polite"`: a save confirmation is exactly the "non-critical, don't interrupt"
 * case that calls for — never `role="alert"`, which is for errors demanding immediate attention. */
export function ToastViewport() {
  const toasts = useToastStore((s) => s.toasts)
  const dismiss = useToastStore((s) => s.dismiss)

  if (toasts.length === 0) return null

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4"
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onDismiss={() => dismiss(toast.id)} />
      ))}
    </div>
  )
}

function ToastCard({ toast, onDismiss }: { toast: ToastItem; onDismiss: () => void }) {
  // Mount already-visible-next-frame, so the transition still plays on enter (same technique
  // Reveal.tsx uses: start from the hidden state, flip to visible right after mount).
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  const isError = toast.variant === 'error'

  return (
    <div
      className={clsx(
        'pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-200 border bg-white px-4 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.12)]',
        'transition-[opacity,transform] duration-300 ease-out',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
        isError ? 'border-danger/20' : 'border-success/20',
      )}
    >
      {isError ? <ErrorIcon /> : <SuccessIcon />}
      <p className="text-[14px] font-bold text-content-primary">{toast.message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="إغلاق"
        className="ms-1 flex size-6 shrink-0 items-center justify-center rounded-full text-content-secondary transition-colors duration-150 hover:bg-surface-muted"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
          <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}

function SuccessIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-success">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 12.5l2.5 2.5L16 9.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function ErrorIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden className="shrink-0 text-danger">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 7.5v6M12 16.5h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}
