import { api } from './client'

export interface Employee {
  id: string
  name: string
  role: string
  department: string
  baseSalary: number
  phone: string
  hiredAt: string
  status: 'active' | 'terminated' | 'on_leave'
}

export interface PayrollRow {
  id?: string
  employeeId: string
  employeeName?: string
  employeeRole?: string
  employeeDepartment?: string
  employeeBaseSalary?: number
  period: string
  allowances: number
  deductions: number
  netSalary: number
  status: 'draft' | 'paid'
  createdAt?: string
}

export async function getEmployees(): Promise<Employee[]> {
  return api.get('/hr/employees')
}

export async function createEmployee(body: Omit<Employee, 'id'>): Promise<Employee> {
  return api.post('/hr/employees', body)
}

export async function updateEmployee(id: string, body: Partial<Employee>): Promise<Employee> {
  return api.patch(`/hr/employees/${id}`, body)
}

export async function deleteEmployee(id: string): Promise<{ id: string }> {
  return api.delete(`/hr/employees/${id}`)
}

export async function getPayroll(period: string): Promise<PayrollRow[]> {
  return api.get(`/hr/payroll?period=${encodeURIComponent(period)}`)
}

export async function createPayroll(body: Omit<PayrollRow, 'id' | 'createdAt'>): Promise<PayrollRow> {
  return api.post('/hr/payroll', body)
}

export async function updatePayrollStatus(id: string, status: 'draft' | 'paid'): Promise<{ id: string; status: 'draft' | 'paid' }> {
  return api.patch(`/hr/payroll/${id}`, { status })
}
