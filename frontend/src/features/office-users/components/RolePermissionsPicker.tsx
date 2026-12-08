import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { OfficePermissionCatalogue } from '../types/officeUser.types'

/**
 * Role templates first (2026-12-08: a role = a fixed template; one person can hold several), then
 * individual extra permissions on top. Ticking a role shows an info icon next to it that opens the
 * duties of that role. A permission already covered by a ticked role shows as ticked and locked
 * ("ضمن الدور") so it's clear it isn't an extra. مسئول الصلاحيات can't hand out the manager-only
 * roles/permissions — they're shown disabled (the backend enforces it too).
 */
export function RolePermissionsPicker({
  catalogue,
  templateCodes,
  permissionCodes,
  callerIsAdmin,
  onChange,
}: {
  catalogue: OfficePermissionCatalogue
  templateCodes: string[]
  permissionCodes: string[]
  callerIsAdmin: boolean
  onChange: (next: { templateCodes: string[]; permissionCodes: string[] }) => void
}) {
  const { t } = useTranslation('officeUsers')
  const [openDuties, setOpenDuties] = useState<string | null>(null)

  const coveredByTemplates = new Set(
    catalogue.templates.filter((tpl) => templateCodes.includes(tpl.code)).flatMap((tpl) => tpl.permissionCodes),
  )

  function toggleTemplate(code: string) {
    const next = templateCodes.includes(code) ? templateCodes.filter((c) => c !== code) : [...templateCodes, code]
    // An extra that the newly ticked role already covers is dropped, so extras stay real extras.
    const covered = new Set(catalogue.templates.filter((tpl) => next.includes(tpl.code)).flatMap((tpl) => tpl.permissionCodes))
    onChange({ templateCodes: next, permissionCodes: permissionCodes.filter((c) => !covered.has(c)) })
    if (!next.includes(code) && openDuties === code) setOpenDuties(null)
  }

  function togglePermission(code: string) {
    onChange({
      templateCodes,
      permissionCodes: permissionCodes.includes(code) ? permissionCodes.filter((c) => c !== code) : [...permissionCodes, code],
    })
  }

  const groups = catalogue.permissions.reduce<Record<string, typeof catalogue.permissions>>((acc, p) => {
    ;(acc[p.group] ??= []).push(p)
    return acc
  }, {})

  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-semibold text-text">{t('rolesLabel')}</legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {catalogue.templates.map((tpl) => {
            const checked = templateCodes.includes(tpl.code)
            const locked = !callerIsAdmin && catalogue.managerOnlyTemplateCodes.includes(tpl.code)
            const showingDuties = openDuties === tpl.code
            return (
              <div
                key={tpl.code}
                className={`flex flex-col gap-2 rounded-md border p-3 transition-colors ${
                  checked ? 'border-brand bg-brand-soft/40' : 'border-surface-muted bg-surface'
                } ${locked ? 'opacity-60' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="flex min-h-[28px] cursor-pointer items-center gap-2 text-sm font-medium text-text">
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={locked}
                      onChange={() => toggleTemplate(tpl.code)}
                      className="size-4 accent-primary"
                    />
                    {tpl.name}
                  </label>
                  {checked && (
                    <button
                      type="button"
                      onClick={() => setOpenDuties(showingDuties ? null : tpl.code)}
                      title={tpl.duties}
                      aria-label={t('showDuties', { name: tpl.name })}
                      aria-expanded={showingDuties}
                      className="flex size-7 shrink-0 items-center justify-center rounded-full text-brand hover:bg-brand-soft"
                    >
                      <InfoIcon />
                    </button>
                  )}
                </div>
                {checked && showingDuties && <p className="text-xs leading-5 text-text-muted">{tpl.duties}</p>}
                {locked && <p className="text-xs text-text-muted">{t('managerOnlyRole')}</p>}
              </div>
            )
          })}
        </div>
      </fieldset>

      <details className="rounded-md border border-surface-muted p-3">
        <summary className="cursor-pointer text-sm font-semibold text-text">
          {t('extraPermissionsLabel')}
          {permissionCodes.length > 0 && <span className="ms-2 text-brand">({permissionCodes.length})</span>}
        </summary>
        <p className="mt-2 text-xs text-text-muted">{t('extraPermissionsHint')}</p>
        <div className="mt-3 flex flex-col gap-4">
          {Object.entries(groups).map(([group, permissions]) => (
            <div key={group} className="flex flex-col gap-2">
              <p className="text-xs font-semibold text-text-muted">{group}</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {permissions.map((p) => {
                  const fromRole = coveredByTemplates.has(p.code)
                  const locked = !callerIsAdmin && catalogue.managerOnlyPermissionCodes.includes(p.code)
                  return (
                    <label
                      key={p.code}
                      className={`flex items-center gap-2 text-sm ${fromRole || locked ? 'text-text-muted' : 'text-text'}`}
                    >
                      <input
                        type="checkbox"
                        checked={fromRole || permissionCodes.includes(p.code)}
                        disabled={fromRole || locked}
                        onChange={() => togglePermission(p.code)}
                        className="size-4 accent-primary"
                      />
                      <span>
                        {p.label}
                        {fromRole && <span className="ms-1 text-xs text-brand">({t('fromRole')})</span>}
                      </span>
                    </label>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </details>
    </div>
  )
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-[18px]" aria-hidden="true">
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 9v4.5" strokeLinecap="round" />
      <circle cx="10" cy="6.4" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  )
}
