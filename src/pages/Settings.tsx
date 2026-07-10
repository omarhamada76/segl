import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/api/client'
import { User, Moon, Sun, Percent, FileText, Download, Briefcase, Sliders } from 'lucide-react'
import { businessConfig, BusinessConfig } from '@/config/business'
import { moduleRegistry, useModulesStore } from '@/platform/modules'
import { useSettingsStore } from '@/platform/settings/store'

const BUSINESS_PRESETS: Record<string, { name: string; features: Record<string, boolean | string>; labels: Record<string, string> }> = {
  feed_poultry: {
    name: 'لوحة تحكم الأعلاف والدواجن',
    features: {
      subAccounts: true,
      subAccountLabel: 'عنبر',
      subAccountLabelPlural: 'عنابر',
      warehouses: true,
      suppliers: true,
      barcode: false,
      bulkProducts: true,
      expiryTracking: true,
      safeRegister: true,
      transfers: true,
      returns: true,
      discounts: true,
      billingCycles: true,
      deferredPayments: true,
    },
    labels: {
      client: 'عميل',
      clientPlural: 'العملاء',
      product: 'صنف',
      productPlural: 'الأصناف',
      invoice: 'فاتورة',
      invoicePlural: 'الفواتير',
      payment: 'سداد',
      paymentPlural: 'السداد',
      supplier: 'مورد',
      supplierPlural: 'الموردون',
      warehouse: 'مخزن',
      warehousePlural: 'المخازن',
      safe: 'الخزنة',
      receipt: 'إيصال',
      receiptPlural: 'الإيصالات',
    }
  },
  retail: {
    name: 'لوحة تحكم التجزئة والجملة',
    features: {
      subAccounts: false,
      subAccountLabel: 'فرع',
      subAccountLabelPlural: 'فروع',
      warehouses: true,
      suppliers: true,
      barcode: true,
      bulkProducts: false,
      expiryTracking: false,
      safeRegister: true,
      transfers: true,
      returns: true,
      discounts: true,
      billingCycles: false,
      deferredPayments: true,
    },
    labels: {
      client: 'عميل',
      clientPlural: 'العملاء',
      product: 'منتج',
      productPlural: 'المنتجات',
      invoice: 'فاتورة',
      invoicePlural: 'الفواتير',
      payment: 'سداد',
      paymentPlural: 'السداد',
      supplier: 'مورد',
      supplierPlural: 'الموردون',
      warehouse: 'مخزن',
      warehousePlural: 'المخازن',
      safe: 'الخزنة',
      receipt: 'إيصال',
      receiptPlural: 'الإيصالات',
    }
  },
  pharmacy: {
    name: 'لوحة تحكم الصيدلية',
    features: {
      subAccounts: false,
      subAccountLabel: 'فرع',
      subAccountLabelPlural: 'فروع',
      warehouses: true,
      suppliers: true,
      barcode: true,
      bulkProducts: false,
      expiryTracking: true,
      safeRegister: true,
      transfers: false,
      returns: true,
      discounts: true,
      billingCycles: false,
      deferredPayments: true,
    },
    labels: {
      client: 'مريض/عميل',
      clientPlural: 'المرضى/العملاء',
      product: 'دواء/مستحضر',
      productPlural: 'الأدوية/المستحضرات',
      invoice: 'روشتة/فاتورة',
      invoicePlural: 'الروشتات/الفواتير',
      payment: 'سداد',
      paymentPlural: 'السداد',
      supplier: 'شركة/مورد',
      supplierPlural: 'الشركات/الموردون',
      warehouse: 'مخزن/صيدلية',
      warehousePlural: 'المخازن/الصيدليات',
      safe: 'الخزنة/الدرج',
      receipt: 'إيصال',
      receiptPlural: 'الإيصالات',
    }
  },
  services: {
    name: 'لوحة تحكم الخدمات والشركات',
    features: {
      subAccounts: false,
      subAccountLabel: 'مشروع',
      subAccountLabelPlural: 'مشاريع',
      warehouses: false,
      suppliers: false,
      barcode: false,
      bulkProducts: false,
      expiryTracking: false,
      safeRegister: true,
      transfers: false,
      returns: false,
      discounts: true,
      billingCycles: true,
      deferredPayments: true,
    },
    labels: {
      client: 'عميل',
      clientPlural: 'العملاء',
      product: 'خدمة',
      productPlural: 'الخدمات',
      invoice: 'فاتورة خدمات',
      invoicePlural: 'فواتير الخدمات',
      payment: 'سداد',
      paymentPlural: 'السداد',
      supplier: 'مورد',
      supplierPlural: 'الموردون',
      warehouse: 'مخزن',
      warehousePlural: 'المخازن',
      safe: 'الخزنة',
      receipt: 'إيصال',
      receiptPlural: 'الإيصالات',
    }
  }
}

