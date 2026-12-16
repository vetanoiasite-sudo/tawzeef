import { httpClient } from '@/shared/api/httpClient'
import type { CvRead } from '../types/cvReading.types'
import { prepareCvFile } from '../lib/prepareCvFile'

export const cvReadingApi = {
  /** Sign-up wizard — no account yet; the verified email code is the key. */
  forRegistration: async ({ email, otpToken, file }: { email: string; otpToken: string; file: File }) => {
    const form = new FormData()
    form.append('Email', email)
    form.append('OtpToken', otpToken)
    form.append('File', await prepareCvFile(file))
    return httpClient.post<CvRead>('/api/cv-reading/registration', form)
  },
  /** Data entry — the clerk, for a worker. */
  forDataEntry: async (file: File) => {
    const form = new FormData()
    form.append('File', await prepareCvFile(file))
    return httpClient.post<CvRead>('/api/cv-reading/data-entry', form)
  },
}
