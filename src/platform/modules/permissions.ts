import { moduleRegistry } from './registry'

export function getAllModulePermissions(): string[] {
  return moduleRegistry.flatMap((module) =>
    (module.permissions ?? []).map((permission) => permission.id)
  )
}

export function getModulePermissions(moduleId: string): string[] {
  const target = moduleRegistry.find((module) => module.id === moduleId)

  if (!target) {
    return []
  }

  return (target.permissions ?? []).map((permission) => permission.id)
}

