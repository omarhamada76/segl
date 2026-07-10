import { moduleRegistry } from './registry'

export function getInstalledModuleRoutes(installedModules: string[]) {
  return moduleRegistry
    .filter((module) => installedModules.includes(module.id))
    .flatMap((module) =>
      (module.routes ?? []).map((route) => ({
        ...route,
        moduleId: module.id,
      }))
    )
}