export default function Settings() {
  const user = useAuthStore((s) => s.user)
  const queryClient = useQueryClient()
  const installedModules = useModulesStore((s) => s.installedModules)
  const { setSetting, getSetting } = useSettingsStore()

  const updateSettingMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: unknown }) => {
      await api.patch('/settings', { [key]: String(value) })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['app-settings'] })
    },
  })
  const [dark, setDark] = useState(() => {
    if (typeof document === 'undefined') return false
    return document.documentElement.classList.contains('dark')
  })

  // Dynamic business config states
  const [configName, setConfigName] = useState(businessConfig.name)
  const [activeFeatures, setActiveFeatures] = useState({ ...businessConfig.features })
  const [activeLabels, setActiveLabels] = useState({ ...businessConfig.labels })
  const [activePreset, setActivePreset] = useState('')

  const handlePresetChange = (presetKey: string) => {
    setActivePreset(presetKey)
    if (presetKey && BUSINESS_PRESETS[presetKey]) {
      const preset = BUSINESS_PRESETS[presetKey]
      setConfigName(preset.name)
      // We want to merge the preset features and labels
      setActiveFeatures(prev => ({ ...prev, ...preset.features }))
      setActiveLabels(prev => ({ ...prev, ...preset.labels }))
    }
  }

  const saveConfig = useMutation({
    mutationKey: ['save-config'],
    mutationFn: async () => {
      const updatedConfig: Partial<BusinessConfig> = {
        ...businessConfig,
        name: configName,
        features: activeFeatures,
        labels: activeLabels,
      }
      await api.patch('/settings', { business_config: JSON.stringify(updatedConfig) })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['app-settings'] })
      alert('تم حفظ إعدادات النشاط بنجاح! سيتم تحديث الصفحة الآن.')
      window.location.reload()
    },
  })

  const { data: appSettings } = useQuery({
    queryKey: ['app-settings'],
    queryFn: () => api.get<Record<string, string>>('/settings'),
  })
  const [markupDraft, setMarkupDraft] = useState('')
  const [invoiceEditDaysDraft, setInvoiceEditDaysDraft] = useState('7')
  useEffect(() => {
    if (appSettings?.default_markup_percent != null) setMarkupDraft(appSettings.default_markup_percent)
  }, [appSettings?.default_markup_percent])
  useEffect(() => {
    if (appSettings?.invoice_edit_window_days != null) {
      setInvoiceEditDaysDraft(appSettings.invoice_edit_window_days)
    }
  }, [appSettings?.invoice_edit_window_days])

  const saveMarkup = useMutation({
    mutationFn: (val: string) => api.patch('/settings', { default_markup_percent: val }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['app-settings'] }),
  })

  const saveInvoiceEditWindow = useMutation({
    mutationFn: (val: string) => api.patch('/settings', { invoice_edit_window_days: val }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['app-settings'] }),
  })

  const [exporting, setExporting] = useState(false)

  async function handleExport() {
    setExporting(true)
    try {
      const data = await api.get<Record<string, unknown>>('/backup/export')
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const downloadAnchor = document.createElement('a')
      downloadAnchor.setAttribute('href', url)
      const dateStr = new Date().toISOString().slice(0, 10)
      downloadAnchor.setAttribute('download', `business-backup-${dateStr}.json`)
      document.body.appendChild(downloadAnchor)
      downloadAnchor.click()
      downloadAnchor.remove()
      URL.revokeObjectURL(url)
    } catch (err: any) {
      console.error(err)
      alert(err?.message || 'فشل في تصدير البيانات')
    } finally {
      setExporting(false)
    }
  }

  function toggleDark() {
    const newDark = !dark
    document.documentElement.classList.toggle('dark', newDark)
    setDark(newDark)
    localStorage.setItem('theme', newDark ? 'dark' : 'light')
  }

  return (
    <div className="space-y-8 max-w-xl" dir="rtl">
      <h1 className="text-2xl font-bold">الإعدادات</h1>

      <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <User className="w-5 h-5" />
          الملف الشخصي
        </h2>
        <div className="space-y-2 text-sm">
          <p>
            <span className="text-gray-500 dark:text-gray-400">البريد: </span>
            <span className="font-medium" dir="ltr">{user?.email}</span>
          </p>
          <p>
            <span className="text-gray-500 dark:text-gray-400">الاسم: </span>
            <span className="font-medium">{user?.display_name ?? '—'}</span>
          </p>
          <p>
            <span className="text-gray-500 dark:text-gray-400">الدور: </span>
            <span className="font-medium">{user?.role}</span>
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 space-y-6">
        <h2 className="text-lg font-semibold flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-3">
          <Briefcase className="w-5 h-5 text-primary-500" />
          تخصيص النشاط التجاري (ERP/CRM)
        </h2>

        <div>
          <label className="block text-sm font-medium mb-1.5 text-gray-700 dark:text-gray-300">
            اختر قالب النشاط التجاري (Preset)
          </label>
          <select
            value={activePreset}
            onChange={(e) => handlePresetChange(e.target.value)}
            className="w-full px-3.5 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm focus:border-primary-500 focus:ring-1 focus:ring-primary-500"
          >
            <option value="">-- اختر قالباً للتطبيق التلقائي --</option>
            <option value="retail">التجزئة والجملة العامة (محلات، معارض بضائع)</option>
            <option value="pharmacy">الصيدلية ومستحضرات التجميل والمستلزمات الطبية</option>
            <option value="feed_poultry">الأعلاف وتجارة الدواجن والمخازن الكبرى</option>
            <option value="services">الشركات الخدمية والاستشارات والمشاريع</option>
          </select>
          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
            اختيار قالب يغير الميزات والمسميات الافتراضية المناسبة لهذا النشاط تلقائياً.
          </p>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">الاسم والعملة</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">اسم المؤسسة / النشاط</label>
              <input
                type="text"
                value={configName}
                onChange={(e) => setConfigName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">العملة الافتراضية</label>
              <input
                type="text"
                disabled
                value={`${businessConfig.currencySymbol} (${businessConfig.currency})`}
                className="w-full px-3 py-2 rounded-lg border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm text-gray-400"
              />
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">الميزات النشطة في النظام</h3>
          <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={activeFeatures.warehouses}
                onChange={(e) => setActiveFeatures(prev => ({ ...prev, warehouses: e.target.checked }))}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span>إدارة المخازن المتعددة</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={activeFeatures.suppliers}
                onChange={(e) => setActiveFeatures(prev => ({ ...prev, suppliers: e.target.checked }))}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span>إدارة الموردين والمشتريات</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={activeFeatures.subAccounts}
                onChange={(e) => setActiveFeatures(prev => ({ ...prev, subAccounts: e.target.checked }))}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span>الحسابات الفرعية (فروع / مشاريع)</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={activeFeatures.expiryTracking}
                onChange={(e) => setActiveFeatures(prev => ({ ...prev, expiryTracking: e.target.checked }))}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span>تتبع تاريخ الصلاحية للأصناف</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={activeFeatures.safeRegister}
                onChange={(e) => setActiveFeatures(prev => ({ ...prev, safeRegister: e.target.checked }))}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span>إدارة الخزنة وحركات النقدية</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={activeFeatures.transfers}
                onChange={(e) => setActiveFeatures(prev => ({ ...prev, transfers: e.target.checked }))}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span>التحويلات المخزنية بين الفروع</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={activeFeatures.returns}
                onChange={(e) => setActiveFeatures(prev => ({ ...prev, returns: e.target.checked }))}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span>المرتجعات والتسويات للفواتير</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={activeFeatures.barcode}
                onChange={(e) => setActiveFeatures(prev => ({ ...prev, barcode: e.target.checked }))}
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span>قارئ الباركود وطباعة الملصقات</span>
            </label>
          </div>
        </div>

        <div className="space-y-4 pt-3 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">تخصيص المسميات في الواجهة</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-gray-500 mb-1">اسم العميل (مفرد)</label>
              <input
                type="text"
                value={activeLabels.client}
                onChange={(e) => setActiveLabels(prev => ({ ...prev, client: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-gray-500 mb-1">اسم العميل (جمع)</label>
              <input
                type="text"
                value={activeLabels.clientPlural}
                onChange={(e) => setActiveLabels(prev => ({ ...prev, clientPlural: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-gray-500 mb-1">اسم المنتج / الصنف (مفرد)</label>
              <input
                type="text"
                value={activeLabels.product}
                onChange={(e) => setActiveLabels(prev => ({ ...prev, product: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-gray-500 mb-1">اسم المنتج (جمع)</label>
              <input
                type="text"
                value={activeLabels.productPlural}
                onChange={(e) => setActiveLabels(prev => ({ ...prev, productPlural: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-gray-500 mb-1">اسم الحساب الفرعي (مفرد)</label>
              <input
                type="text"
                value={activeFeatures.subAccountLabel}
                onChange={(e) => setActiveFeatures(prev => ({ ...prev, subAccountLabel: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              />
            </div>
            <div>
              <label className="block text-gray-500 mb-1">اسم الحساب الفرعي (جمع)</label>
              <input
                type="text"
                value={activeFeatures.subAccountLabelPlural}
                onChange={(e) => setActiveFeatures(prev => ({ ...prev, subAccountLabelPlural: e.target.value }))}
                className="w-full px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800"
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={saveConfig.isPending}
          onClick={() => saveConfig.mutate()}
          className="w-full py-2.5 rounded-lg bg-primary-600 text-white hover:bg-primary-700 font-semibold text-sm transition-colors shadow-sm disabled:opacity-50"
        >
          {saveConfig.isPending ? 'جاري الحفظ...' : 'حفظ تخصيصات النشاط وإعادة التحميل'}
        </button>
      </section>

      {/* Dynamic Module Settings Section */}
      {(() => {
        const installed = moduleRegistry.filter((m) => installedModules.includes(m.id))
        const modulesWithSettings = installed.filter((m) => m.settings && m.settings.length > 0)
        
        if (modulesWithSettings.length === 0) return null

        return (
          <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 space-y-6">
            <h2 className="text-lg font-semibold flex items-center gap-2 border-b border-gray-200 dark:border-gray-700 pb-3">
              <Sliders className="w-5 h-5 text-primary-500" />
              إعدادات الوحدات البرمجية
            </h2>
            
            <div className="space-y-6">
              {modulesWithSettings.map((module) => (
                <div key={module.id} className="space-y-3">
                  <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 border-r-4 border-primary-500 pr-2">
                    {module.name}
                  </h3>
                  
                  <div className="space-y-4">
                    {module.settings?.map((def) => {
                      const val = getSetting(def.key) ?? def.defaultValue
                      
                      return (
                        <div key={def.key} className="flex items-center justify-between gap-4 text-sm">
                          <label htmlFor={`setting-${def.key}`} className="font-medium text-gray-700 dark:text-gray-300">
                            {def.label}
                          </label>
                          
                          {def.type === 'boolean' ? (
                            <input
                              id={`setting-${def.key}`}
                              type="checkbox"
                              checked={val === 'true' || val === true || val === '1'}
                              onChange={(e) => {
                                const checked = e.target.checked
                                setSetting({ key: def.key, value: checked })
                                updateSettingMutation.mutate({ key: def.key, value: checked })
                              }}
                              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 w-5 h-5 cursor-pointer"
                            />
                          ) : def.type === 'number' ? (
                            <input
                              id={`setting-${def.key}`}
                              type="number"
                              value={String(val)}
                              onChange={(e) => {
                                const num = Number(e.target.value)
                                setSetting({ key: def.key, value: num })
                                updateSettingMutation.mutate({ key: def.key, value: num })
                              }}
                              className="w-24 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm"
                            />
                          ) : (
                            <input
                              id={`setting-${def.key}`}
                              type="text"
                              value={String(val)}
                              onChange={(e) => {
                                const str = e.target.value
                                setSetting({ key: def.key, value: str })
                                updateSettingMutation.mutate({ key: def.key, value: str })
                              }}
                              className="w-48 px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm"
                            />
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )
      })()}

      <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          {dark ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
          المظهر
        </h2>
        <button
          type="button"
          onClick={toggleDark}
          className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium"
        >
          {dark ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن'}
        </button>
      </section>

      <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <FileText className="w-5 h-5" />
          إعدادات الفواتير
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
          يمكن تعديل الفاتورة خلال هذه المدة من تاريخ إنشائها
        </p>
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            saveInvoiceEditWindow.mutate(invoiceEditDaysDraft)
          }}
        >
          <div>
            <label htmlFor="invoice-edit-window" className="block text-sm font-medium mb-1">
              مدة السماح بتعديل الفاتورة
            </label>
            <div className="flex items-center gap-2">
              <input
                id="invoice-edit-window"
                type="number"
                min={1}
                max={365}
                step={1}
                value={invoiceEditDaysDraft}
                onChange={(e) => setInvoiceEditDaysDraft(e.target.value)}
                className="w-24 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">يوم</span>
            </div>
          </div>
          <button
            type="submit"
            disabled={
              saveInvoiceEditWindow.isPending ||
              invoiceEditDaysDraft === (appSettings?.invoice_edit_window_days ?? '')
            }
            className="px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 font-medium text-sm disabled:opacity-50"
          >
            حفظ
          </button>
          {saveInvoiceEditWindow.isSuccess && (
            <span className="text-sm text-green-600">تم الحفظ</span>
          )}
        </form>
      </section>

      <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Percent className="w-5 h-5" />
          نسبة الربح التلقائية
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
          عند استلام بضاعة جديدة، يُحسب سعر البيع تلقائياً من سعر الشراء + هذه النسبة.
        </p>
        <form
          className="flex items-center gap-3"
          onSubmit={(e) => {
            e.preventDefault()
            saveMarkup.mutate(markupDraft)
          }}
        >
          <div className="relative">
            <input
              type="number"
              min={0}
              max={1000}
              step="any"
              value={markupDraft}
              onChange={(e) => setMarkupDraft(e.target.value)}
              className="w-24 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm pl-8"
            />
            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-sm">%</span>
          </div>
          <button
            type="submit"
            disabled={saveMarkup.isPending || markupDraft === (appSettings?.default_markup_percent ?? '')}
            className="px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 font-medium text-sm disabled:opacity-50"
          >
            حفظ
          </button>
          {saveMarkup.isSuccess && <span className="text-sm text-green-600">تم الحفظ</span>}
        </form>
      </section>

      {user?.role === 'super_admin' && (
        <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Download className="w-5 h-5" />
            نسخة احتياطية من البيانات
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            قم بتحميل جميع بيانات الموقع في ملف JSON للرجوع إليها أو لحفظها.
          </p>
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 font-medium text-sm disabled:opacity-50 flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            {exporting ? 'جاري التصدير...' : 'تصدير وتحميل البيانات'}
          </button>
        </section>
      )}

      <section className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6">
        <h2 className="text-lg font-semibold mb-2">تسجيل الخروج</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          سيتم تسجيل خروجك من الجهاز الحالي.
        </p>
        <a
          href="/login"
          onClick={(e) => {
            e.preventDefault()
            useAuthStore.getState().logout()
            window.location.href = '/login'
          }}
          className="inline-block px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 font-medium"
        >
          تسجيل الخروج
        </a>
      </section>

    </div>
  )
}
