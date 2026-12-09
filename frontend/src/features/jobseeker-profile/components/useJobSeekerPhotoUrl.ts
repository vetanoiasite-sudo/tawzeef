import { useEffect, useState } from 'react'
import { jobSeekerProfileApiFor } from '../api/jobSeekerProfile.api'
import { useJobSeekerSubject } from '@/shared/jobSeekerSubject'

/** The private photo as a blob URL — never a public URL. Fetched for the signed-in job seeker, or
 * for the worker an office data-entry user is editing (JobSeekerSubject); re-fetched on every new
 * upload (photoVersion). */
export function useJobSeekerPhotoUrl(hasPhoto: boolean, photoVersion: string | null | undefined): string | null {
  const subject = useJobSeekerSubject()
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!hasPhoto) return
    let cancelled = false
    let objectUrl: string | null = null
    void jobSeekerProfileApiFor(subject).getPhoto().then(({ blob }) => {
      if (cancelled) return
      objectUrl = URL.createObjectURL(blob)
      setPhotoUrl(objectUrl)
    })
    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [hasPhoto, photoVersion, subject])

  // Never show a stale blob URL once the server says there's no photo anymore.
  return hasPhoto ? photoUrl : null
}
