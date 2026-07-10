import { api } from './client'
import type { SubAccountBillingCycle } from '@/types/api'

export async function getSubAccountBillingCycles(subAccountId: string): Promise<{
  data: SubAccountBillingCycle[]
  open_cycle_id: number | null
}> {
  return api.get(`/barns/${subAccountId}/billing-cycles`)
}

export async function startSubAccountBillingCycle(
  subAccountId: string,
  body?: { started_at?: string; carry_in?: number }
): Promise<SubAccountBillingCycle> {
  return api.post(`/barns/${subAccountId}/billing-cycles/start`, body ?? {})
}

export async function endSubAccountBillingCycle(
  subAccountId: string,
  body?: { ended_at?: string }
): Promise<SubAccountBillingCycle> {
  return api.post(`/barns/${subAccountId}/billing-cycles/end`, body ?? {})
}

export async function closeAndStartSubAccountBillingCycle(
  subAccountId: string,
  body?: { ended_at?: string; new_started_at?: string }
): Promise<{ closed_cycle: SubAccountBillingCycle; new_cycle: SubAccountBillingCycle }> {
  return api.post(`/barns/${subAccountId}/billing-cycles/close-and-start`, body ?? {})
}
