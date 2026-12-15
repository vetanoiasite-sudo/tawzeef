import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Confirmed 2026-12-15 (UX review, product owner — "يكمّل من مكانه"): the sign-up wizards (job
 * seeker 6 steps, company, advertiser) used to keep everything in page memory only, so a refresh,
 * the browser's back button, or a phone reloading the tab while the camera was open (very common
 * when photographing the ID card) threw the person back to step 1 with a new email code.
 *
 * Now:
 * - everything typed or picked — documents, certificates, languages, courses, experiences — is kept
 *   in this browser (IndexedDB, which can hold the picked files themselves) and restored on reload,
 *   at the same step. The PASSWORD is never stored: the person types it again.
 * - the step is in the address (?step=…), so the browser's back button goes one step back instead
 *   of leaving the page.
 * - the draft is deleted as soon as the account is created, and ignored after 24 hours (the
 *   verified-email token for registration lasts as long — AuthService.RegistrationOtpTokenLifetimeMinutes).
 */

const DB_NAME = 'tawzeef-registration'
const STORE = 'drafts'
const MAX_AGE_MS = 24 * 60 * 60 * 1000

export type RegistrationDraftKey = 'job-seeker' | 'employer' | 'advertiser'

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('indexedDB open failed'))
  })
}

async function withStore<T>(
  mode: IDBTransactionMode,
  run: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const db = await openDb()
  try {
    return await new Promise<T>((resolve, reject) => {
      const request = run(db.transaction(STORE, mode).objectStore(STORE))
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error ?? new Error('indexedDB request failed'))
    })
  } finally {
    db.close()
  }
}

type Stored<T> = { savedAt: number; data: T }

async function loadDraft<T>(key: RegistrationDraftKey): Promise<T | null> {
  const stored = await withStore<Stored<T> | undefined>(
    'readonly',
    (s) => s.get(key) as IDBRequest<Stored<T> | undefined>,
  )
  if (!stored) return null
  if (Date.now() - stored.savedAt > MAX_AGE_MS) {
    await clearRegistrationDraft(key)
    return null
  }
  return stored.data
}

async function saveDraft<T>(key: RegistrationDraftKey, data: T): Promise<void> {
  await withStore('readwrite', (s) => s.put({ savedAt: Date.now(), data } satisfies Stored<T>, key))
}

export async function clearRegistrationDraft(key: RegistrationDraftKey): Promise<void> {
  try {
    await withStore('readwrite', (s) => s.delete(key))
  } catch {
    // Storage unavailable (private mode etc.) — nothing was saved either.
  }
}

/**
 * Restores the saved draft once on mount (`onRestore`), then saves `snapshot` whenever it changes.
 * Until `ready` is true the page should not render its steps (so an empty first render can never
 * overwrite the saved draft). If the browser has no usable storage it simply behaves as before.
 */
export function useRegistrationDraft<T>(
  key: RegistrationDraftKey,
  snapshot: T,
  onRestore: (draft: T) => void,
): { ready: boolean; clear: () => Promise<void> } {
  const [ready, setReady] = useState(false)
  const cleared = useRef(false)
  const onRestoreRef = useRef(onRestore)
  useEffect(() => {
    onRestoreRef.current = onRestore
  })

  useEffect(() => {
    let cancelled = false
    loadDraft<T>(key)
      .then((draft) => {
        if (!cancelled && draft) onRestoreRef.current(draft)
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setReady(true)
      })
    return () => {
      cancelled = true
    }
  }, [key])

  useEffect(() => {
    if (!ready || cleared.current) return
    const timer = setTimeout(() => {
      if (!cleared.current) void saveDraft(key, snapshot).catch(() => undefined)
    }, 250)
    return () => clearTimeout(timer)
  }, [key, ready, snapshot])

  const clear = useCallback(async () => {
    cleared.current = true
    await clearRegistrationDraft(key)
  }, [key])

  return { ready, clear }
}

/**
 * The wizard's current step lives in the address (?step=…): moving forward pushes a history entry,
 * so the browser's back button returns to the previous step instead of leaving the page.
 * `allowed(step)` says whether a step can be shown with what is filled in so far (e.g. nothing after
 * the email code without a verified email); otherwise the first step is shown.
 */
export function useWizardStep<S extends string>(
  steps: readonly S[],
  allowed: (step: S) => boolean,
): [S, (next: S, options?: { replace?: boolean }) => void] {
  const [params, setParams] = useSearchParams()
  const first = steps[0] as S
  const raw = params.get('step')
  const requested = (steps as readonly string[]).includes(raw ?? '') ? (raw as S) : first
  // A step that can't be shown yet falls back to the nearest earlier one that can.
  let current = first
  for (let i = steps.indexOf(requested); i >= 0; i--) {
    const candidate = steps[i] as S
    if (allowed(candidate)) {
      current = candidate
      break
    }
  }

  const setStep = useCallback(
    (next: S, options?: { replace?: boolean }) => {
      setParams(
        (prev) => {
          const updated = new URLSearchParams(prev)
          updated.set('step', next)
          return updated
        },
        { replace: options?.replace ?? false },
      )
    },
    [setParams],
  )

  return [current, setStep]
}

/** A form's values without the password fields — those are never kept in the browser. */
export function withoutPasswords<T extends object>(
  values: T,
): Omit<T, 'password' | 'confirmPassword'> {
  const copy = { ...values } as T & { password?: unknown; confirmPassword?: unknown }
  delete copy.password
  delete copy.confirmPassword
  return copy
}
