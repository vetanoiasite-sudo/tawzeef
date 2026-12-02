export const jobTitleKeys = {
  all: ['jobTitles'] as const,
  options: (categoryId: string) => [...jobTitleKeys.all, 'options', categoryId] as const,
  resolveCategory: (title: string) => [...jobTitleKeys.all, 'resolveCategory', title] as const,
}
