import { AUTH_STORAGE_KEY } from '@/stores/auth'

const DEFAULT_SUPABASE_URL = 'https://hsfjlxoebjsavqsplbgd.supabase.co'
const DEFAULT_API_BASE = `${DEFAULT_SUPABASE_URL}/functions/v1/api`
const DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhzZmpseG9lYmpzYXZxc3BsYmdkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM1MjAzNzgsImV4cCI6MjA5OTA5NjM3OH0.fdskRo8AnvS9L2zq48ikzxP02i3xoX-nPBoxs91EWt4'

function normalizeConfiguredBase(raw: string | undefined): string | null {
  if (!raw) return null
  const value = raw.trim()
  if (!value) return null
  const lower = value.toLowerCase()
  if (['base', 'http://base', 'https://base'].includes(lower)) return null
  if (value.startsWith('/')) return value.replace(/\/$/, '')
  if (/^https?:\/\//i.test(value)) {
    try {
      const u = new URL(value)
      return `${u.origin}${u.pathname.replace(/\/$/, '')}`
    } catch {
      return null
    }
  }
  if (value.includes('://')) return null
  try {
    return `https://${value}`.replace(/\/$/, '')
  } catch {
    return null
  }
}

function getRuntimeEnv(): { VITE_API_ORIGIN?: string; VITE_SUPABASE_URL?: string; VITE_SUPABASE_ANON_KEY?: string } {
  try {
    return Function('return import.meta.env')() as { VITE_API_ORIGIN?: string; VITE_SUPABASE_URL?: string; VITE_SUPABASE_ANON_KEY?: string }
  } catch {
    return {
      VITE_API_ORIGIN: process.env.VITE_API_ORIGIN,
      VITE_SUPABASE_URL: process.env.VITE_SUPABASE_URL,
      VITE_SUPABASE_ANON_KEY: process.env.VITE_SUPABASE_ANON_KEY,
    }
  }
}

function normalizeHeaders(headers?: HeadersInit): Record<string, string> {
  const out: Record<string, string> = {}
  if (!headers) return out
  if (headers instanceof Headers) {
    headers.forEach((value, key) => {
      out[key] = value
    })
    return out
  }
  if (Array.isArray(headers)) {
    for (const [key, value] of headers) {
      out[key] = String(value)
    }
    return out
  }
  for (const [key, value] of Object.entries(headers as Record<string, string | undefined>)) {
    if (value != null) out[key] = String(value)
  }
  return out
}

export function buildRequestHeaders(options: RequestInit | undefined, token: string | null, anonKey: string | undefined): Record<string, string> {
  const headers = normalizeHeaders(options?.headers)
  const next: Record<string, string> = {
    'Content-Type': 'application/json',
    ...headers,
  }

  const resolvedAnonKey = anonKey || DEFAULT_SUPABASE_ANON_KEY
  if (resolvedAnonKey) {
    next.apikey = resolvedAnonKey
    next.Authorization = `Bearer ${resolvedAnonKey}`
  }

  if (token) {
    next['X-Access-Token'] = token
  }

  return next
}

export function resolveApiBase(configuredOrigin?: string, supabaseUrl?: string): string {
  const configured = normalizeConfiguredBase(configuredOrigin)
  if (configured) {
    if (configured.endsWith('/api/v1')) return configured
    if (configured.endsWith('/api')) return configured
    return `${configured}/api`
  }

  const supabaseBase = normalizeConfiguredBase(supabaseUrl)
  if (supabaseBase) {
    return `${supabaseBase}/functions/v1/api`
  }

  return DEFAULT_API_BASE
}

/** API base, e.g. `/api/v1` or `https://api.example.com/api/v1` when `VITE_API_ORIGIN` is set. */
export function getApiBase(): string {
  const env = getRuntimeEnv()
  return resolveApiBase(env.VITE_API_ORIGIN, env.VITE_SUPABASE_URL)
}

function getToken(): string | null {
  try {
    const raw =
      localStorage.getItem(AUTH_STORAGE_KEY) ??
      sessionStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as { state?: { token?: string | null } }
    return data?.state?.token ?? null
  } catch {
    return null
  }
}

function normalizeDecimalStrings<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((v) => normalizeDecimalStrings(v)) as T
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = normalizeDecimalStrings(v)
    }
    return out as T
  }
  if (typeof value === 'string' && /^-?\d+\.\d+$/.test(value)) {
    const n = Number(value)
    if (Number.isFinite(n)) return n as T
  }
  return value
}

export class ApiError extends Error {
  status: number
  code?: string
  can_force?: boolean
  details?: unknown

  constructor(message: string, status: number, opts?: { code?: string; can_force?: boolean; details?: unknown }) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = opts?.code
    this.can_force = opts?.can_force
    this.details = opts?.details
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const env = getRuntimeEnv()
  const anonKey = env.VITE_SUPABASE_ANON_KEY
  
  const headers = buildRequestHeaders(options, token, anonKey)

  const res = await fetch(`${getApiBase()}${path}`, {
    cache: 'no-store',
    ...options,
    headers,
  })
  const readErrBody = async () => {
    try {
      return (await res.json()) as { message?: string; error?: string; key?: string; code?: string; can_force?: boolean; references?: unknown }
    } catch {
      return {}
    }
  }
  if (res.status === 401) {
    const err = await readErrBody()
    const msg = err.message || err.error || 'Unauthorized'
    // Keep login UX clear: show backend reason instead of forcing generic unauthorized.
    if (path.startsWith('/auth/login') || path.startsWith('/auth/bootstrap')) {
      throw new Error(msg)
    }
    const storageKey = 'business-dashboard-auth'
    localStorage.removeItem(storageKey)
    sessionStorage.removeItem(storageKey)
    if (window.location.pathname !== '/login') {
      window.location.href = '/login'
    }
    throw new Error(msg)
  }
  if (!res.ok) {
    const err = await readErrBody()
    let msg = err.message || err.error || res.statusText || 'Request failed'
    if (res.status === 404 && err.key) {
      msg = `${msg} (${err.key})`
    }
    throw new ApiError(msg, res.status, {
      code: err.code,
      can_force: err.can_force,
      details: err.references,
    })
  }
  if (res.status === 204) return undefined as T
  const data = (await res.json()) as T
  return normalizeDecimalStrings(data)
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}
