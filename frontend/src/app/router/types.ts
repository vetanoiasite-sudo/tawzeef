import type { ComponentType, LazyExoticComponent } from 'react'

/** superAdminOnly (confirmed 2026-12-03): platform-wide pages. Full-access office roles receive
 * every catalogue code at login, so a plain permission check let an OfficeAdmin open them too. */
export type RouteAccess =
  | { public: true }
  | { public?: false; permission: string; superAdminOnly?: boolean }

export type AppRouteDef = {
  path: string
  Component: LazyExoticComponent<ComponentType>
  access: RouteAccess
  nav?: { labelKey: string }
}
