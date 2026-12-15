import { useRef, useState, type ChangeEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { TextInput } from '@/shared/ui/TextInput'
import { Select } from '@/shared/ui/Select'
import { Button } from '@/shared/ui/Button'
import { useActiveCommercialAdPackages } from '../api/advertiserDashboard.queries'
import type { AdvertiserOfficeStatus } from '../types/advertiserDashboard.types'

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png']
/** 2026-12-15 (product owner): same minimum the server enforces (ImageDimensions.cs). Checked here
 * too so the advertiser hears it the moment they pick the file, not after submitting. */
const MIN_WIDTH = 800
const MIN_HEIGHT = 250

function readImageSize(file: File): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight })
      URL.revokeObjectURL(url)
    }
    img.onerror = () => {
      resolve(null)
      URL.revokeObjectURL(url)
    }
    img.src = url
  })
}

export function CommercialAdForm({
  offices,
  isSubmitting,
  error,
  onSubmit,
}: {
  /** Already filtered to the advertiser's own Approved offices by the caller. */
  offices: AdvertiserOfficeStatus[]
  isSubmitting: boolean
  error?: string
  onSubmit: (values: {
    officeId: string
    commercialAdPackageId: string
    title: string
    clickThroughUrl: string
    image: File
  }) => void
}) {
  const { t } = useTranslation('advertiserDashboard')
  const [officeId, setOfficeId] = useState(offices[0]?.officeId ?? '')
  const [packageId, setPackageId] = useState('')
  const [title, setTitle] = useState('')
  const [clickThroughUrl, setClickThroughUrl] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [imageError, setImageError] = useState<string | undefined>(undefined)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError(t('imageTypeError'))
      return
    }
    void readImageSize(file).then((size) => {
      if (size && (size.width < MIN_WIDTH || size.height < MIN_HEIGHT)) {
        setImageError(
          `الصورة صغيرة (${size.width}×${size.height}). أقل مقاس للإعلان ${MIN_WIDTH}×${MIN_HEIGHT} بكسل عشان تبان واضحة.`,
        )
        return
      }
      setImageError(undefined)
      setImage(file)
      setPreviewUrl(URL.createObjectURL(file))
    })
  }

  const effectiveOfficeId = officeId || offices[0]?.officeId || ''
  const { data: packages } = useActiveCommercialAdPackages(effectiveOfficeId)
  const activePackages = packages ?? []
  // Falls back to the first active package, computed at render time rather than synced via an
  // effect — same pattern PaymentConfirmForm (office-job-ads-review) uses for its own package Select.
  const effectivePackageId = packageId || activePackages[0]?.id || ''
  const selectedPackage = activePackages.find((p) => p.id === effectivePackageId)

  const isValid =
    effectiveOfficeId.length > 0 &&
    effectivePackageId.length > 0 &&
    title.trim().length > 0 &&
    image !== null

  return (
    <div className="flex flex-col gap-4">
      <Select
        id="officeId"
        label={t('officeLabel')}
        value={effectiveOfficeId}
        onChange={(e) => {
          setOfficeId(e.target.value)
          setPackageId('')
        }}
      >
        {offices.map((office) => (
          <option key={office.officeId} value={office.officeId}>
            {office.officeName}
          </option>
        ))}
      </Select>

      {activePackages.length === 0 ? (
        <p className="text-sm text-danger">{t('noActivePackages')}</p>
      ) : (
        <div className="flex flex-col gap-2">
          <Select
            id="packageId"
            label={t('packageLabel')}
            value={effectivePackageId}
            onChange={(e) => setPackageId(e.target.value)}
          >
            {activePackages.map((pkg) => (
              <option key={pkg.id} value={pkg.id}>
                {pkg.name} — {pkg.price} {pkg.currency}{' '}
                {t('packagePriceSuffix', { days: pkg.durationDays })}
              </option>
            ))}
          </Select>
          {selectedPackage && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-text-muted">
              <span>{t('packageShowsIn')}</span>
              {selectedPackage.placements.map((placement) => (
                <span
                  key={placement}
                  className="inline-flex items-center rounded-full bg-brand-soft px-2.5 py-1 font-medium text-brand"
                >
                  {t(`placement.${placement}`)}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <TextInput
        id="title"
        type="text"
        label={t('titleLabel')}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <TextInput
        id="clickThroughUrl"
        type="url"
        dir="ltr"
        placeholder="https://..."
        label={t('clickThroughUrlLabel')}
        value={clickThroughUrl}
        onChange={(e) => setClickThroughUrl(e.target.value)}
      />

      <div className="flex flex-col gap-1.5">
        <span className="text-[14px] font-bold text-content-primary">{t('imageLabel')}</span>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png"
          className="hidden"
          onChange={handleFileChange}
        />
        <Button
          type="button"
          variant="secondary"
          className="self-start"
          onClick={() => fileInputRef.current?.click()}
        >
          {image ? t('replaceImage') : t('uploadImage')}
        </Button>
        <p className="text-xs text-content-tertiary">
          أقل مقاس {MIN_WIDTH}×{MIN_HEIGHT} بكسل، والأحسن صورة عريضة (زي 1600×500).
        </p>
        {imageError && <p className="text-sm text-danger">{imageError}</p>}
        {previewUrl && (
          <div className="mt-2 aspect-[16/5] w-full max-w-sm overflow-hidden rounded-200 bg-surface-muted">
            <img src={previewUrl} alt="" className="size-full object-cover" />
          </div>
        )}
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      <Button
        variant="primary"
        disabled={isSubmitting || !isValid}
        loading={isSubmitting}
        loadingText="جارِ الحفظ..."
        onClick={() =>
          image &&
          onSubmit({
            officeId: effectiveOfficeId,
            commercialAdPackageId: effectivePackageId,
            title: title.trim(),
            clickThroughUrl: clickThroughUrl.trim(),
            image,
          })
        }
      >
        {t('saveDraftAction')}
      </Button>
    </div>
  )
}
