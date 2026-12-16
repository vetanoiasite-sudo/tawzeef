import { useMutation } from '@tanstack/react-query'
import { cvReadingApi } from './cvReading.api'

export function useReadCvForRegistration() {
  return useMutation({ mutationFn: cvReadingApi.forRegistration })
}

export function useReadCvForDataEntry() {
  return useMutation({ mutationFn: cvReadingApi.forDataEntry })
}
