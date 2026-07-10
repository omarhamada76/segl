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
  History,
  HelpCircle,
  ShoppingCart,
  Briefcase,
} from 'lucide-react'

import { businessConfig } from '@/config/business'
import type { ERPModuleDefinition } from './types'

export const moduleRegistry: ERPModuleDefinition[] = [
  {
    id: 'core',
    name: 'Core ERP',
    description: 'Core business operations and inventory workflows',
    version: '1.0.0',
    category: 'core',
    enabledByDefault: true,
    multiTenantReady: false,
    tags: ['dashboard', 'inventory', 'sales'],
    permissions: [
      { id: 'core.dashboard.view', name: 'View Dashboard' },
      { id: 'core.inventory.manage', name: 'Manage Inventory' },
      { id: 'core.audit.view', name: 'View Audit Logs' },
    ],
    routes: [
      { path: '/dashboard' },
      { path: '/inventory', permission: 'core.inventory.manage' },
      { path: '/reports' },
      { path: '/audit-logs', permission: 'core.audit.view' },
      { path: '/docs' },
    ],
    settings: [
      {
        key: 'core.multiWarehouse',
        label: 'Enable Multi Warehouse',
        type: 'boolean',
        defaultValue: true,
      },
    ],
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
      { to: '/audit-logs', label: 'سجل العمليات', icon: History, permission: 'core.audit.view' },
      { to: '/docs', label: 'مركز المساعدة', icon: HelpCircle, always: true },
    ],
  },
  {
    id: 'crm',
    name: 'CRM',
    description: 'Customer relationship management and sales pipeline',
    version: '1.0.0',
    category: 'crm',
    dependencies: ['core'],
    tags: ['sales', 'customers'],
    permissions: [
      { id: 'crm.pipeline.view', name: 'View CRM Pipeline' },
    ],
    routes: [
      { path: '/crm', permission: 'crm.pipeline.view' }
    ],
    navItems: [{ to: '/crm', label: 'CRM', icon: Target, permission: 'crm.pipeline.view' }],
  },
  {
    id: 'pos',
    name: 'نقطة البيع (POS)',
    description: 'شاشة البيع السريع للمبيعات المباشرة والكاش مع التحديث الفوري للمخزون',
    version: '1.0.0',
    category: 'sales',
    dependencies: ['core'],
    tags: ['sales', 'retail', 'checkout'],
    permissions: [
      { id: 'pos.terminal.view', name: 'عرض شاشة الكاشير' },
    ],
    routes: [
      { path: '/pos', permission: 'pos.terminal.view' }
    ],
    navItems: [{ to: '/pos', label: 'نقطة البيع (POS)', icon: ShoppingCart, permission: 'pos.terminal.view' }],
  },
  {
    id: 'hr',
    name: 'الموارد البشرية والرواتب (HR)',
    description: 'إدارة شؤون الموظفين، الحضور والانصراف، وحساب الرواتب والمسيرات الشهرية للعمليات',
    version: '1.0.0',
    category: 'hr',
    dependencies: ['core'],
    tags: ['hr', 'employees', 'payroll'],
    permissions: [
      { id: 'hr.dashboard.view', name: 'عرض لوحة الموارد البشرية' },
    ],
    routes: [
      { path: '/hr', permission: 'hr.dashboard.view' }
    ],
    navItems: [{ to: '/hr', label: 'الموارد البشرية (HR)', icon: Briefcase, permission: 'hr.dashboard.view' }],
  },
]
