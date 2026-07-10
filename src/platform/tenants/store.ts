import { create } from 'zustand'

import type { TenantDefinition } from './types'

interface TenantState {
  activeTenant: TenantDefinition
  setTenant: (tenant: TenantDefinition) => void
}

const defaultTenant: TenantDefinition = {
  id: 'default-tenant',
  companyName: 'Business Dashboard ERP',
  slug: 'default',
  currency: 'EGP',
  locale: 'ar-EG',
  enabledModules: ['core'],
  plan: {
    id: 'starter',
    name: 'Starter',
    moduleLimit: 5,
  },
  branches: [
    {
      id: 'main-branch',
      name: 'Main Branch',
      code: 'MAIN',
    },
  ],
}

export const useTenantStore = create<TenantState>((set) => ({
  activeTenant: defaultTenant,
  setTenant: (tenant) => set({ activeTenant: tenant }),
}))

