import { useEffect, useRef, useState } from 'react'
import { useJobCategories } from '../api/jobCategories.queries'

/** A search/select for an existing JobCategory, used wherever someone picks a category rather
 * than typing free text — confirmed 2026-11-30: replaces the employer job-ad form's old free-text
 * Category input. Typing freely (no exact match) clears `categoryId` and surfaces a clear hint
 * that it'll go to the office as a new-category suggestion instead of silently doing nothing. */
export function CategoryAutocomplete({
  id,
  label,
  value,
  categoryId,
  onChange,
  error,
}: {
  id: string
  label: string
  /** The free-text display value — kept even when no category matches, since that text itself is
   * the "new category" suggestion. */
  value: string
  /** The matched existing category's id, or null while nothing matches / nothing typed yet. */
  categoryId: string | null
  onChange: (value: string, categoryId: string | null) => void
  error?: string
}) {
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(0)
  const rootRef = useRef<HTMLDivElement | null>(null)

  const { data: categories } = useJobCategories()
  const all = categories ?? []
  const query = value.trim()
  const suggestions = query ? all.filter((c) => c.name.includes(query)).slice(0, 8) : all.slice(0, 8)
  const exactMatch = all.find((c) => c.name === query)
  const showNewCategoryHint = query.length > 0 && !categoryId && !exactMatch

  useEffect(() => {
    if (!open) return
    function onDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  function selectSuggestion(name: string, id: string) {
    onChange(name, id)
    setOpen(false)
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open) {
      if (e.key === 'ArrowDown') {
        setOpen(true)
        e.preventDefault()
      }
      return
    }
    if (e.key === 'ArrowDown') {
      setHighlight((h) => Math.min(h + 1, suggestions.length - 1))
      e.preventDefault()
    } else if (e.key === 'ArrowUp') {
      setHighlight((h) => Math.max(h - 1, 0))
      e.preventDefault()
    } else if (e.key === 'Enter') {
      if (suggestions[highlight]) {
        selectSuggestion(suggestions[highlight].name, suggestions[highlight].id)
        e.preventDefault()
      }
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div ref={rootRef} className="relative flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[14px] font-bold text-content-primary">
        {label}
      </label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => {
          const text = e.target.value
          const matched = all.find((c) => c.name === text.trim())
          onChange(text, matched?.id ?? null)
          setOpen(true)
          setHighlight(0)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        className="min-w-0 rounded-200 border border-border-primary bg-surface px-3 py-2.5 text-[15px] text-content-primary outline-none placeholder:text-content-tertiary focus:border-brand"
      />
      {open && suggestions.length > 0 && (
        <ul
          role="listbox"
          className="absolute end-0 start-0 top-full z-20 mt-1 max-h-60 overflow-auto rounded-200 border border-border-primary bg-white py-1 text-start shadow-200"
        >
          {suggestions.map((c, i) => (
            <li
              key={c.id}
              role="option"
              aria-selected={i === highlight}
              onMouseDown={(e) => {
                e.preventDefault()
                selectSuggestion(c.name, c.id)
              }}
              onMouseEnter={() => setHighlight(i)}
              className={
                'cursor-pointer px-4 py-2 text-[14px] text-content-primary ' +
                (i === highlight ? 'bg-brand-soft text-brand' : 'hover:bg-surface-muted')
              }
            >
              {c.name}
            </li>
          ))}
        </ul>
      )}
      {showNewCategoryHint && (
        <p className="text-xs text-content-tertiary">
          التخصص ده مش موجود عندنا — هيتبعت للمكتب كاقتراح لإضافته.
        </p>
      )}
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  )
}
