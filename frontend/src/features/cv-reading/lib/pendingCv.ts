import type { CvRead } from '../types/cvReading.types'

/** Data entry reads a CV while creating a worker (to fill the mobile); the same reading then fills
 * the worker's profile form, without spending a second OCR call. Memory only, by worker id. */
const pending = new Map<string, CvRead>()

export const pendingCv = {
  keep: (workerId: string, cv: CvRead) => pending.set(workerId, cv),
  peek: (workerId: string) => pending.get(workerId) ?? null,
  drop: (workerId: string) => pending.delete(workerId),
}
