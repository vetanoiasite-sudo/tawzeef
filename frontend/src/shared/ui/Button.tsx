import clsx from 'clsx'
import { type ButtonHTMLAttributes, forwardRef } from 'react'

function Spinner() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="size-4 shrink-0 animate-spin motion-reduce:animate-none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2.5" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'success' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

// Minimal, flat Vitamin-aligned button styling — brand fill on primary, hairline
// borders on secondary, text-only + underline on tertiary. Label stays on a
// single line via whitespace-nowrap so long translations never wrap.
const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-hover active:bg-brand-active',
  secondary:
    'border border-border-primary bg-surface text-content-primary hover:border-brand hover:text-brand',
  tertiary:
    'text-brand underline underline-offset-4 decoration-2 hover:text-brand-hover hover:decoration-brand-hover active:text-brand-active',
  danger: 'border border-danger/40 bg-surface text-danger hover:bg-danger hover:text-white',
  success: 'bg-success text-white hover:bg-success/90',
  ghost: 'text-brand hover:bg-brand-soft',
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-9 min-h-9 px-4 text-[14px]',
  md: 'h-12 min-h-12 px-6 text-[16px]',
  lg: 'h-12 min-h-12 px-6 text-[16px]',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  /** Confirmed 2026-12-02 (real UX complaint): a button that only went opacity-60-and-unclickable
   * while its request was in flight gave no sign anything was happening — this adds a spinner and
   * swaps the label for `loadingText` (a generic fallback if omitted) until `loading` goes back to
   * false. Implies disabled — never pass `loading` without the caller also having disabled the
   * button via its own `disabled` prop for the same condition (most call sites already do, for the
   * mutation's own `isPending`). */
  loading?: boolean
  loadingText?: string
}

const DEFAULT_LOADING_TEXT = 'جارِ التنفيذ...'

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', fullWidth, className, disabled, loading, loadingText, children, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={props.type ?? 'button'}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={clsx(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-200 font-bold tracking-[0.01em] transition-colors duration-150',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
        'disabled:cursor-not-allowed disabled:opacity-60',
        SIZE_CLASSES[size],
        VARIANT_CLASSES[variant],
        fullWidth && 'w-full',
        className,
      )}
      {...props}
    >
      {loading && <Spinner />}
      {loading ? (loadingText ?? DEFAULT_LOADING_TEXT) : children}
    </button>
  )
})
