import { useToastStore } from './toastStore'

/** `const toast = useToast(); toast.success('تم الحفظ')` — call from a mutation's `onSuccess`,
 * not from a `useEffect` watching `isSuccess` (that pattern is exactly what led to the
 * inconsistent "stays green / doesn't clear" behavior this replaces — a toast is a one-shot
 * event, not a value to synchronize against). */
export function useToast() {
  const show = useToastStore((s) => s.show)
  return {
    success: (message: string) => show(message, 'success'),
    error: (message: string) => show(message, 'error'),
  }
}
