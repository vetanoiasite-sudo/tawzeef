import { httpClient } from '@/shared/api/httpClient'
import type {
  OfficeUserProfile,
  UpdateOfficeUserProfilePayload,
} from '../types/officeUserProfile.types'

export const officeUserProfileApi = {
  getMyProfile: () => httpClient.get<OfficeUserProfile>('/api/office-users/me'),
  updateMyProfile: (payload: UpdateOfficeUserProfilePayload) =>
    httpClient.put<OfficeUserProfile>('/api/office-users/me', payload),
  uploadPhoto: (file: File) => {
    const form = new FormData()
    form.append('File', file)
    return httpClient.post<OfficeUserProfile>('/api/office-users/me/photo', form)
  },
  getPhoto: () => httpClient.getBlob('/api/office-users/me/photo'),
}
