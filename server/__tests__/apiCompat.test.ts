import { normalizeApiPath, buildRouteKey } from '../apiCompat.js'

describe('API path compatibility', () => {
  it('normalizes /api/* requests to the canonical /api/v1/* route', () => {
    expect(normalizeApiPath('/api/auth/login')).toBe('/api/v1/auth/login')
    expect(normalizeApiPath('/api/users')).toBe('/api/v1/users')
  })

  it('normalizes auth routes without an api prefix', () => {
    expect(normalizeApiPath('/auth/login')).toBe('/api/v1/auth/login')
  })

  it('builds a route key that matches the canonical handler names', () => {
    expect(buildRouteKey('POST', '/api/auth/login')).toBe('POST /api/v1/auth/login')
    expect(buildRouteKey('GET', '/auth/status')).toBe('GET /api/v1/auth/status')
  })
})
