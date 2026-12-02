export const jobTitleKeys = {
  all: ['jobTitles'] as const,
  options: (categoryId: string) => [...jobTitleKeys.all, 'options', categoryId] as const,
}
