import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Users,
  TrendingUp,
  Target,
  DollarSign,
  Plus,
  Search,
  Phone,
  Briefcase,
  X,
  Trash2,
} from 'lucide-react'
import {
  Deal,
  getCrmDeals,
  createCrmDeal,
  updateCrmDealStage,
  deleteCrmDeal,
} from '@/api/crm'

const STAGES = [
  { id: 'lead', name: 'العملاء المحتملون', color: 'border-blue-500 bg-blue-50/50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400' },
  { id: 'contacted', name: 'تم التواصل', color: 'border-yellow-500 bg-yellow-50/50 dark:bg-yellow-950/20 text-yellow-700 dark:text-yellow-400' },
  { id: 'proposal', name: 'تقديم العرض', color: 'border-purple-500 bg-purple-50/50 dark:bg-purple-950/20 text-purple-700 dark:text-purple-400' },
  { id: 'negotiation', name: 'المفاوضات', color: 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400' },
  { id: 'won', name: 'صفقة ناجحة', color: 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400' },
  { id: 'lost', name: 'صفقة خاسرة', color: 'border-red-500 bg-red-50/50 dark:bg-red-950/20 text-red-700 dark:text-red-400' },
] as const

export default function CRM() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)

  // Add deal form states
  const [clientName, setClientName] = useState('')
  const [dealName, setDealName] = useState('')
  const [value, setValue] = useState('')
  const [phone, setPhone] = useState('')
  const [stage, setStage] = useState<Deal['stage']>('lead')

  // React Query Fetching
  const { data: deals = [], isLoading } = useQuery<Deal[]>({
    queryKey: ['crmDeals'],
    queryFn: getCrmDeals,
  })

  // Mutations
  const createMutation = useMutation({
    mutationFn: createCrmDeal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crmDeals'] })
      setShowAddModal(false)
      setClientName('')
      setDealName('')
      setValue('')
      setPhone('')
      setStage('lead')
    },
  })

  const updateStageMutation = useMutation({
    mutationFn: ({ id, nextStage }: { id: string; nextStage: Deal['stage'] }) =>
      updateCrmDealStage(id, nextStage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crmDeals'] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteCrmDeal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crmDeals'] })
    },
  })

  const filteredDeals = deals.filter(
    (d) =>
      d.clientName.includes(search) ||
      d.dealName.includes(search) ||
      d.phone.includes(search)
  )

  // Calculations for KPI Cards
  const totalPipelineVal = deals
    .filter((d) => d.stage !== 'lost')
    .reduce((sum, d) => sum + d.value, 0)
  const activeLeadsCount = deals.filter((d) => d.stage !== 'won' && d.stage !== 'lost').length
  const wonDealsCount = deals.filter((d) => d.stage === 'won').length
  const totalDealsFinished = deals.filter((d) => d.stage === 'won' || d.stage === 'lost').length
  const conversionRate = totalDealsFinished > 0 
    ? Math.round((wonDealsCount / totalDealsFinished) * 100) 
    : 100

  const handleAddDeal = (e: React.FormEvent) => {
    e.preventDefault()
    if (!clientName || !dealName || !value) return

    createMutation.mutate({
      clientName,
      dealName,
      value: Number(value),
      phone,
      stage,
    })
  }

  const handleDeleteDeal = (id: string) => {
    if (confirm('هل أنت متأكد من حذف هذه الصفقة؟')) {
      deleteMutation.mutate(id)
    }
  }

  const handleMoveStage = (id: string, nextStage: Deal['stage']) => {
    updateStageMutation.mutate({ id, nextStage })
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Title section */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            إدارة علاقات العملاء (CRM)
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            تابع الفرص البيعية، تواصل مع العملاء وحلل نسبة نجاح الصفقات
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-primary-600 hover:bg-primary-700 text-white font-semibold transition-all shadow-md shadow-primary-500/20 active:scale-95 self-start sm:self-auto"
        >
          <Plus className="w-5 h-5" />
          <span>فرصة بيعية جديدة</span>
        </button>
      </div>

      {/* KPI Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-3xl p-6 bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg">
          <div className="flex items-center justify-between opacity-80 mb-3">
            <span className="text-sm font-medium">قيمة الصفقات النشطة</span>
            <DollarSign className="w-5 h-5" />
          </div>
          <div className="text-2xl font-bold">
            {totalPipelineVal.toLocaleString('ar-EG')} ج.م
          </div>
          <div className="text-xs opacity-75 mt-2">باستثناء الصفقات الخاسرة</div>
        </div>

        <div className="rounded-3xl p-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-3">
            <span className="text-sm font-medium">العملاء المحتملون قيد المتابعة</span>
            <Users className="w-5 h-5 text-yellow-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {activeLeadsCount}
          </div>
          <div className="text-xs text-yellow-600 dark:text-yellow-400 mt-2 font-medium">نشطين حالياً</div>
        </div>

        <div className="rounded-3xl p-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-3">
            <span className="text-sm font-medium">الصفقات الناجحة</span>
            <Target className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {wonDealsCount}
          </div>
          <div className="text-xs text-emerald-600 dark:text-emerald-400 mt-2 font-medium">تم إغلاقها بنجاح</div>
        </div>

        <div className="rounded-3xl p-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between text-gray-400 mb-3">
            <span className="text-sm font-medium">معدل التحويل ونسبة النجاح</span>
            <TrendingUp className="w-5 h-5 text-purple-500" />
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-white">
            {conversionRate}%
          </div>
          <div className="text-xs text-purple-600 dark:text-purple-400 mt-2 font-medium">من إجمالي الصفقات المنتهية</div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex items-center gap-3 bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
        <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="ابحث باسم العميل، تفاصيل الفرصة البيعية، أو الهاتف..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent border-0 outline-none text-sm text-gray-900 dark:text-white placeholder-gray-400"
        />
      </div>

      {/* Kanban Board Layout */}
      {isLoading ? (
        <div className="flex justify-center items-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
        </div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin select-none">
          {STAGES.map((col) => {
            const colDeals = filteredDeals.filter((d) => d.stage === col.id)

            return (
              <div
                key={col.id}
                className="flex-shrink-0 w-80 bg-gray-100/50 dark:bg-gray-950/40 p-4 rounded-3xl flex flex-col max-h-[600px] border border-gray-200/50 dark:border-gray-800/40"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-200 dark:border-gray-800">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${col.id === 'won' ? 'bg-emerald-500' : col.id === 'lost' ? 'bg-red-500' : 'bg-primary-500'}`} />
                    <h3 className="font-bold text-gray-800 dark:text-gray-200 text-sm">
                      {col.name}
                    </h3>
                  </div>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
                    {colDeals.length}
                  </span>
                </div>

                {/* Column Cards Container */}
                <div className="space-y-3 overflow-y-auto flex-1 pr-1 pl-1 scrollbar-thin">
                  {colDeals.length === 0 ? (
                    <div className="py-8 text-center text-xs text-gray-400 dark:text-gray-500 bg-white/40 dark:bg-gray-900/20 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
                      لا توجد صفقات هنا
                    </div>
                  ) : (
                    colDeals.map((deal) => (
                      <div
                        key={deal.id}
                        className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200/60 dark:border-gray-800/60 shadow-sm hover:shadow-md transition-all group relative"
                      >
                        {/* Delete Deal Button */}
                        <button
                          type="button"
                          onClick={() => handleDeleteDeal(deal.id)}
                          className="absolute left-2.5 top-2.5 opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20"
                          title="حذف الفرصة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                        <div className="text-xs font-semibold text-primary-600 dark:text-primary-400 mb-1 flex items-center gap-1">
                          <Briefcase className="w-3.5 h-3.5" />
                          <span>{deal.dealName}</span>
                        </div>

                        <h4 className="font-bold text-gray-900 dark:text-white text-sm mb-2">
                          {deal.clientName}
                        </h4>

                        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-3">
                          <span className="font-semibold text-gray-900 dark:text-gray-200">
                            {deal.value.toLocaleString('ar-EG')} ج.م
                          </span>
                          {deal.phone && (
                            <span className="flex items-center gap-1" dir="ltr">
                              {deal.phone}
                              <Phone className="w-3 h-3 text-gray-400" />
                            </span>
                          )}
                        </div>

                        {/* Dropdown/Quick move stage controls */}
                        <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-1">
                          <span className="text-[10px] text-gray-400">نقل المرحلة:</span>
                          <select
                            value={deal.stage}
                            onChange={(e) => handleMoveStage(deal.id, e.target.value as Deal['stage'])}
                            className="text-[11px] bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-1.5 py-0.5 outline-none font-medium text-gray-700 dark:text-gray-300 cursor-pointer"
                          >
                            {STAGES.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Add Deal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 dark:border-gray-800 pb-3">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                إضافة فرصة بيعية جديدة
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddDeal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                  اسم العميل المحتمل
                </label>
                <input
                  type="text"
                  required
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="مثال: أحمد عبد الله"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-850 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                  تفاصيل الفرصة / الصفقة
                </label>
                <input
                  type="text"
                  required
                  value={dealName}
                  onChange={(e) => setDealName(e.target.value)}
                  placeholder="مثال: تركيب نظام حماية للمحل"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-850 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                    القيمة المتوقعة (ج.م)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder="مثال: 5000"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-850 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                    رقم الهاتف
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="مثال: 01012345678"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-850 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1.5">
                  المرحلة الابتدائية
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as Deal['stage'])}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-850 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none cursor-pointer"
                >
                  {STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm transition-colors mt-2"
              >
                إضافة الفرصة البيعية
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
