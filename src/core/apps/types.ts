import type { LucideIcon } from 'lucide-react'

export interface AppNavItem {
  to: string
  label: string
  icon: LucideIcon
  feature?: string
  always?: boolean
}

export interface ERPApp {
  id: string
  name: string
  description: string
  enabledByDefault?: boolean
  navItems: AppNavItem[]
}
