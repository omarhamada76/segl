import { resolveApiBase } from '../../src/api/client'

describe('API base resolution', () => {
  it('ignores placeholder origins like base', () => {
    expect(resolveApiBase('base', 'https://xyz.supabase.co')).toBe('https://xyz.supabase.co/functions/v1/api')
  })

  it('uses a supplied API origin when valid', () => {
    expect(resolveApiBase('https://api.example.com')).toBe('https://api.example.com/api')
  })

  it('falls back to default API base when nothing is configured', () => {
    expect(resolveApiBase()).toBe('https://hsfjlxoebjsavqsplbgd.supabase.co/functions/v1/api')
  })
})
