import { create } from 'zustand'

export type ToastVariant = 'success' | 'error'

export type ToastItem = {
  id: string
  message: string
  variant: ToastVariant
}

const AUTO_DISMISS_MS = 3500

type ToastState = {
  toasts: ToastItem[]
  show: (message: string, variant?: ToastVariant) => void
  dismiss: (id: string) => void
}

// Confirmed 2026-11-29: a project-wide replacement for the "تم الحفظ" text every save form used
// to render inline and leave sitting there (sometimes cleared after a timeout, sometimes not,
// never consistent) — one shared floating toast instead, same convention everywhere. A plain
// Zustand store (not React context) so `useToast()` below works from any component tree without
// a provider wrapper, mirroring `useSessionStore`'s own pattern in this app.
export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  show: (message, variant = 'success') => {
    const id = crypto.randomUUID()
    set((state) => ({ toasts: [...state.toasts, { id, message, variant }] }))
    setTimeout(() => get().dismiss(id), AUTO_DISMISS_MS)
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}))
