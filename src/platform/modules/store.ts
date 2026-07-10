import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { moduleRegistry } from './registry'
import { useAuthStore } from '@/stores/auth'

interface ModulesState {
  installedModules: string[]
  installModule: (id: string) => void
  uninstallModule: (id: string) => void
  isInstalled: (id: string) => boolean
}

const defaults = moduleRegistry
  .filter((module) => module.enabledByDefault)
  .map((module) => module.id)

export const useModulesStore = create<ModulesState>()(
  persist(
    (set, get) => ({
      installedModules: defaults,

      installModule: (id) => {
        const target = moduleRegistry.find((module) => module.id === id)

        if (!target) {
          return
        }

        const dependencies = target.dependencies ?? []

        set((state) => {
          const installed = new Set(state.installedModules)

          dependencies.forEach((dependency) => installed.add(dependency))
          installed.add(id)

          return {
            installedModules: Array.from(installed),
          }
        })
      },

      uninstallModule: (id) => {
        if (id === 'core') {
          return
        }

        set((state) => ({
          installedModules: state.installedModules.filter((moduleId) => moduleId !== id),
        }))
      },

      isInstalled: (id) => get().installedModules.includes(id),
    }),
    {
      name: 'erp-installed-modules',
      storage: {
        getItem: (name) => {
          const userId = useAuthStore.getState().user?.id || 'guest'
          const value = localStorage.getItem(`${name}:${userId}`)
          if (!value) return null
          return JSON.parse(value)
        },
        setItem: (name, value) => {
          const userId = useAuthStore.getState().user?.id || 'guest'
          localStorage.setItem(`${name}:${userId}`, JSON.stringify(value))
        },
        removeItem: (name) => {
          const userId = useAuthStore.getState().user?.id || 'guest'
          localStorage.removeItem(`${name}:${userId}`)
        },
      },
    }
  )
)

// Automatically rehydrate the store whenever the logged-in user changes
let lastUserId: string | null = null
useAuthStore.subscribe((state) => {
  const userId = state.user?.id ?? null
  if (userId !== lastUserId) {
    lastUserId = userId
    useModulesStore.persist.rehydrate()
  }
})


