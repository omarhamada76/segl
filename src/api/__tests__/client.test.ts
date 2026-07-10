import { buildRequestHeaders, resolveApiBase } from '../client'

describe('resolveApiBase', () => {
  it('falls back to the production Supabase Edge Function API when no runtime config is present', () => {
    expect(resolveApiBase(undefined, undefined)).toBe('https://hsfjlxoebjsavqsplbgd.supabase.co/functions/v1/api')
  })
})

describe('buildRequestHeaders', () => {
  it('adds Supabase anon auth headers for unauthenticated requests', () => {
    const headers = buildRequestHeaders(undefined, null, 'anon-key')

    expect(headers).toMatchObject({
      apikey: 'anon-key',
      Authorization: 'Bearer anon-key',
    })
  })

  it('uses a custom access-token header for authenticated requests', () => {
    const headers = buildRequestHeaders(undefined, 'app-token', 'anon-key')

    expect(headers).toMatchObject({
      apikey: 'anon-key',
      Authorization: 'Bearer anon-key',
      'X-Access-Token': 'app-token',
    })
  })
})
