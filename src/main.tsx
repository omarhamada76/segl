import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import './index.css'
import { updateBusinessConfig } from './config/business'
import { useSettingsStore } from './platform/settings/store'

const AUTH_STORAGE_KEY = 'business-dashboard-auth'
function getSavedToken(): string | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY) ?? sessionStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as { state?: { token?: string | null } }
    return data?.state?.token ?? null
  } catch {
    return null
  }
}

async function bootstrap() {
  const token = getSavedToken()
  if (token) {
    try {
      const origin = import.meta.env.VITE_API_ORIGIN
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
      let apiBase = '/api'
      if (origin) {
        apiBase = origin.endsWith('/api/v1') || origin.endsWith('/api') ? origin : `${origin}/api`
      } else if (supabaseUrl) {
        apiBase = `${supabaseUrl}/functions/v1/api`
      }
      
      const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Access-Token': token,
      }
      if (anonKey) {
        headers['apikey'] = anonKey
        headers['Authorization'] = `Bearer ${anonKey}`
      }

      const res = await fetch(`${apiBase}/settings`, { headers })
      if (res.ok) {
        const settings = await res.json()
        if (settings) {
          if (settings.business_config) {
            const config = JSON.parse(settings.business_config)
            updateBusinessConfig(config)
          }
          const { setSetting } = useSettingsStore.getState()
          Object.entries(settings).forEach(([key, value]) => {
            setSetting({ key, value })
          })
        }
      }
    } catch (err) {
      console.error('Failed to load dynamic business configuration:', err)
    }
  }
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

bootstrap().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </StrictMode>,
  )
})
