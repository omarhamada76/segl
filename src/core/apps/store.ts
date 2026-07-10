import { create } from 'zustand'
import { appRegistry } from './registry'

interface AppsState {
  installedApps: string[]
  toggleApp: (id: string) => void
  isInstalled: (id: string) => boolean
}

const defaults = appRegistry
  .filter((app) => app.enabledByDefault)
  .map((app) => app.id)

export const useAppsStore = create<AppsState>((set, get) => ({
  installedApps: defaults,
  toggleApp: (id) =>
    set((state) => ({
      installedApps: state.installedApps.includes(id)
        ? state.installedApps.filter((a) => a !== id)
        : [...state.installedApps, id],
    })),
  isInstalled: (id) => get().installedApps.includes(id),
}))
