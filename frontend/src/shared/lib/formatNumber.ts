/**
 * 2026-12-09 (product owner): numbers use normal digits like the dates — "3,000.5", not
 * "٣٬٠٠٠٫٥" from toLocaleString('ar-EG').
 */
export function formatNumber(value: number, maximumFractionDigits = 2): string {
  return value.toLocaleString('ar-EG-u-nu-latn', { maximumFractionDigits })
}
