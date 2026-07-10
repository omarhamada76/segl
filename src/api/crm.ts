import { api } from './client'

export interface Deal {
  id: string
  clientName: string
  dealName: string
  value: number
  phone: string
  stage: 'lead' | 'contacted' | 'proposal' | 'negotiation' | 'won' | 'lost'
  createdAt: string
}

export async function getCrmDeals(): Promise<Deal[]> {
  return api.get('/crm/deals')
}

export async function createCrmDeal(body: Omit<Deal, 'id' | 'createdAt'>): Promise<Deal> {
  return api.post('/crm/deals', body)
}

export async function updateCrmDealStage(id: string, stage: Deal['stage']): Promise<{ id: string; stage: Deal['stage'] }> {
  return api.patch(`/crm/deals/${id}`, { stage })
}

export async function deleteCrmDeal(id: string): Promise<{ id: string }> {
  return api.delete(`/crm/deals/${id}`)
}
