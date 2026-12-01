export const citiesKeys = {
  all: ['cities'] as const,
  list: (governorateId: string) => [...citiesKeys.all, 'list', governorateId] as const,
}
