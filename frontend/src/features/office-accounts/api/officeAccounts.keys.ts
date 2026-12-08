import type { AccountsFilter } from '../types/officeAccounts.types'

export const officeAccountsKeys = {
  all: ['officeAccounts'] as const,
  list: (filter: AccountsFilter) => [...officeAccountsKeys.all, 'list', filter] as const,
  summary: (year?: number, month?: number, day?: number) => [...officeAccountsKeys.all, 'summary', year, month, day] as const,
}
