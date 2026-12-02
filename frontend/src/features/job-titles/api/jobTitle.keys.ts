export const jobTitleKeys = {
  all: ['jobTitles'] as const,
  categories: () => [...jobTitleKeys.all, 'categories'] as const,
  options: (categoryId: string) => [...jobTitleKeys.all, 'options', categoryId] as const,
}
