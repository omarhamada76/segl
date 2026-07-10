export interface TenantPlan {
  id: string
  name: string
  moduleLimit?: number
  features?: string[]
}

export interface BranchDefinition {
  id: string
  name: string
  code?: string
}

export interface TenantDefinition {
  id: string
  companyName: string
  slug: string
  plan: TenantPlan
  branches: BranchDefinition[]
  enabledModules: string[]
  currency?: string
  locale?: string
}

