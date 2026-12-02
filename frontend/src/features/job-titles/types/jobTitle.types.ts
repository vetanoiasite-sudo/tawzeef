/** Mirrors backend/src/Tawzeef.Application/Features/JobTitles/JobTitleDtos.cs. */
export type JobTitleCategory = {
  id: string
  name: string
  displayOrder: number
}

export type JobTitleOption = {
  id: string
  categoryId: string
  name: string
  displayOrder: number
}
