import { useTranslation } from 'react-i18next'
import type { JobSeekerLanguage } from '../types/jobSeekerLanguage.types'
import { languageDisplayName } from '../utils/languageDisplayName'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'

export function LanguageCard({
  language,
  isDeleting,
  onEdit,
  onDelete,
}: {
  language: JobSeekerLanguage
  isDeleting: boolean
  onEdit: () => void
  onDelete: () => void
}) {
  const { t } = useTranslation('jobSeekerLanguages')

  return (
    <Card className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium text-text">{languageDisplayName(language, t)}</span>
        <div className="flex shrink-0 gap-2">
          <Button variant="secondary" onClick={onEdit}>
            {t('edit')}
          </Button>
          <Button variant="danger" disabled={isDeleting} onClick={onDelete}>
            {t('delete')}
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-1 text-sm text-text-muted sm:grid-cols-4">
        <span>
          {t('readingLevelLabel')}: {t(`level.${language.readingLevel}`)}
        </span>
        <span>
          {t('writingLevelLabel')}: {t(`level.${language.writingLevel}`)}
        </span>
        <span>
          {t('listeningLevelLabel')}: {t(`level.${language.listeningLevel}`)}
        </span>
        <span>
          {t('speakingLevelLabel')}: {t(`level.${language.speakingLevel}`)}
        </span>
      </div>
    </Card>
  )
}
