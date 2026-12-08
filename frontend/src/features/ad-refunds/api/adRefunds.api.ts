import { httpClient } from '@/shared/api/httpClient'
import type { AdKind, AdRefund, RefundPayload } from '../types/adRefunds.types'

export const adRefundsApi = {
  refund: ({ kind, adId, payload }: { kind: AdKind; adId: string; payload: RefundPayload }) => {
    const form = new FormData()
    form.append('File', payload.file)
    form.append('Mode', payload.mode)
    if (payload.mode !== 'Full' && payload.value !== undefined) form.append('Value', String(payload.value))
    const base = kind === 'Job' ? '/api/office/job-advertisements' : '/api/office/commercial-ads'
    return httpClient.post<AdRefund>(`${base}/${adId}/refund`, form)
  },
}
