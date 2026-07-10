import { api } from './client'
import type { SubAccount, SubAccountBalance } from '@/types/api'

export async function getSubAccount(id: string): Promise<SubAccount> {
  return api.get(`/barns/${id}`)
}

export async function getSubAccountBalance(
  id: string,
  params: { from?: string; to?: string; cycle_id?: number } = {}
): Promise<SubAccountBalance> {
  const q = new URLSearchParams()
  if (params.from) q.set('from', params.from)
  if (params.to) q.set('to', params.to)
  if (params.cycle_id != null) q.set('cycle_id', String(params.cycle_id))
  const qs = q.toString()
  return api.get(`/barns/${id}/balance${qs ? `?${qs}` : ''}`)
}

export async function getSubAccounts(): Promise<SubAccount[]> {
  return api.get('/barns')
}


export async function createSubAccount(
  clientId: string,
  body: { name: string; initial_debt?: number }
): Promise<SubAccount> {
  return api.post(`/clients/${clientId}/barns`, body)
}

export async function updateSubAccount(id: string, body: Partial<SubAccount>): Promise<SubAccount> {
  return api.patch(`/barns/${id}`, body)
}

export async function deleteSubAccount(id: string): Promise<void> {
  return api.delete(`/barns/${id}`)
}
