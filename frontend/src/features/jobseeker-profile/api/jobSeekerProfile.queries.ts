import { useMemo } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useJobSeekerSubject } from '@/shared/jobSeekerSubject'
import { jobSeekerProfileApiFor } from './jobSeekerProfile.api'
import { jobSeekerProfileKeys } from './jobSeekerProfile.keys'

/** The api + cache keys for whichever profile this part of the page works on (JobSeekerSubject). */
function useProfileSubject() {
  const subject = useJobSeekerSubject()
  const api = useMemo(() => jobSeekerProfileApiFor(subject), [subject])
  return { api, scope: subject.keyScope }
}

export function useMyJobSeekerProfile() {
  const { api, scope } = useProfileSubject()
  return useQuery({
    queryKey: jobSeekerProfileKeys.myProfile(scope),
    queryFn: api.getMyProfile,
  })
}

export function useUpdateMyJobSeekerProfile() {
  const queryClient = useQueryClient()
  const { api, scope } = useProfileSubject()
  return useMutation({
    mutationFn: api.updateMyProfile,
    onSuccess: (data) => {
      queryClient.setQueryData(jobSeekerProfileKeys.myProfile(scope), data)
      // An edit reverts any Approved office application back to UnderReview (shared documents).
      void queryClient.invalidateQueries({ queryKey: jobSeekerProfileKeys.myOffices(scope) })
    },
  })
}

export function useUpdateDesiredCategory() {
  const queryClient = useQueryClient()
  const { api, scope } = useProfileSubject()
  return useMutation({
    mutationFn: api.updateDesiredCategory,
    onSuccess: (data) => queryClient.setQueryData(jobSeekerProfileKeys.myProfile(scope), data),
  })
}

export function useUploadJobSeekerDocument() {
  const queryClient = useQueryClient()
  const { api, scope } = useProfileSubject()
  return useMutation({
    mutationFn: api.uploadDocument,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: jobSeekerProfileKeys.myProfile(scope) })
      void queryClient.invalidateQueries({ queryKey: jobSeekerProfileKeys.myOffices(scope) })
    },
  })
}

export function useSubmitJobSeekerProfileForReview() {
  const queryClient = useQueryClient()
  const { api, scope } = useProfileSubject()
  return useMutation({
    mutationFn: api.submitForReview,
    onSuccess: (data) => {
      queryClient.setQueryData(jobSeekerProfileKeys.myProfile(scope), data)
      void queryClient.invalidateQueries({ queryKey: jobSeekerProfileKeys.myOffices(scope) })
    },
  })
}

export function useUploadJobSeekerPhoto() {
  const queryClient = useQueryClient()
  const { api, scope } = useProfileSubject()
  return useMutation({
    mutationFn: api.uploadPhoto,
    onSuccess: (data) => queryClient.setQueryData(jobSeekerProfileKeys.myProfile(scope), data),
  })
}

export function useMyJobSeekerOffices() {
  const { api, scope } = useProfileSubject()
  return useQuery({
    queryKey: jobSeekerProfileKeys.myOffices(scope),
    queryFn: api.getMyOffices,
  })
}

export function useSubmitJobSeekerOffices() {
  const queryClient = useQueryClient()
  const { api, scope } = useProfileSubject()
  return useMutation({
    mutationFn: api.submitToOffices,
    onSuccess: (data) => queryClient.setQueryData(jobSeekerProfileKeys.myOffices(scope), data),
  })
}
