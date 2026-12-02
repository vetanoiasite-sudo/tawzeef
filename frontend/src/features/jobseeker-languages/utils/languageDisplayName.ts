/** The fixed list's Arabic label, or the job seeker's own typed name for 'Other'. */
export function languageDisplayName(
  language: { languageCode: string; otherLanguageName: string | null },
  t: (key: string) => string,
): string {
  if (language.languageCode === 'Other' && language.otherLanguageName) return language.otherLanguageName
  return t(`jobRequirements:language.${language.languageCode}`)
}
