import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { LayoutDashboard, UserCog, LogOut } from 'lucide-react'
import { useAuthStore } from '@/stores/auth'
import { canViewFinancials, hasPermission } from '@/lib/roles'
import { businessConfig, features } from '@/config/business'
import { LogoTextWhite } from '@/components/Logo'
import { moduleRegistry, useModulesStore } from '@/platform/modules'

/** Staff role: daily operations only (no reports, safe, suppliers, financial settings) */
const staffNavTos = new Set([
  '/apps',
  '/dashboard',
  '/clients',
  '/inventory',
  '/invoices/new',
  '/receipt/new',
  '/transfers/new',
  '/transfer-history',
  '/invoices',
  '/returns/new',
])

function isFeatureEnabled(item: { always?: boolean; feature?: string }): boolean {
  if (item.always) return true
  if (item.feature && !features[item.feature as keyof typeof features]) return false
  return true
}

interface SidebarProps {
  open?: boolean
  onClose?: () => void
}

export default function Sidebar({ open = false, onClose }: SidebarProps) {
  const user = useAuthStore((s) => s.user)
  const isAdmin = user?.role === 'super_admin' || user?.role === 'admin'
  const installedModules = useModulesStore((s) => s.installedModules)

  const navItems = moduleRegistry
    .filter((module) => installedModules.includes(module.id))
    .flatMap((module) => module.navItems)
    .concat([
      {
        to: '/apps',
        label: 'إدارة وحدات ERP',
        icon: LayoutDashboard,
        always: true,
      },
    ])
    .filter(isFeatureEnabled)
    .filter((item) => {
      if (item.permission) {
        return hasPermission(user?.role, item.permission)
      }
      return canViewFinancials(user?.role) || staffNavTos.has(item.to)
    })

  return (
    <aside
      className={cn(
        'flex h-dvh max-h-dvh flex-col overflow-hidden glass-sidebar !border-l-0',
        'w-[var(--sidebar-width)] max-w-[85vw] flex-shrink-0',
        'fixed top-0 right-0 z-50 transition-transform duration-200 ease-out',
        'md:static md:z-auto md:max-h-dvh md:translate-x-0',
        open ? 'translate-x-0' : 'translate-x-full md:translate-x-0'
      )}
      dir="rtl"
    >
      {/* Same height + border as <Header /> so the horizontal rule is one continuous line across the top bar */}
      <div className="flex h-16 shrink-0 items-center border-b border-blue-700/50 dark:border-zinc-800/50 px-4 bg-[#1e70e6] dark:bg-zinc-950/95">
        <LogoTextWhite className="h-12 w-auto text-white" />
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain p-2 border-l border-gray-200/50 dark:border-gray-700/50">
        <ul className="space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 min-h-[44px] items-center group outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 dark:focus-visible:ring-primary-400/50',
                    isActive
                      ? 'bg-primary-50/80 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 shadow-sm border-r-4 border-primary-500 dark:border-primary-400'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50/80 dark:hover:bg-gray-800/80 hover:translate-x-[-2px] hover:text-primary-600 dark:hover:text-primary-400'
                  )
                }
              >
                <Icon className="w-5 h-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
          {isAdmin && (
            <li>
              <NavLink
                to="/users"
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 min-h-[44px] items-center group outline-none focus-visible:ring-2 focus-visible:ring-primary-500/50 dark:focus-visible:ring-primary-400/50',
                    isActive
                      ? 'bg-primary-50/80 dark:bg-primary-950/40 text-primary-700 dark:text-primary-300 shadow-sm border-r-4 border-primary-500 dark:border-primary-400'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50/80 dark:hover:bg-gray-800/80 hover:translate-x-[-2px] hover:text-primary-600 dark:hover:text-primary-400'
                  )
                }
              >
                <UserCog className="w-5 h-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
                <span>إدارة المستخدمين</span>
              </NavLink>
            </li>
          )}
        </ul>
      </nav>
      <div className="mt-auto border-t border-l border-gray-200/50 dark:border-gray-700/50 p-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            useAuthStore.getState().logout()
            window.location.href = '/login'
          }}
          className={cn(
            'w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 min-h-[44px]',
            'text-red-600 dark:text-red-400 hover:bg-red-50/70 dark:hover:bg-red-950/20'
          )}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  )
}
