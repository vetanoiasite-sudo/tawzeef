import { useEffect, useState } from 'react'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { TextInput } from './TextInput'
import { SearchIcon } from './icons'

/**
 * Confirmed 2026-12-15 (UX review, product owner): every office list gets one search box — before
 * this the office paged through everything to find the person on the phone. Results update while
 * typing (400ms after the last key, no submit button); `onSearch` gets the committed text, trimmed.
 */
export function ListSearchBox({
  id,
  placeholder,
  onSearch,
}: {
  id: string
  placeholder: string
  onSearch: (search: string) => void
}) {
  const [value, setValue] = useState('')
  const debounced = useDebouncedValue(value.trim(), 400)

  useEffect(() => {
    onSearch(debounced)
    // onSearch is a new function each render of the parent; only the text matters here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  return (
    <TextInput
      id={id}
      type="search"
      aria-label={placeholder}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      placeholder={placeholder}
      startIcon={<SearchIcon />}
      className="border-brand/30 bg-brand-soft/40 focus:border-brand"
    />
  )
}
