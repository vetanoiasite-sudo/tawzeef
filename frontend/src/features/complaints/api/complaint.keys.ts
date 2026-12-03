export const complaintKeys = {
  subjects: ['complaints', 'subjects'] as const,
  mine: (pageIndex: number, pageSize: number) =>
    ['complaints', 'mine', pageIndex, pageSize] as const,
}
