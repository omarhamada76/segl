import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/api/client'
import {
  History,
  Search,
  User,
  PlusCircle,
  XCircle,
  Edit2,
  Trash2,
  UserPlus,
  UserMinus,
  Calendar,
  X,
  Eye,
} from 'lucide-react'

interface AuditLog {
  id: number
  user_id: string
  user_email: string
  action: string
  entity_type: string
  entity_id: string
  details: Record<string, any> | null
  created_at: string
}

function getActionIcon(action: string) {
  if (action.endsWith('.create')) {
    if (action.startsWith('client.')) return <UserPlus className="w-5 h-5 text-emerald-500" />
    return <PlusCircle className="w-5 h-5 text-emerald-500" />
  }
  if (action.endsWith('.update')) return <Edit2 className="w-5 h-5 text-blue-500" />
  if (action.endsWith('.delete')) {
    if (action.startsWith('client.')) return <UserMinus className="w-5 h-5 text-red-500" />
    return <Trash2 className="w-5 h-5 text-red-500" />
  }
  if (action.endsWith('.cancel')) return <XCircle className="w-5 h-5 text-amber-500" />
  return <History className="w-5 h-5 text-gray-500" />
}

function translateAction(action: string): string {
  const map: Record<string, string> = {
    'invoice.create': 'إنشاء فاتورة',
    'invoice.cancel': 'إلغاء فاتورة',
    'invoice.update': 'تعديل فاتورة',
    'product.create': 'إنشاء منتج',
    'product.update': 'تعديل منتج',
    'product.delete': 'حذف منتج',
    'client.create': 'إضافة عميل',
    'client.update': 'تعديل عميل',
    'client.delete': 'حذف عميل',
    'payment.create': 'تسجيل دفعة',
    'payment.delete': 'إلغاء دفعة',
  }
  return map[action] || action
}

export default function AuditLogs() {
  const [search, setSearch] = useState('')
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null)

  const { data: logs = [], isLoading } = useQuery<AuditLog[]>({
    queryKey: ['audit-logs'],
    queryFn: () => api.get<AuditLog[]>('/audit-logs'),
  })

  const filteredLogs = logs.filter(
    (log) =>
      log.user_email?.toLowerCase().includes(search.toLowerCase()) ||
      log.action?.toLowerCase().includes(search.toLowerCase()) ||
      log.entity_type?.toLowerCase().includes(search.toLowerCase()) ||
      JSON.stringify(log.details ?? {}).includes(search)
  )

  return (
    <div className="space-y-6 animate-in fade-in duration-200" dir="rtl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
          <History className="w-8 h-8 text-primary-500" />
          سجل العمليات (Audit Logs)
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-2">
          مراقبة عمليات النظام الحساسة وتتبع حركات المبيعات وتعديلات الأصناف والعملاء
        </p>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-3 bg-white dark:bg-gray-900 p-4 rounded-3xl border border-gray-100 dark:border-gray-800 shadow-sm">
        <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="ابحث بالبريد الإلكتروني للعمل، نوع الإجراء، أو التفاصيل..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent border-0 outline-none text-sm text-gray-900 dark:text-white placeholder-gray-400"
        />
      </div>

      {/* Table Section */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-sm">
            <thead>
              <tr className="bg-gray-50/50 dark:bg-gray-950/20 text-gray-400 text-xs font-bold border-b border-gray-100 dark:border-gray-850">
                <th className="p-4 w-12 text-center">#</th>
                <th className="p-4">المستخدم</th>
                <th className="p-4">الإجراء</th>
                <th className="p-4">النوع المعني</th>
                <th className="p-4 text-center">المعرف</th>
                <th className="p-4">التاريخ والوقت</th>
                <th className="p-4 w-20 text-center">تفاصيل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-850">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">
                    جاري تحميل سجل العمليات...
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-gray-400">
                    لا توجد سجلات مطابقة للبحث.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log, index) => (
                  <tr
                    key={log.id}
                    className="hover:bg-gray-50/40 dark:hover:bg-gray-850/20 transition-colors"
                  >
                    <td className="p-4 text-center font-semibold text-gray-400">
                      {index + 1}
                    </td>
                    <td className="p-4 font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary-50 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 flex items-center justify-center font-bold text-xs uppercase">
                        {log.user_email?.substring(0, 2) ?? '??'}
                      </div>
                      <div className="flex flex-col">
                        <span>{log.user_email}</span>
                        <span className="text-[10px] text-gray-400">ID: {log.user_id}</span>
                      </div>
                    </td>
                    <td className="p-4 font-semibold text-gray-850 dark:text-gray-250">
                      <div className="flex items-center gap-2">
                        {getActionIcon(log.action)}
                        <span>{translateAction(log.action)}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                        {log.entity_type}
                      </span>
                    </td>
                    <td className="p-4 text-center font-semibold text-gray-400">
                      {log.entity_id || '—'}
                    </td>
                    <td className="p-4 text-gray-500 dark:text-gray-400">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        <span dir="ltr">
                          {new Date(log.created_at).toLocaleString('ar-EG', {
                            year: 'numeric',
                            month: 'numeric',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </span>
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedLog(log)}
                        className="p-2 rounded-xl text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-950/40 hover:text-primary-700 transition-colors"
                        title="عرض التفاصيل"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Details Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 dark:border-gray-800 pb-3">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                {getActionIcon(selectedLog.action)}
                <span>تفاصيل العملية #{selectedLog.id}</span>
              </h3>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                className="p-1 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 dark:bg-gray-950/40 p-4 rounded-2xl border border-gray-100 dark:border-gray-850">
                <div>
                  <span className="block text-xs text-gray-400 mb-1">المستخدم:</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">{selectedLog.user_email}</span>
                </div>
                <div>
                  <span className="block text-xs text-gray-400 mb-1">تاريخ العملية:</span>
                  <span className="font-semibold text-gray-855 dark:text-gray-200" dir="ltr">
                    {new Date(selectedLog.created_at).toLocaleString('ar-EG')}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-gray-400 mb-1">نوع الإجراء:</span>
                  <span className="font-bold text-primary-600 dark:text-primary-400">
                    {translateAction(selectedLog.action)} ({selectedLog.action})
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-gray-400 mb-1">معرّف الكيان:</span>
                  <span className="font-semibold text-gray-800 dark:text-gray-200">
                    {selectedLog.entity_type} #{selectedLog.entity_id || 'N/A'}
                  </span>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-gray-400 mb-2">البيانات الإضافية (Metadata):</span>
                {selectedLog.details ? (
                  <pre className="p-4 rounded-2xl bg-gray-900 text-emerald-400 text-xs overflow-auto max-h-60 font-mono text-right" dir="ltr">
                    {JSON.stringify(selectedLog.details, null, 2)}
                  </pre>
                ) : (
                  <div className="py-6 text-center text-xs text-gray-400 border border-dashed border-gray-200 dark:border-gray-800 rounded-2xl">
                    لا توجد بيانات تفصيلية متوفرة لهذه العملية
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
