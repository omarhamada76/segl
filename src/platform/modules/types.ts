import type { LucideIcon } from 'lucide-react'

export type ERPModuleCategory =
  | 'core'
  | 'sales'
  | 'inventory'
  | 'finance'
  | 'operations'
  | 'hr'
  | 'crm'
  | 'analytics'
  | 'platform'

export interface ModulePermission {
  id: string
  name: string
  description?: string
}

export interface ModuleRouteDefinition {
  path: string
  feature?: string
  permission?: string
}

export interface ModuleNavigationItem {
  to: string
  label: string
  icon: LucideIcon
  feature?: string
  permission?: string
  always?: boolean
}

export interface ModuleSettingDefinition {
  key: string
  label: string
  type: 'string' | 'number' | 'boolean' | 'select'
  defaultValue?: unknown
}

export interface ERPModuleDefinition {
  id: string
  name: string
  description: string
  version: string
  category: ERPModuleCategory
  enabledByDefault?: boolean
  dependencies?: string[]
  permissions?: ModulePermission[]
  routes?: ModuleRouteDefinition[]
  navItems: ModuleNavigationItem[]
  settings?: ModuleSettingDefinition[]
  tags?: string[]
  multiTenantReady?: boolean
}
