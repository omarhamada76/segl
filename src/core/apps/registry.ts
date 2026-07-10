import {
  LayoutDashboard,
  Users,
  Package,
  Truck,
  Wallet,
  FileText,
  PackageCheck,
  RotateCcw,
  ArrowRightLeft,
  ClipboardList,
  Receipt,
  CreditCard,
  Tag,
  BarChart3,
  Settings,
  Target,
} from 'lucide-react'
import type { ERPApp } from './types'
import { businessConfig } from '@/config/business'

export const appRegistry: ERPApp[] = [
  {
    id: 'core',
    name: 'Core ERP',
    description: 'Core business operations and inventory management',
    enabledByDefault: true,
    navItems: [
      { to: '/dashboard', label: 'لوحة التحكم', icon: LayoutDashboard, always: true },
      { to: '/clients', label: businessConfig.labels.clientPlural, icon: Users, always: true },
      { to: '/inventory', label: 'المخزون', icon: Package, always: true },
      { to: '/suppliers', label: businessConfig.labels.supplierPlural, icon: Truck },
      { to: '/safe', label: businessConfig.labels.safe, icon: Wallet },
      { to: '/invoices/new', label: `${businessConfig.labels.invoice} بيع جديدة`, icon: FileText, always: true },
      { to: '/receipt/new', label: 'استلام البضاعة', icon: PackageCheck, always: true },
      { to: '/returns/new', label: 'مرتجع مبيعات', icon: RotateCcw },
      { to: '/transfers/new', label: `${businessConfig.labels.transfer} بضاعة`, icon: ArrowRightLeft },
      { to: '/transfer-history', label: `سجل ${businessConfig.labels.transferPlural}`, icon: ClipboardList },
      { to: '/invoices', label: `سجل ${businessConfig.labels.invoicePlural}`, icon: Receipt, always: true },
      { to: '/payments', label: `سجل ${businessConfig.labels.paymentPlural}`, icon: CreditCard, always: true },
      { to: '/discounts', label: `سجل ${businessConfig.labels.discountPlural}`, icon: Tag },
      { to: '/reports', label: businessConfig.labels.reportPlural, icon: BarChart3, always: true },
      { to: '/settings', label: 'الإعدادات', icon: Settings, always: true },
    ],
  },
  {
    id: 'crm',
    name: 'CRM',
    description: 'Sales pipeline, leads, and customer relationship management',
    navItems: [
      { to: '/crm', label: 'CRM', icon: Target },
    ],
  },
]
