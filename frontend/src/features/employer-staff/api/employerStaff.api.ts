import { httpClient } from '@/shared/api/httpClient'
import type { EmployerActivity, EmployerStaffList } from '../types/employerStaff.types'

export const employerStaffApi = {
  list: () => httpClient.get<EmployerStaffList>('/api/employers/me/staff'),
  invite: (payload: { fullName: string; email: string }) => httpClient.post<null>('/api/employers/me/staff', payload),
  remove: (id: string) => httpClient.delete<null>(`/api/employers/me/staff/${id}`),
  activity: () => httpClient.get<EmployerActivity[]>('/api/employers/me/activity', { query: { take: 200 } }),
}
