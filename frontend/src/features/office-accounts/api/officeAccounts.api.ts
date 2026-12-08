import { httpClient } from '@/shared/api/httpClient'
import type { AccountsFilter, AccountsMonthSummary, AccountsPaymentListItem } from '../types/officeAccounts.types'

export const officeAccountsApi = {
  listPayments: (filter: AccountsFilter) =>
    httpClient.getPaged<AccountsPaymentListItem[]>('/api/office/accounts/payments', {
      year: filter.year,
      month: filter.month,
      day: filter.day,
      employerName: filter.employerName,
      pageIndex: filter.pageIndex,
      pageSize: filter.pageSize,
    }),
  getSummary: (year?: number, month?: number, day?: number) =>
    httpClient.get<AccountsMonthSummary>('/api/office/accounts/summary', { query: { year, month, day } }),
}
