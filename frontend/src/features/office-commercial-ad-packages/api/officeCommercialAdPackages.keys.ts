export const officeCommercialAdPackagesKeys = {
  all: ['officeCommercialAdPackages'] as const,
  list: () => [...officeCommercialAdPackagesKeys.all, 'list'] as const,
}
