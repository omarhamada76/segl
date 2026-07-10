/**
 * Central Business Configuration
 * 
 * This is the single source of truth for all business-specific settings.
 * Modify this file to customize the dashboard for any business type.
 * 
 * Examples:
 *  - Veterinary pharmacy: subAccounts = "عنبر", warehouses = true, expiryTracking = true
 *  - Grocery store: subAccounts disabled, warehouses = false, expiryTracking = true
 *  - Hardware store: subAccounts = "فرع", warehouses = true, expiryTracking = false
 *  - Restaurant: subAccounts = "طاولة", warehouses = false, bulkProducts = true
 */

export interface BusinessConfig {
  /** Business display name (shown in sidebar, login, PDFs, receipts) */
  name: string
  /** Short name for compact displays (e.g. browser tab) */
  shortName: string
  /** Path to business logo (relative to /public) */
  logo: string
  /** Currency code (ISO 4217) */
  currency: string
  /** Currency display symbol */
  currencySymbol: string
  /** Locale for number/date formatting */
  locale: string
  /** Primary color theme (CSS custom property override) */
  themeColor: string

  /** Feature toggles — enable/disable entire modules */
  features: {
    /**
     * Sub-accounts: entities that belong to a client.
     * In a vet pharmacy these are "barns/chambers" (عنابر).
     * In other businesses could be "branches", "departments", "locations", etc.
     * Set to false to completely hide sub-account functionality.
     */
    subAccounts: boolean
    /** Label for sub-accounts throughout the UI */
    subAccountLabel: string
    /** Plural label for sub-accounts */
    subAccountLabelPlural: string

    /** Multi-warehouse inventory management */
    warehouses: boolean

    /** Supplier management (purchases, payments) */
    suppliers: boolean

    /** Barcode scanning & label printing */
    barcode: boolean

    /** Bulk/weight-based products (bags, kg) */
    bulkProducts: boolean

    /** Product expiry date tracking & alerts */
    expiryTracking: boolean

    /** Cash register / safe management */
    safeRegister: boolean

    /** Inter-warehouse transfers */
    transfers: boolean

    /** Invoice returns / refunds */
    returns: boolean

    /** Discount tracking */
    discounts: boolean

    /** Billing cycles for client/sub-account accounting */
    billingCycles: boolean

    /** Deferred payment tracking */
    deferredPayments: boolean
  }

  /** Labels for core entities (for UI display) */
  labels: {
    client: string
    clientPlural: string
    product: string
    productPlural: string
    invoice: string
    invoicePlural: string
    payment: string
    paymentPlural: string
    supplier: string
    supplierPlural: string
    warehouse: string
    warehousePlural: string
    receipt: string
    receiptPlural: string
    safe: string
    report: string
    reportPlural: string
    transfer: string
    transferPlural: string
    discount: string
    discountPlural: string
  }

  /** Receipt / thermal printer settings */
  receipt: {
    headerText: string
    footerText: string
    showLogo: boolean
  }
}

/**
 * Default configuration — Generic Arabic business dashboard.
 * Override any field to customize for your specific business.
 */
export const businessConfig: BusinessConfig = {
  name: 'سجل',
  shortName: 'سجل',
  logo: '/logo.svg',
  currency: 'EGP',
  currencySymbol: 'ج.م',
  locale: 'ar-EG',
  themeColor: '#2563eb',

  features: {
    subAccounts: true,
    subAccountLabel: 'فرع',
    subAccountLabelPlural: 'فروع',

    warehouses: true,
    suppliers: true,
    barcode: true,
    bulkProducts: false,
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
    receipt: 'إيصال استلام',
    receiptPlural: 'إيصالات الاستلام',
    safe: 'الخزنة',
    report: 'تقرير',
    reportPlural: 'التقارير',
    transfer: 'تحويل',
    transferPlural: 'التحويلات',
    discount: 'خصم',
    discountPlural: 'الخصومات',
  },

  receipt: {
    headerText: 'لوحة تحكم الأعمال',
    footerText: 'شكراً لتعاملكم معنا',
    showLogo: true,
  },
}

// Re-export commonly used config values for convenience
export const { features, labels } = businessConfig

export function updateBusinessConfig(newConfig: Partial<BusinessConfig>) {
  if (newConfig.name) businessConfig.name = newConfig.name
  if (newConfig.shortName) businessConfig.shortName = newConfig.shortName
  if (newConfig.logo) businessConfig.logo = newConfig.logo
  if (newConfig.currency) businessConfig.currency = newConfig.currency
  if (newConfig.currencySymbol) businessConfig.currencySymbol = newConfig.currencySymbol
  if (newConfig.locale) businessConfig.locale = newConfig.locale
  if (newConfig.themeColor) businessConfig.themeColor = newConfig.themeColor
  
  if (newConfig.features) {
    Object.assign(businessConfig.features, newConfig.features)
  }
  if (newConfig.labels) {
    Object.assign(businessConfig.labels, newConfig.labels)
  }
  if (newConfig.receipt) {
    Object.assign(businessConfig.receipt, newConfig.receipt)
  }
}
