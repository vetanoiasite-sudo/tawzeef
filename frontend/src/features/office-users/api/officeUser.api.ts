import { httpClient } from '@/shared/api/httpClient'
import type {
  InviteOfficeUserPayload,
  MyOfficePermissions,
  OfficePermissionCatalogue,
  OfficeUser,
} from '../types/officeUser.types'

export const officeUserApi = {
  invite: (payload: InviteOfficeUserPayload) =>
    httpClient.post<null>('/api/office-users/invite', payload),
  list: () => httpClient.get<OfficeUser[]>('/api/office-users'),
  catalogue: () => httpClient.get<OfficePermissionCatalogue>('/api/office-users/catalogue'),
  myPermissions: () => httpClient.get<MyOfficePermissions>('/api/office-users/me/permissions'),
  updatePermissions: ({
    membershipId,
    templateCodes,
    permissionCodes,
  }: {
    membershipId: string
    templateCodes: string[]
    permissionCodes: string[]
  }) =>
    httpClient.put<OfficeUser>(`/api/office-users/${membershipId}/permissions`, {
      templateCodes,
      permissionCodes,
    }),
  deactivate: (membershipId: string) =>
    httpClient.delete<null>(`/api/office-users/${membershipId}`),
}
