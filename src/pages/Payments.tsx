import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Plus, ArrowLeft, Search, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getPayments } from '@/api/payments'
import { formatCurrency, formatDate, normalizeSearchText } from '@/lib/utils'
import { cn } from '@/lib/utils'
import PaymentMethodBadge from '@/components/PaymentMethodBadge'
import { businessConfig } from '@/config/business'

const label = businessConfig.features.subAccountLabel

export default function Payments() {
  const [search, setSearch] = useState('')
  const [filterDate, setFilterDate] = useState('')

  const { data, isLoading } = useQuery({
    queryKey: ['payments'],
    queryFn: () =>
      getPayments({
        limit: 200,
      }),
  })

  const allPayments = (data?.data ?? []).sort((a, b) => {
    const da = new Date(a.payment_date + 'T00:00:00').getTime()
    const db = new Date(b.payment_date + 'T00:00:00').getTime()
    if (db !== da) return db - da
    return b.id - a.id
  })

  const payments = useMemo(() => {
    let result = allPayments
    const norm = normalizeSearchText(search)
    if (norm) {
      result = result.filter(
        (p) =>
          normalizeSearchText(p.client_name ?? '').includes(norm) ||
          normalizeSearchText(p.barn_name ?? '').includes(norm)
      )
    }
    if (filterDate) {
      result = result.filter((p) => p.payment_date.startsWith(filterDate))
    }
    return result
  }, [allPayments, search, filterDate])

  const activeFilters = (search ? 1 : 0) + (filterDate ? 1 : 0)

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold">سجل السداد</h1>
          {!isLoading && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {payments.length} من {allPayments.length} سداد
            </p>
          )}
        </div>
        <Link
          to="/payments/new"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:from-primary-700 hover:to-primary-600 shadow-sm shadow-primary-500/10 hover:shadow-primary-500/20 active:scale-[0.98] transition-all font-medium"
        >
          <Plus className="w-4 h-4" />
          تسجيل سداد
        </Link>
      </div>

      {/* Search + filter bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`بحث بالعميل أو ال${label}...`}
            className="w-full py-2.5 pr-10 pl-4 rounded-xl border border-gray-300 dark:border-gray-700/50 bg-white dark:bg-gray-800/50 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm transition-all"
          />
        </div>
        <div className="relative">
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="w-full sm:w-44 py-2.5 px-3 rounded-xl border border-gray-300 dark:border-gray-700/50 bg-white dark:bg-gray-800/50 focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 text-sm transition-all"
          />
        </div>
        {activeFilters > 0 && (
          <button
            type="button"
            onClick={() => { setSearch(''); setFilterDate('') }}
            className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700/50 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/70 transition-colors"
          >
            <X className="w-4 h-4" />
            مسح الفلاتر
            <span className={cn(
              'inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold',
              'bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300'
            )}>
              {activeFilters}
            </span>
          </button>
        )}
      </div>

      <div className="responsive-table-container">
        {isLoading ? (
          <div className="p-8 space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-14 bg-gray-200 dark:bg-gray-700/40 rounded-xl animate-pulse"
              />
            ))}
          </div>
        ) : payments.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-500 dark:text-gray-400 mb-2">
              {activeFilters > 0 ? 'لا توجد نتائج للبحث الحالي' : 'لا يوجد سداد مسجّل.'}
            </p>
            {activeFilters > 0 && (
              <button
                type="button"
                onClick={() => { setSearch(''); setFilterDate('') }}
                className="text-sm text-primary-600 dark:text-primary-400 hover:underline"
              >
                مسح الفلاتر
              </button>
            )}
          </div>
        ) : (
          <table className="responsive-table">
            <thead>
              <tr>
                <th className="text-right">التاريخ</th>
                <th className="text-right">العميل</th>
                {businessConfig.features.subAccounts && (
                  <th className="text-right">{label}</th>
                )}
                <th className="text-right">المبلغ</th>
                <th className="text-right">طريقة السداد</th>
                <th className="w-24"></th>
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td>{formatDate(p.payment_date)}</td>
                  <td className="font-medium">
                    {p.client_id ? (
                      <Link
                        to={`/clients/${p.client_id}`}
                        className="text-primary-600 dark:text-primary-400 hover:underline"
                      >
                        {p.client_name ?? `#${p.client_id}`}
                      </Link>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                  {businessConfig.features.subAccounts && (
                    <td>
                      {p.barn_id != null ? (
                        <Link
                          to={`/sub-accounts/${p.barn_id}`}
                          className="text-primary-600 dark:text-primary-400 hover:underline"
                        >
                          {p.barn_name ?? `#${p.barn_id}`}
                        </Link>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                  )}
                  <td className="font-bold text-gray-900 dark:text-gray-100">
                    {formatCurrency(p.amount)}
                  </td>
                  <td>
                    <PaymentMethodBadge method={p.payment_method} />
                  </td>
                  <td className="text-left">
                    <Link
                      to={`/payments/${p.id}`}
                      className="inline-flex items-center gap-1 text-primary-600 dark:text-primary-400 hover:underline font-medium"
                    >
                      عرض
                      <ArrowLeft className="w-4 h-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
