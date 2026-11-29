import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { officeUserProfileApi } from './officeUserProfile.api'
import { officeUserProfileKeys } from './officeUserProfile.keys'

export function useMyOfficeUserProfile() {
  return useQuery({
    queryKey: officeUserProfileKeys.myProfile(),
    queryFn: officeUserProfileApi.getMyProfile,
  })
}

export function useUpdateMyOfficeUserProfile() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: officeUserProfileApi.updateMyProfile,
    onSuccess: (data) => queryClient.setQueryData(officeUserProfileKeys.myProfile(), data),
  })
}

export function useUploadOfficeUserPhoto() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: officeUserProfileApi.uploadPhoto,
    onSuccess: (data) => queryClient.setQueryData(officeUserProfileKeys.myProfile(), data),
  })
}
