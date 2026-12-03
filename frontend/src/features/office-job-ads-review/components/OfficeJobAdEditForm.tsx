import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { OfficeJobAdDetail, UpdateJobAdPayload } from '../types/officeJobAdsReview.types'
import { Card } from '@/shared/ui/Card'
import { Button } from '@/shared/ui/Button'
import { TextInput, TextArea } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { useGovernorates } from '@/features/governorates'
import { useCities } from '@/features/cities'
import { JobRequirementsSection, JobTermsSection } from '@/features/employer-job-ads'
import { toJobTermsRequest, toJobTermsValue, validateJobTerms, type JobTermsValue } from '@/shared/lib/jobTerms'
import {
  toJobRequirementsRequest,
  toJobRequirementsValue,
  type JobRequirementsValue,
} from '@/shared/lib/jobRequirements'

/** Office-side correction of a job ad's fields — a small local equivalent of the employer's
 * JobAdForm (plain useState, a quick-fix tool), sharing only its JobRequirementsSection. */
export function OfficeJobAdEditForm({
  ad,
  isSubmitting,
  error,
  onSubmit,
  onCancel,
}: {
  ad: OfficeJobAdDetail
  isSubmitting: boolean
  error?: string
  onSubmit: (payload: UpdateJobAdPayload) => void
  onCancel: () => void
}) {
  const { t } = useTranslation(['officeJobAdsReview', 'jobRequirements'])
  const { data: governorates } = useGovernorates()
  const [title, setTitle] = useState(ad.title)
  const [description, setDescription] = useState(ad.description ?? '')
  const [address, setAddress] = useState(ad.address ?? '')
  const [requirements, setRequirements] = useState<JobRequirementsValue>(() => toJobRequirementsValue(ad))
  const [showCategoryError, setShowCategoryError] = useState(false)
  const [governorate, setGovernorate] = useState(ad.governorate ?? '')
  const [city, setCity] = useState(ad.city ?? '')
  const selectedGovernorateId = governorates?.find((g) => g.name === governorate)?.id
  const { data: cities } = useCities(selectedGovernorateId)
  const [salaryMin, setSalaryMin] = useState(ad.salaryMin?.toString() ?? '')
  const [terms, setTerms] = useState<JobTermsValue>(() => toJobTermsValue(ad.terms))
  const [termsError, setTermsError] = useState<string | undefined>()
  const [vacancyCount, setVacancyCount] = useState(ad.vacancyCount.toString())

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!requirements.categoryId) {
      setShowCategoryError(true)
      return
    }
    const termsProblem = validateJobTerms(terms)
    if (termsProblem) {
      setTermsError(t(`jobRequirements:${termsProblem}`))
      return
    }
    setTermsError(undefined)
    onSubmit({
      title: title.trim(),
      description: description.trim() || undefined,
      address: address.trim() || undefined,
      governorate: governorate || undefined,
      city: city || undefined,
      salaryMin: salaryMin ? Number(salaryMin) : undefined,
      vacancyCount: vacancyCount ? Number(vacancyCount) : 1,
      ...toJobRequirementsRequest(requirements),
      terms: toJobTermsRequest(terms, requirements.requiredComputerSkills),
    })
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card className="flex flex-col gap-4">
        <p className="text-sm text-content-secondary">{t('editAdvertisementHint')}</p>

        <TextInput id="editTitle" label={t('titleLabel')} value={title} onChange={(e) => setTitle(e.target.value)} />

        <TextArea
          id="editDescription"
          label={t('descriptionLabel')}
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            id="editGovernorate"
            label={t('governorateLabel')}
            value={governorate}
            onChange={(e) => {
              setGovernorate(e.target.value)
              setCity('')
            }}
          >
            <option value="">—</option>
            {(governorates ?? []).map((g) => (
              <option key={g.id} value={g.name}>
                {g.name}
              </option>
            ))}
          </Select>

          <Select
            id="editCity"
            label={t('columnCity')}
            value={city}
            disabled={!selectedGovernorateId}
            onChange={(e) => setCity(e.target.value)}
          >
            <option value="">—</option>
            {(cities ?? []).map((c) => (
              <option key={c.id} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>

          <TextInput
            id="editAddress"
            label={t('addressLabel')}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />

          <TextInput
            id="editVacancyCount"
            type="number"
            min={1}
            label={t('vacancyCountLabel')}
            value={vacancyCount}
            onChange={(e) => setVacancyCount(e.target.value)}
          />
        </div>

        <JobRequirementsSection
          idPrefix="officeEdit"
          value={requirements}
          onChange={setRequirements}
          categoryError={showCategoryError && !requirements.categoryId ? t('jobRequirements:categoryRequired') : undefined}
        />

        <JobTermsSection
          idPrefix="officeEditTerms"
          value={terms}
          onChange={setTerms}
          salaryMin={salaryMin}
          onSalaryMinChange={setSalaryMin}
          computerSkillsRequired={requirements.requiredComputerSkills}
          error={termsError}
        />

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="flex gap-2">
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting || !title.trim()}
            loading={isSubmitting}
            loadingText="جارِ الحفظ..."
          >
            {t('saveChanges')}
          </Button>
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t('cancel')}
          </Button>
        </div>
      </Card>
    </form>
  )
}
