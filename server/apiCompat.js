export function normalizeApiPath(rawPath) {
  const p = (rawPath || '/').split('?')[0] || '/'
  if (p === '/api' || p === '/api/') return '/api/v1'
  if (p.startsWith('/api/v1')) return p
  if (p.startsWith('/api/')) return `/api/v1${p.slice('/api'.length)}`
  if (p === '/auth' || p.startsWith('/auth/')) return `/api/v1${p}`
  return p
}

export function buildRouteKey(method, path) {
  const normalizedPath = normalizeApiPath(path)
  const base = '/api/v1'
  const rest = normalizedPath.startsWith(base)
    ? normalizedPath.slice(base.length) || '/'
    : normalizedPath
  const parts = rest.split('/').filter(Boolean)
  if (parts.length === 0) return `${method} ${base}`
  return `${method} ${normalizedPath}`
}
