import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { JobCard } from '../components/JobCard'
import { useJobSearch } from '../api/publicJobs.queries'
import { WORK_SHIFTS, type WorkShiftCode } from '@/shared/lib/jobTerms'
import { useJobCategories } from '@/features/job-categories'
import { useGovernorates } from '@/features/governorates'
import { useCities } from '@/features/cities'
import { CommercialAdSlot } from '@/features/commercial-ads'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { PageHeader } from '@/shared/ui/PageHeader'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { Card } from '@/shared/ui/Card'
import { SearchIcon } from '@/shared/ui/icons'
import { EmptyState } from '@/shared/ui/EmptyState'
import { LoadingState } from '@/shared/ui/LoadingState'
import { Pagination } from '@/shared/ui/Pagination'

const PAGE_SIZE = 20

export default function JobListPage() {
  const { t } = useTranslation(['publicJobs', 'jobRequirements'])
  // Pre-filled from the URL (e.g. a "browse by category/city" tile on the home page linking to
  // /jobs?category=... or /jobs?city=...) — read once on mount, same as every other filter here.
  const [searchParams] = useSearchParams()
  const [keyword, setKeyword] = useState(searchParams.get('keyword') ?? '')
  const [governorate, setGovernorate] = useState(searchParams.get('governorate') ?? '')
  const [city, setCity] = useState(searchParams.get('city') ?? '')
  const [category, setCategory] = useState(searchParams.get('category') ?? '')
  const [employerName, setEmployerName] = useState('')
  // 2026-12-03: the shift filter replaces the removed employment type.
  const [workShift, setWorkShift] = useState<WorkShiftCode | ''>('')
  const [pageIndex, setPageIndex] = useState(0)
  // 2026-12-15 (UX review): on a phone the five filters pushed the first job far down the page.
  // Below the desktop layout they sit behind a "فلترة" button; the keyword search stays visible.
  const [filtersOpen, setFiltersOpen] = useState(false)
  const activeFilters = [governorate, city, category, employerName, workShift].filter(
    Boolean,
  ).length

  /* Debounced: the DB must not get a request per keystroke. The query only fires once the
   * user stops typing for 400ms (useDebouncedValue), not on every onChange. City/Category are
   * selects (discrete choices, not typed), so they fire their own filter change immediately. */
  const debouncedKeyword = useDebouncedValue(keyword, 400)
  const debouncedEmployerName = useDebouncedValue(employerName, 400)

  const { data: categories } = useJobCategories()
  const { data: governorates } = useGovernorates()
  const selectedGovernorateId = governorates?.find((g) => g.name === governorate)?.id
  const { data: cities } = useCities(selectedGovernorateId)

  const { data, isLoading } = useJobSearch({
    keyword: debouncedKeyword.trim() || undefined,
    governorate: governorate || undefined,
    city: city || undefined,
    category: category || undefined,
    employerName: debouncedEmployerName.trim() || undefined,
    workShift: workShift || undefined,
    pageIndex,
    pageSize: PAGE_SIZE,
  })

  return (
    <div className="flex flex-col gap-6 px-4 py-8 sm:px-6">
      <PageHeader title={t('pageTitle')} />

      <CommercialAdSlot placement="JobsSection" />

      <div className="flex flex-col gap-6 lg:flex-row">
        <Card className="flex h-fit flex-col gap-4 lg:w-72 lg:shrink-0">
          {/* The keyword field is the actual "search" — a leading search icon plus a distinct
           *  border/background mark it as the primary control, not just another form field, so
           *  it reads unmistakably as search even though results update live (no submit button). */}
          <TextInput
            label={t('searchAction')}
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value)
              setPageIndex(0)
            }}
            placeholder={t('searchPlaceholder')}
            startIcon={<SearchIcon />}
            className="border-brand/30 bg-brand-soft/40 focus:border-brand"
          />
          <button
            type="button"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            aria-controls="job-filters"
            className="flex min-h-11 items-center justify-between rounded-200 border border-surface-muted px-4 text-sm font-semibold text-text hover:bg-surface-muted lg:hidden"
          >
            <span>
              {t('filtersToggle')}
              {activeFilters > 0 && (
                <span className="ms-2 rounded-full bg-brand px-2 py-0.5 text-xs text-white">
                  {activeFilters}
                </span>
              )}
            </span>
            <span aria-hidden="true">{filtersOpen ? '▴' : '▾'}</span>
          </button>
          <div
            id="job-filters"
            className={filtersOpen ? 'flex flex-col gap-4' : 'hidden flex-col gap-4 lg:flex'}
          >
            {/* Governorates come from the real Governorates table (api/governorates), the city
             *  select cascades on it from the real Cities table (api/cities) — confirmed 2026-12-02:
             *  previously "city" here was (confusingly) populated from the governorate list itself. */}
            <Select
              label={t('governoratePlaceholder')}
              value={governorate}
              onChange={(e) => {
                setGovernorate(e.target.value)
                setCity('')
                setPageIndex(0)
              }}
            >
              <option value="">{t('governorateAll')}</option>
              {(governorates ?? []).map((g) => (
                <option key={g.id} value={g.name}>
                  {g.name}
                </option>
              ))}
            </Select>
            <Select
              label={t('cityPlaceholder')}
              value={city}
              disabled={!selectedGovernorateId}
              onChange={(e) => {
                setCity(e.target.value)
                setPageIndex(0)
              }}
            >
              <option value="">{t('cityAll')}</option>
              {(cities ?? []).map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </Select>
            {/* Real office-managed categories now (JobCategory), not free text — a typed value
             *  could never match since a Published ad's category is always office-assigned. */}
            <Select
              label={t('categoryPlaceholder')}
              value={category}
              onChange={(e) => {
                setCategory(e.target.value)
                setPageIndex(0)
              }}
            >
              <option value="">{t('categoryPlaceholder')}</option>
              {categories?.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </Select>
            <TextInput
              label={t('employerFilterLabel')}
              value={employerName}
              onChange={(e) => {
                setEmployerName(e.target.value)
                setPageIndex(0)
              }}
              placeholder={t('employerFilterLabel')}
            />
            <Select
              label={t('workShiftAll')}
              value={workShift}
              onChange={(e) => {
                setWorkShift(e.target.value as WorkShiftCode | '')
                setPageIndex(0)
              }}
            >
              <option value="">{t('workShiftAll')}</option>
              {WORK_SHIFTS.map((shift) => (
                <option key={shift} value={shift}>
                  {t(`jobRequirements:terms.shift.${shift}`)}
                </option>
              ))}
            </Select>
          </div>
        </Card>

        <div className="flex flex-1 flex-col gap-4">
          {isLoading && <LoadingState />}

          {!isLoading && data && data.items.length === 0 && (
            <EmptyState message={t('emptyResults')} />
          )}

          {!isLoading && data && data.items.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {data.items.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          )}

          {data && (
            <Pagination
              pageIndex={pageIndex}
              totalPages={data.pagination.totalPages}
              onChange={setPageIndex}
            />
          )}
        </div>
      </div>
    </div>
  )
}
