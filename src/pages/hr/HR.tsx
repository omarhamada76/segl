import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Users,
  Briefcase,
  Calendar,
  Search,
  Plus,
  Edit,
  Trash2,
  DollarSign,
  CheckCircle,
  FileText,
  Clock,
  UserCheck,
  UserX,
  X,
  Loader2,
} from 'lucide-react'
import {
  Employee,
  PayrollRow,
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getPayroll,
  createPayroll,
  updatePayrollStatus,
} from '@/api/hr'
import { formatCurrency } from '@/lib/utils'

const DEPARTMENTS = ['الإدارة', 'المبيعات', 'المخازن', 'الحسابات', 'العمليات', 'التسويق']

export default function HR() {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<'employees' | 'payroll' | 'attendance'>('employees')
  
  // Search & Filter state
  const [empSearch, setEmpSearch] = useState('')
  const [selectedDept, setSelectedDept] = useState('all')

  // Payroll Period State (e.g. '2026-07')
  const currentPeriodStr = new Date().toISOString().slice(0, 7)
  const [payrollPeriod, setPayrollPeriod] = useState(currentPeriodStr)

  // Add/Edit Employee Modals
  const [showAddEmpModal, setShowAddEmpModal] = useState(false)
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null)
  const [empName, setEmpName] = useState('')
  const [empRole, setEmpRole] = useState('')
  const [empDept, setEmpDept] = useState(DEPARTMENTS[0])
  const [empSalary, setEmpSalary] = useState('')
  const [empPhone, setEmpPhone] = useState('')
  const [empHiredAt, setEmpHiredAt] = useState(new Date().toISOString().slice(0, 10))
  const [empStatus, setEmpStatus] = useState<Employee['status']>('active')

  // Queries
  const { data: employees = [], isLoading: isLoadingEmps } = useQuery({
    queryKey: ['employees'],
    queryFn: getEmployees,
  })

  const { data: payroll = [], isLoading: isLoadingPayroll } = useQuery({
    queryKey: ['payroll', payrollPeriod],
    queryFn: () => getPayroll(payrollPeriod),
  })

  // Employee Mutations
  const createEmpMutation = useMutation({
    mutationFn: createEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] })
      setShowAddEmpModal(false)
      resetEmpForm()
    },
  })

  const updateEmpMutation = useMutation({
    mutationFn: ({ id, body }: { id: string; body: Partial<Employee> }) =>
      updateEmployee(id, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] })
      setEditingEmp(null)
      resetEmpForm()
    },
  })

  const deleteEmpMutation = useMutation({
    mutationFn: deleteEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] })
    },
  })

  // Payroll Mutations
  const createPayrollMutation = useMutation({
    mutationFn: createPayroll,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payroll', payrollPeriod] })
    },
  })

  const updatePayrollStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'paid' }) =>
      updatePayrollStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payroll', payrollPeriod] })
    },
  })

  // Attendance states & simulations
  const [attendance, setAttendance] = useState<Record<string, { in: string; out?: string }>>({})

  // Reset Employee Form fields
  const resetEmpForm = () => {
    setEmpName('')
    setEmpRole('')
    setEmpDept(DEPARTMENTS[0])
    setEmpSalary('')
    setEmpPhone('')
    setEmpHiredAt(new Date().toISOString().slice(0, 10))
    setEmpStatus('active')
  }

  const handleOpenEdit = (emp: Employee) => {
    setEditingEmp(emp)
    setEmpName(emp.name)
    setEmpRole(emp.role)
    setEmpDept(emp.department)
    setEmpSalary(String(emp.baseSalary))
    setEmpPhone(emp.phone)
    setEmpHiredAt(emp.hiredAt)
    setEmpStatus(emp.status)
    setShowAddEmpModal(true)
  }

  const handleSaveEmployee = (e: React.FormEvent) => {
    e.preventDefault()
    if (!empName || !empRole || !empSalary) return

    const payload = {
      name: empName,
      role: empRole,
      department: empDept,
      baseSalary: Number(empSalary),
      phone: empPhone,
      hiredAt: empHiredAt,
      status: empStatus,
    }

    if (editingEmp) {
      updateEmpMutation.mutate({ id: editingEmp.id, body: payload })
    } else {
      createEmpMutation.mutate(payload)
    }
  }

  const handleDeleteEmployee = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذا الموظف نهائياً؟')) {
      deleteEmpMutation.mutate(id)
    }
  }

  // Generate payroll rows for all active employees for current period
  const handleGeneratePayroll = () => {
    const activeEmps = employees.filter((e) => e.status === 'active')
    if (activeEmps.length === 0) {
      alert('لا يوجد موظفون نشطون لتوليد مسير رواتبهم!')
      return
    }

    activeEmps.forEach((emp) => {
      // Check if already in payroll
      const exists = payroll.some((p) => p.employeeId === emp.id)
      if (!exists) {
        createPayrollMutation.mutate({
          employeeId: emp.id,
          period: payrollPeriod,
          allowances: 0,
          deductions: 0,
          netSalary: emp.baseSalary,
          status: 'draft',
        })
      }
    })
  }

  // Toggle Attendance Check-in
  const toggleCheckIn = (empId: string) => {
    const nowStr = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    setAttendance((prev) => {
      const record = prev[empId]
      if (!record) {
        return { ...prev, [empId]: { in: nowStr } }
      }
      if (record.in && !record.out) {
        return { ...prev, [empId]: { ...record, out: nowStr } }
      }
      // Reset clock in again
      return { ...prev, [empId]: { in: nowStr } }
    })
  }

  // Filter Employees
  const filteredEmployees = employees.filter((e) => {
    const matchesSearch = e.name.includes(empSearch) || e.role.includes(empSearch)
    const matchesDept = selectedDept === 'all' || e.department === selectedDept
    return matchesSearch && matchesDept
  })

  return (
    <div className="space-y-6" dir="rtl">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            الموارد البشرية والرواتب (HR)
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            تابع ملفات الموظفين، سجل الحضور، واعتمد مسيرات الرواتب الشهرية
          </p>
        </div>
        
        {activeTab === 'employees' && (
          <button
            type="button"
            onClick={() => {
              setEditingEmp(null)
              resetEmpForm()
              setShowAddEmpModal(true)
            }}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white font-semibold transition-all shadow-md shadow-primary-500/20 active:scale-95 self-start sm:self-auto"
          >
            <Plus className="w-5 h-5" />
            <span>إضافة موظف جديد</span>
          </button>
        )}
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-gray-250 dark:border-gray-800">
        <button
          type="button"
          onClick={() => setActiveTab('employees')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-bold text-sm transition-all ${
            activeTab === 'employees'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>دليل الموظفين</span>
        </button>
        
        <button
          type="button"
          onClick={() => setActiveTab('payroll')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-bold text-sm transition-all ${
            activeTab === 'payroll'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>مسيرات الرواتب</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('attendance')}
          className={`flex items-center gap-2 px-6 py-3 border-b-2 font-bold text-sm transition-all ${
            activeTab === 'attendance'
              ? 'border-primary-600 text-primary-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>الحضور والانصراف اليومي</span>
        </button>
      </div>

      {/* Content Area */}
      <div className="mt-6">
        {/* Tab 1: Employees Directory */}
        {activeTab === 'employees' && (
          <div className="space-y-6">
            {/* Search and Category Filter */}
            <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-gray-900 p-4 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
              <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-850 px-3 py-2 rounded-xl flex-1">
                <Search className="w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="ابحث باسم الموظف أو المسمى الوظيفي..."
                  value={empSearch}
                  onChange={(e) => setEmpSearch(e.target.value)}
                  className="bg-transparent border-0 outline-none text-sm w-full placeholder-gray-400"
                />
              </div>

              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="px-3 py-2 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-semibold outline-none focus:border-primary-500 cursor-pointer"
              >
                <option value="all">كل الأقسام</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Employees Grid */}
            {isLoadingEmps ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-primary-600" />
              </div>
            ) : filteredEmployees.length === 0 ? (
              <div className="text-center py-20 text-gray-400 dark:text-gray-500">
                لا يوجد موظفون مسجلون حالياً
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredEmployees.map((emp) => (
                  <div
                    key={emp.id}
                    className="rounded-3xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm relative group"
                  >
                    {/* Delete and Edit overlay buttons */}
                    <div className="absolute left-4 top-4 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(emp)}
                        className="p-1.5 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/20 dark:hover:bg-blue-900/30 text-blue-600 rounded-lg"
                        title="تعديل البيانات"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteEmployee(emp.id)}
                        className="p-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-900/30 text-red-600 rounded-lg"
                        title="حذف الموظف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-full bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 flex items-center justify-center text-lg font-bold">
                        {emp.name.charAt(0)}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white">
                          {emp.name}
                        </h3>
                        <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                          <Briefcase className="w-3.5 h-3.5" />
                          {emp.role} — {emp.department}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500">
                      <div className="flex justify-between">
                        <span>الراتب الأساسي:</span>
                        <span className="font-bold text-gray-900 dark:text-gray-200">
                          {emp.baseSalary.toLocaleString('ar-EG')} ج.م
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>تاريخ التعيين:</span>
                        <span className="font-medium text-gray-800 dark:text-gray-300">
                          {emp.hiredAt}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span>الحالة:</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            emp.status === 'active'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                              : emp.status === 'on_leave'
                              ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-300'
                              : 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300'
                          }`}
                        >
                          {emp.status === 'active'
                            ? 'نشط'
                            : emp.status === 'on_leave'
                            ? 'إجازة'
                            : 'منتهي الخدمة'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Payroll Sheets */}
        {activeTab === 'payroll' && (
          <div className="space-y-6">
            {/* Month & Generator Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-gray-900 p-4 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-gray-400" />
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">مسير رواتب شهر:</span>
                <input
                  type="month"
                  value={payrollPeriod}
                  onChange={(e) => setPayrollPeriod(e.target.value)}
                  className="px-3 py-1.5 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-semibold outline-none focus:border-primary-500 cursor-pointer"
                />
              </div>

              <button
                type="button"
                onClick={handleGeneratePayroll}
                className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-semibold text-xs active:scale-95 transition-all shadow-md shadow-primary-500/10"
              >
                توليد المسير للشهر المحدد
              </button>
            </div>

            {/* Payroll Table */}
            {isLoadingPayroll ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="w-10 h-10 animate-spin text-primary-600" />
              </div>
            ) : payroll.length === 0 ? (
              <div className="text-center py-20 text-gray-400 dark:text-gray-500">
                لم يتم توليد مسير رواتب لهذا الشهر بعد. اضغط على زر التوليد بالأعلى للبدء.
              </div>
            ) : (
              <div className="overflow-x-auto bg-white dark:bg-gray-900 rounded-3xl border border-gray-150 dark:border-gray-850 shadow-sm">
                <table className="w-full text-right border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-gray-850 text-gray-500 border-b border-gray-150 dark:border-gray-800">
                      <th className="p-4">اسم الموظف</th>
                      <th className="p-4">القسم</th>
                      <th className="p-4">الراتب الأساسي</th>
                      <th className="p-4">البدلات (+)</th>
                      <th className="p-4">الاستقطاعات (-)</th>
                      <th className="p-4">صافي الراتب</th>
                      <th className="p-4">الحالة</th>
                      <th className="p-4">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-150 dark:divide-gray-850">
                    {payroll.map((row) => (
                      <tr key={row.id}>
                        <td className="p-4 font-bold text-gray-900 dark:text-white">
                          {row.employeeName}
                        </td>
                        <td className="p-4 text-gray-500">{row.employeeDepartment}</td>
                        <td className="p-4 font-semibold text-gray-700 dark:text-gray-300">
                          {row.employeeBaseSalary?.toLocaleString()} ج.م
                        </td>
                        <td className="p-4 text-emerald-600 font-semibold">
                          +{row.allowances}
                        </td>
                        <td className="p-4 text-red-500 font-semibold">
                          -{row.deductions}
                        </td>
                        <td className="p-4 font-extrabold text-primary-600 dark:text-primary-400">
                          {row.netSalary.toLocaleString()} ج.م
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              row.status === 'paid'
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                                : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-950/40 dark:text-yellow-300'
                            }`}
                          >
                            {row.status === 'paid' ? 'تم الصرف' : 'مسودة'}
                          </span>
                        </td>
                        <td className="p-4">
                          {row.status === 'draft' && row.id && (
                            <button
                              type="button"
                              onClick={() =>
                                updatePayrollStatusMutation.mutate({ id: row.id!, status: 'paid' })
                              }
                              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold"
                            >
                              اعتماد الصرف
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Attendance Simulation */}
        {activeTab === 'attendance' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 p-5 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
              <h3 className="font-bold text-gray-800 dark:text-gray-200 text-base mb-2">
                سجل الحضور والانصراف اليومي
              </h3>
              <p className="text-xs text-gray-400 mb-4">
                سجل الحضور اليومي للموظفين عن طريق تحديد الدخول والانصراف بنقرة واحدة
              </p>

              {employees.length === 0 ? (
                <div className="text-center py-10 text-gray-400">لا يوجد موظفون لتسجيل حضورهم</div>
              ) : (
                <div className="divide-y divide-gray-100 dark:divide-gray-850">
                  {employees
                    .filter((e) => e.status === 'active')
                    .map((emp) => {
                      const log = attendance[emp.id]
                      
                      return (
                        <div
                          key={emp.id}
                          className="flex items-center justify-between py-3.5"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                            <div>
                              <h4 className="font-bold text-gray-900 dark:text-white text-sm">
                                {emp.name}
                              </h4>
                              <p className="text-[11px] text-gray-400">{emp.role}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-6">
                            {/* Status Info */}
                            {log ? (
                              <div className="flex gap-4 text-xs">
                                {log.in && (
                                  <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-1 rounded-md">
                                    <UserCheck className="w-3.5 h-3.5" />
                                    دخول: {log.in}
                                  </span>
                                )}
                                {log.out && (
                                  <span className="flex items-center gap-1 text-red-500 bg-red-50 dark:bg-red-950/20 px-2 py-1 rounded-md">
                                    <UserX className="w-3.5 h-3.5" />
                                    خروج: {log.out}
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400 italic">لم يسجل حضور اليوم</span>
                            )}

                            {/* Clock button */}
                            <button
                              type="button"
                              onClick={() => toggleCheckIn(emp.id)}
                              disabled={log && !!log.out}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                                !log
                                  ? 'bg-primary-600 hover:bg-primary-700 text-white'
                                  : !log.out
                                  ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
                                  : 'bg-gray-100 text-gray-400 cursor-not-allowed dark:bg-gray-800'
                              }`}
                            >
                              {!log ? 'تسجيل دخول' : !log.out ? 'تسجيل انصراف' : 'تم الانتهاء'}
                            </button>
                          </div>
                        </div>
                      )
                    })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Add / Edit Employee Modal */}
      {showAddEmpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 dark:border-gray-800 pb-3">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                {editingEmp ? 'تعديل بيانات الموظف' : 'إضافة موظف جديد'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddEmpModal(false)}
                className="p-1 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEmployee} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                  الاسم الكامل للموظف
                </label>
                <input
                  type="text"
                  required
                  value={empName}
                  onChange={(e) => setEmpName(e.target.value)}
                  placeholder="مثال: يوسف أحمد"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-850 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                    المسمى الوظيفي
                  </label>
                  <input
                    type="text"
                    required
                    value={empRole}
                    onChange={(e) => setEmpRole(e.target.value)}
                    placeholder="مثال: محاسب، أمين مخزن"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-850 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                    القسم
                  </label>
                  <select
                    value={empDept}
                    onChange={(e) => setEmpDept(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-850 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none cursor-pointer"
                  >
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                    الراتب الأساسي (ج.م)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={empSalary}
                    onChange={(e) => setEmpSalary(e.target.value)}
                    placeholder="مثال: 6000"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-850 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                    رقم الهاتف
                  </label>
                  <input
                    type="tel"
                    value={empPhone}
                    onChange={(e) => setEmpPhone(e.target.value)}
                    placeholder="مثال: 01012345678"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-850 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                    تاريخ التعيين
                  </label>
                  <input
                    type="date"
                    required
                    value={empHiredAt}
                    onChange={(e) => setEmpHiredAt(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-850 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                    حالة الموظف
                  </label>
                  <select
                    value={empStatus}
                    onChange={(e) => setEmpStatus(e.target.value as Employee['status'])}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-850 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none cursor-pointer"
                  >
                    <option value="active">نشط</option>
                    <option value="on_leave">إجازة</option>
                    <option value="terminated">منتهي الخدمة</option>
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm transition-colors mt-2"
              >
                {editingEmp ? 'حفظ التعديلات' : 'إضافة الموظف للشؤون'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
