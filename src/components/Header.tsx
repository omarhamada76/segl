import { useState, useRef, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, Menu, Moon, Sun, User, Settings, Bell, AlertTriangle, AlertCircle, Clock, Search, Plus, RotateCcw, FileText, Package, Users, Loader2, Calculator as CalculatorIcon, LayoutGrid, Target, Store } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/api/client'
import { formatCurrency } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { canViewFinancials } from '@/lib/roles'
import { useAuthStore } from '@/stores/auth'
import { features } from '@/config/business'
import { LogoTextWhite } from '@/components/Logo'
import { getProducts } from '@/api/products'
import { getClients } from '@/api/clients'
import { getInvoices } from '@/api/invoices'
import { getDashboardStats } from '@/api/dashboard'
import { getWarehouses } from '@/api/warehouses'
import { useWarehouseStore } from '@/stores/warehouseStore'
import Calculator from '@/components/Calculator'

interface HeaderProps {
  onMenuClick?: () => void
}

export default function Header({ onMenuClick }: HeaderProps) {
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  
  // User & Notification Dropdown State
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const userMenuRef = useRef<HTMLDivElement>(null)
  const notificationsRef = useRef<HTMLDivElement>(null)
  
  // Quick Actions Dropdown State
  const [quickOpen, setQuickOpen] = useState(false)
  const quickActionsRef = useRef<HTMLDivElement>(null)

  // Search State
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<{ products: any[]; clients: any[]; invoices: any[] }>({
    products: [],
    clients: [],
    invoices: [],
  })
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false)
  
  const searchRef = useRef<HTMLDivElement>(null)
  const mobileSearchRef = useRef<HTMLDivElement>(null)
  
  const [dark, setDark] = useState(() => {
    if (typeof document === 'undefined') return false
    return document.documentElement.classList.contains('dark')
  })

  // Calculator Toggler
  const [calcOpen, setCalcOpen] = useState(false)

  // Warehouse Switcher State
  const activeWarehouseId = useWarehouseStore((s) => s.activeWarehouseId)
  const setActiveWarehouseId = useWarehouseStore((s) => s.setActiveWarehouseId)
  const [warehouseMenuOpen, setWarehouseMenuOpen] = useState(false)
  const warehouseMenuRef = useRef<HTMLDivElement>(null)

  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: getWarehouses,
    enabled: !!user,
  })

  // Daily Target State
  const [dailyTarget, setDailyTarget] = useState(() => {
    const saved = localStorage.getItem('business-dashboard-daily-target-goal')
    return saved ? Number(saved) : 10000
  })
  const [targetInputOpen, setTargetInputOpen] = useState(false)
  const [targetInputValue, setTargetInputValue] = useState(String(dailyTarget))
  const targetRef = useRef<HTMLDivElement>(null)

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], [])
  const { data: todayStats } = useQuery({
    queryKey: ['today-stats', todayStr],
    queryFn: () => getDashboardStats({ from: todayStr, to: todayStr }),
    refetchInterval: 30000, // refresh every 30 seconds
    enabled: !!user,
  })

  const todaySales = todayStats?.total_sales ?? 0
  const targetPercent = Math.min(100, Math.round((todaySales / dailyTarget) * 100))

  const handleUpdateTarget = (e: React.FormEvent) => {
    e.preventDefault()
    const val = Number(targetInputValue)
    if (val > 0) {
      setDailyTarget(val)
      localStorage.setItem('business-dashboard-daily-target-goal', String(val))
      setTargetInputOpen(false)
    }
  }

  const { data: alerts } = useQuery({
    queryKey: ['notifications-alerts'],
    queryFn: () => api.get<{ expiring: any[]; lowStock: any[]; overlimit: any[] }>('/notifications/alerts'),
    refetchInterval: 60000,
    enabled: !!user,
  })

  // Debounced Search Lookup
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults({ products: [], clients: [], invoices: [] })
      return
    }
    setSearchLoading(true)
    const delayDebounce = setTimeout(async () => {
      try {
        const query = searchQuery.trim()
        const [prodRes, clientRes, invRes] = await Promise.all([
          getProducts({ search: query, limit: 5 }),
          getClients({ search: query, limit: 5 }),
          getInvoices({ search: query, limit: 5 }),
        ])
        
        setSearchResults({
          products: prodRes?.data || [],
          clients: clientRes?.data || [],
          invoices: invRes?.data || [],
        })
      } catch (e) {
        console.error('Failed to search:', e)
      } finally {
        setSearchLoading(false)
      }
    }, 300)
    
    return () => clearTimeout(delayDebounce)
  }, [searchQuery])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setUserMenuOpen(false)
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) setNotificationsOpen(false)
      if (quickActionsRef.current && !quickActionsRef.current.contains(e.target as Node)) setQuickOpen(false)
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false)
      if (mobileSearchRef.current && !mobileSearchRef.current.contains(e.target as Node) && !(e.target as Element).closest('[aria-label="بحث"]')) setMobileSearchOpen(false)
      if (warehouseMenuRef.current && !warehouseMenuRef.current.contains(e.target as Node)) setWarehouseMenuOpen(false)
      if (targetRef.current && !targetRef.current.contains(e.target as Node)) setTargetInputOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const toggleDark = () => {
    const newDark = !dark
    document.documentElement.classList.toggle('dark', newDark)
    setDark(newDark)
    localStorage.setItem('theme', newDark ? 'dark' : 'light')
  }

  const renderSearchResults = () => {
    return (
      <>
        {/* Products section */}
        {searchResults.products.length > 0 && (
          <div>
            <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase px-2 mb-1">المنتجات</div>
            <div className="space-y-0.5">
              {searchResults.products.map((prod: any) => (
                <Link
                  key={prod.id}
                  to={`/inventory?search=${encodeURIComponent(prod.name)}`}
                  className="flex items-center justify-between px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700/40 rounded-lg text-xs"
                  onClick={() => { setSearchOpen(false); setMobileSearchOpen(false); }}
                >
                  <div className="flex items-center gap-2">
                    <Package className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />
                    <span className="font-semibold truncate max-w-[180px]">{prod.name}</span>
                  </div>
                  <span className="text-[10px] bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded text-gray-500 dark:text-gray-400 font-bold">
                    {prod.stock} {prod.unit || 'وحدة'}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Clients section */}
        {searchResults.clients.length > 0 && (
          <div>
            <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase px-2 mb-1">العملاء</div>
            <div className="space-y-0.5">
              {searchResults.clients.map((client: any) => (
                <Link
                  key={client.id}
                  to={`/clients/${client.id}`}
                  className="flex items-center justify-between px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700/40 rounded-lg text-xs"
                  onClick={() => { setSearchOpen(false); setMobileSearchOpen(false); }}
                >
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                    <span className="font-semibold truncate max-w-[180px]">{client.name}</span>
                  </div>
                  <span className="text-[10px] text-gray-400">
                    {client.phone || 'بدون هاتف'}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Invoices section */}
        {searchResults.invoices.length > 0 && (
          <div>
            <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase px-2 mb-1">الفواتير</div>
            <div className="space-y-0.5">
              {searchResults.invoices.map((inv: any) => (
                <Link
                  key={inv.id}
                  to={`/invoices/${inv.id}`}
                  className="flex items-center justify-between px-2 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700/40 rounded-lg text-xs"
                  onClick={() => { setSearchOpen(false); setMobileSearchOpen(false); }}
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                    <span className="font-semibold truncate max-w-[180px]">فاتورة #{inv.id}</span>
                  </div>
                  <span className="text-[10px] text-gray-400">
                    {inv.client_name || 'عميل نقدي'}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </>
    )
  }

  return (
    <>
    <header className="h-16 flex items-center justify-between px-3 sm:px-4 border-b border-blue-700/50 dark:border-zinc-800/50 bg-[#1e70e6] dark:bg-zinc-950/95 text-white flex-shrink-0 relative">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="md:hidden p-2.5 -m-2.5 rounded-xl text-white hover:bg-white/10 dark:hover:bg-white/10 touch-manipulation transition-colors"
          onClick={onMenuClick}
          aria-label="فتح القائمة"
        >
          <Menu className="w-6 h-6" />
        </button>
        <LogoTextWhite className="md:hidden h-12 w-auto text-white" />

        {/* Quick Actions Dropdown */}
        <div className="relative" ref={quickActionsRef}>
          <button
            type="button"
            onClick={() => setQuickOpen((o) => !o)}
            className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-2.5 text-[var(--text-primary)] transition-all hover:bg-white/[0.08]"
            aria-label="إجراء سريع"
          >
            <Plus className="w-5 h-5" />
          </button>
          
          {quickOpen && (
            <div className="absolute top-full right-0 mt-3 py-1.5 w-52 glass-modal rounded-2xl shadow-2xl z-50 text-gray-800 dark:text-gray-100" dir="rtl">
              <div className="px-3.5 py-1.5 border-b border-gray-100/50 dark:border-gray-700/50 mb-1">
                <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">إجراءات سريعة</p>
              </div>
              <Link
                to="/invoices/new"
                className="flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold hover:bg-gray-50/70 dark:hover:bg-gray-700/50 transition-colors rounded-xl mx-1"
                onClick={() => setQuickOpen(false)}
              >
                <FileText className="w-4 h-4 text-primary-500 flex-shrink-0" />
                <span>فاتورة بيع جديدة</span>
              </Link>
              <Link
                to="/receipt/new"
                className="flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold hover:bg-gray-50/70 dark:hover:bg-gray-700/50 transition-colors rounded-xl mx-1"
                onClick={() => setQuickOpen(false)}
              >
                <Package className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                <span>استلام بضاعة جديدة</span>
              </Link>
              {features.returns && (
                <Link
                  to="/returns/new"
                  className="flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold hover:bg-gray-50/70 dark:hover:bg-gray-700/50 transition-colors rounded-xl mx-1"
                  onClick={() => setQuickOpen(false)}
                >
                  <RotateCcw className="w-4 h-4 text-amber-500 flex-shrink-0" />
                  <span>مرتجع مبيعات</span>
                </Link>
              )}
              <Link
                to="/clients?add=true"
                className="flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold hover:bg-gray-50/70 dark:hover:bg-gray-700/50 transition-colors rounded-xl mx-1"
                onClick={() => setQuickOpen(false)}
              >
                <Users className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                <span>إضافة عميل جديد</span>
              </Link>
            </div>
          )}
        </div>

        {/* Warehouse Switcher */}
        <div className="relative hidden md:block" ref={warehouseMenuRef}>
          <button
            type="button"
            onClick={() => setWarehouseMenuOpen((o) => !o)}
            className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-[var(--text-primary)] transition-all hover:bg-white/[0.08]"
          >
            <Store className="w-4 h-4 flex-shrink-0" />
            <span>{warehouses.find((w) => String(w.id) === String(activeWarehouseId))?.name_ar || 'اختر المخزن'}</span>
          </button>
          
          {warehouseMenuOpen && (
            <div className="absolute top-full right-0 mt-2 py-1 w-48 glass-modal rounded-xl shadow-2xl z-50 text-gray-800 dark:text-gray-100" dir="rtl">
              <div className="px-3 py-1.5 border-b border-gray-100/50 dark:border-gray-700/50 mb-1">
                <p className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase">تبديل المخزن النشط</p>
              </div>
              {warehouses.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => {
                    setActiveWarehouseId(String(w.id));
                    setWarehouseMenuOpen(false);
                  }}
                  className={cn(
                    "flex items-center gap-2 w-full px-3 py-2 text-xs text-right hover:bg-gray-50/70 dark:hover:bg-gray-700/50 transition-colors rounded-lg",
                    String(w.id) === String(activeWarehouseId) && "text-primary-500 font-bold bg-primary-50/30 dark:bg-primary-950/20"
                  )}
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>{w.name_ar}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Daily Target Progress Ring */}
        <div className="relative hidden md:flex items-center gap-2 group" ref={targetRef}>
          <button
            type="button"
            onDoubleClick={() => {
              setTargetInputValue(String(dailyTarget));
              setTargetInputOpen(true);
            }}
            className="relative flex items-center justify-center h-9 w-9 rounded-xl hover:bg-white/10 dark:hover:bg-white/10 transition-colors cursor-pointer"
            title="هدف المبيعات اليومي (انقر مرتين للتعديل)"
          >
            <svg className="w-6 h-6 transform -rotate-90">
              <circle
                cx="12"
                cy="12"
                r="9"
                className="text-white/25"
                strokeWidth="2.5"
                stroke="currentColor"
                fill="transparent"
              />
              <circle
                cx="12"
                cy="12"
                r="9"
                className="text-emerald-300 transition-all duration-500"
                strokeWidth="2.5"
                strokeDasharray={2 * Math.PI * 9}
                strokeDashoffset={2 * Math.PI * 9 * (1 - targetPercent / 100)}
                strokeLinecap="round"
                stroke="currentColor"
                fill="transparent"
              />
            </svg>
            <span className="absolute text-[8px] font-bold text-white">{targetPercent}%</span>
          </button>
          
          <div className="absolute top-full right-0 mt-2 p-2.5 w-60 glass-modal rounded-xl shadow-xl z-50 text-[11px] leading-relaxed hidden group-hover:block pointer-events-none text-gray-800 dark:text-gray-100" dir="rtl">
            <div className="font-bold flex items-center gap-1.5 text-primary-500 mb-1">
              <Target className="w-3.5 h-3.5" />
              <span>هدف المبيعات اليومي</span>
            </div>
            <div>مبيعات اليوم: <span className="font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(todaySales)}</span></div>
            <div>الهدف الحالي: <span className="font-bold text-gray-600 dark:text-gray-300">{formatCurrency(dailyTarget)}</span></div>
            <div className="text-[9px] text-gray-400 mt-1">انقر مرتين على الدائرة لتحديث الهدف</div>
          </div>

          {targetInputOpen && (
            <div className="absolute top-full right-0 mt-2 p-3 w-56 glass-modal rounded-xl shadow-2xl z-50 text-gray-800 dark:text-gray-100" dir="rtl">
              <form onSubmit={handleUpdateTarget} className="space-y-2">
                <label className="block text-[10px] font-bold text-gray-400">تحديث الهدف اليومي (ج.م)</label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    className="flex-1 px-2.5 py-1 text-xs bg-gray-50 dark:bg-black/20 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none"
                    value={targetInputValue}
                    onChange={(e) => setTargetInputValue(e.target.value)}
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="px-3 py-1 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-xs font-bold"
                  >
                    حفظ
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Global Search Bar (Desktop) */}
      <div className="relative flex-1 max-w-md mx-6 hidden md:block" ref={searchRef}>
        <div className="relative">
          <input
            type="text"
            placeholder="البحث السريع (منتج، عميل، فاتورة)..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setSearchOpen(true); }}
            onFocus={() => setSearchOpen(true)}
            className="w-full pl-3 pr-10 py-1.5 bg-white/10 dark:bg-black/15 border border-white/20 rounded-xl text-white placeholder-white/60 focus:outline-none focus:bg-white focus:text-gray-900 focus:placeholder-gray-400 focus:ring-2 focus:ring-primary-500/20 text-xs transition-all duration-200"
          />
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70 pointer-events-none" />
          {searchLoading && <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin text-white/70" />}
        </div>
        {/* Search Results Dropdown */}
        {searchOpen && searchQuery.trim() && (
          <div className="absolute top-full right-0 left-0 mt-2 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700/50 z-50 max-h-[380px] overflow-y-auto p-2 space-y-3" dir="rtl">
            {searchLoading && (
              <div className="flex items-center justify-center py-6 gap-2 text-xs text-gray-400">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>جاري البحث...</span>
              </div>
            )}
            {!searchLoading && searchResults.products.length === 0 && searchResults.clients.length === 0 && searchResults.invoices.length === 0 && (
              <div className="text-center py-6 text-xs text-gray-400">لا توجد نتائج مطابقة</div>
            )}
            {!searchLoading && renderSearchResults()}
          </div>
        )}
      </div>

      <div className="flex-1 md:hidden" />

      <div className="flex items-center gap-1 sm:gap-2">

        {/* Scanner Active Badge — only shown when barcode feature is enabled */}
        {features.barcode && (
          <div
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-white border border-white/20"
            title="قارئ الباركود نشط"
          >
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse-glow flex-shrink-0" />
            <span className="text-xs font-medium whitespace-nowrap">الماسح نشط</span>
          </div>
        )}

        {/* Mobile Search Button */}
        <button
          type="button"
          onClick={() => setMobileSearchOpen(true)}
          className="md:hidden p-2.5 rounded-xl text-white hover:bg-white/10 dark:hover:bg-white/10 touch-manipulation transition-colors"
          aria-label="بحث"
        >
          <Search className="w-5 h-5" />
        </button>

        {/* Calculator Button */}
        <button
          type="button"
          onClick={() => setCalcOpen((o) => !o)}
          className={cn(
            "p-2.5 rounded-xl text-white hover:bg-white/10 dark:hover:bg-white/10 touch-manipulation transition-colors",
            calcOpen && "bg-white/15"
          )}
          aria-label="الحاسبة السريعة"
        >
          <CalculatorIcon className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={toggleDark}
          className="p-2.5 rounded-xl text-white hover:bg-white/10 dark:hover:bg-white/10 touch-manipulation transition-colors"
          aria-label={dark ? 'وضع فاتح' : 'وضع داكن'}
        >
          {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Alerts / Notifications Drawer */}
        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            onClick={() => setNotificationsOpen((o) => !o)}
            className="p-2.5 rounded-xl text-white hover:bg-white/10 dark:hover:bg-white/10 touch-manipulation transition-colors relative"
            aria-label="التنبيهات"
          >
            <Bell className="w-5 h-5" />
            {((alerts?.expiring?.length ?? 0) + (alerts?.lowStock?.length ?? 0) + (alerts?.overlimit?.length ?? 0)) > 0 && (
              <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-[#1e70e6] dark:ring-[#1552ab] animate-pulse" />
            )}
          </button>

          {/* Alerts list dropdown */}
          <div
            className={cn(
              'absolute top-full left-0 mt-3 py-3 px-3 w-80 max-w-[calc(100vw-2rem)] glass-modal rounded-2xl shadow-2xl z-50 text-gray-800 dark:text-gray-100',
              'transition-all origin-top-left max-h-[400px] overflow-y-auto',
              notificationsOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'
            )}
          >
            <div className="flex justify-between items-center mb-2.5 pb-2 border-b border-gray-100/50 dark:border-gray-700/50">
              <h3 className="font-bold text-sm">التنبيهات</h3>
              <span className="text-[10px] bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full font-bold">
                {((alerts?.expiring?.length ?? 0) + (alerts?.lowStock?.length ?? 0) + (alerts?.overlimit?.length ?? 0))} جديد
              </span>
            </div>
            
            {((alerts?.expiring?.length ?? 0) + (alerts?.lowStock?.length ?? 0) + (alerts?.overlimit?.length ?? 0)) === 0 ? (
              <div className="py-6 text-center text-gray-400 dark:text-gray-500">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-xs">لا توجد تنبيهات نشطة حالياً</p>
              </div>
            ) : (
              <div className="space-y-4" dir="rtl">
                {/* 1. Low stock alerts */}
                {alerts?.lowStock && alerts.lowStock.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-bold text-red-600 dark:text-red-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      منتجات منخفضة المخزون
                    </h4>
                    <div className="space-y-1">
                      {alerts.lowStock.map((item: any) => (
                        <div key={item.id} className="text-xs flex justify-between bg-red-50/50 dark:bg-red-950/10 p-1.5 rounded border border-red-100/50 dark:border-red-900/30">
                          <span className="font-semibold text-gray-800 dark:text-gray-300 truncate max-w-[140px]">{item.name}</span>
                          <span className="text-red-600 dark:text-red-400 font-bold">المتبقي: {item.unit_type === 'bulk' ? `${item.total_kg} كجم` : `${item.total_qty} قطع`}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 2. Expiring batches alerts */}
                {alerts?.expiring && alerts.expiring.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      منتجات تقترب صلاحيتها من الانتهاء
                    </h4>
                    <div className="space-y-1">
                      {alerts.expiring.map((batch: any) => (
                        <div key={batch.id} className="text-xs flex justify-between bg-amber-50/50 dark:bg-amber-950/10 p-1.5 rounded border border-amber-100/50 dark:border-amber-900/30">
                          <span className="font-semibold text-gray-800 dark:text-gray-300 truncate max-w-[140px]">{batch.product_name}</span>
                          <span className="text-amber-600 dark:text-amber-400 font-bold">تنتهي: {batch.expiry_date}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Clients exceeding limit */}
                {alerts?.overlimit && alerts.overlimit.length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      عملاء تجاوزوا الحد الائتماني
                    </h4>
                    <div className="space-y-1">
                      {alerts.overlimit.map((client: any) => (
                        <div key={client.id} className="text-xs flex justify-between bg-indigo-50/50 dark:bg-indigo-950/10 p-1.5 rounded border border-indigo-100/50 dark:border-indigo-900/30">
                          <span className="font-semibold text-gray-800 dark:text-gray-300 truncate max-w-[140px]">{client.name}</span>
                          <span className="text-indigo-600 dark:text-indigo-400 font-bold">تجاوز بـ: {formatCurrency(client.balance - client.credit_limit)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setUserMenuOpen((o) => !o)}
            className="flex items-center gap-2.5 p-1 rounded-xl text-white hover:bg-white/10 dark:hover:bg-white/10 touch-manipulation min-h-[44px] transition-colors"
          >
            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-primary-500 to-indigo-600 text-white flex items-center justify-center font-bold text-xs ring-2 ring-white/20 dark:ring-zinc-800 shrink-0">
              {((user?.display_name || user?.email || 'U').trim().substring(0, 1).toUpperCase())}
            </div>
            <span className="hidden sm:inline text-sm truncate max-w-[120px] md:max-w-[180px] font-semibold">
              {user?.display_name || user?.email}
            </span>
          </button>
          <div
            className={cn(
              'absolute top-full left-0 mt-3 py-1.5 w-56 max-w-[calc(100vw-2rem)] glass-modal rounded-2xl shadow-2xl z-50 text-gray-800 dark:text-gray-100',
              'transition-all origin-top-left',
              userMenuOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0 pointer-events-none'
            )}
          >
            <div className="px-3 py-2 border-b border-gray-100/50 dark:border-gray-700/50 mb-1 sm:hidden">
              <p className="text-xs font-bold text-gray-500 uppercase">المستخدم</p>
              <p className="text-sm font-semibold truncate">{user?.display_name || user?.email}</p>
            </div>
            {canViewFinancials(user?.role) && (
              <Link
                to="/settings"
                className="flex items-center gap-3 px-4 py-3 text-sm font-medium hover:bg-gray-50/70 dark:hover:bg-gray-700/50 transition-colors rounded-xl mx-1"
                onClick={() => setUserMenuOpen(false)}
              >
                <Settings className="w-4 h-4 text-gray-400" />
                <span>الإعدادات</span>
              </Link>
            )}
            <button
              type="button"
              className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium hover:bg-red-50/70 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-colors text-right rounded-xl mx-1"
              onClick={() => {
                logout()
                setUserMenuOpen(false)
              }}
            >
              <LogOut className="w-4 h-4" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </div>
      </div>
    </header>

    {/* Mobile Search Modal */}
    {mobileSearchOpen && (
      <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden flex justify-center pt-16 px-4">
        <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]" ref={mobileSearchRef}>
          <div className="flex items-center border-b border-gray-100 dark:border-gray-700/50 p-3 gap-2">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="البحث عن منتج، عميل، فاتورة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-gray-800 dark:text-white placeholder-gray-400 focus:outline-none text-sm"
              autoFocus
              dir="rtl"
            />
            {searchLoading && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
            <button 
              type="button" 
              onClick={() => { setMobileSearchOpen(false); setSearchQuery(''); }}
              className="text-xs text-red-500 hover:text-red-700 dark:hover:text-red-400 font-bold px-2"
            >
              إغلاق
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-3 text-gray-800 dark:text-gray-100">
            {searchLoading && (
              <div className="flex items-center justify-center py-8 gap-2 text-sm text-gray-400">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>جاري البحث...</span>
              </div>
            )}
            {!searchLoading && searchQuery.trim() && searchResults.products.length === 0 && searchResults.clients.length === 0 && searchResults.invoices.length === 0 && (
              <div className="text-center py-8 text-xs text-gray-400">لا توجد نتائج مطابقة</div>
            )}
            {!searchLoading && renderSearchResults()}
          </div>
        </div>
      </div>
    )}

    {calcOpen && <Calculator onClose={() => setCalcOpen(false)} />}
    </>
  )
}
