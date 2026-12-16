import './i18n'

export { CvTextPanel } from './components/CvTextPanel'
export { CvFillNotice } from './components/CvFillNotice'
export { useReadCvForRegistration, useReadCvForDataEntry } from './api/cvReading.queries'
export { fillFromCv } from './lib/fillFromCv'
export { pendingCv } from './lib/pendingCv'
export { CvReaderCard } from './components/CvReaderCard'
export type { CvRead } from './types/cvReading.types'
