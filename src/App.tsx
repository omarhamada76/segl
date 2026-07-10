import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'
import { canViewFinancials } from '@/lib/roles'
import { features } from '@/config/business'
import AuthLayout from '@/layouts/AuthLayout'
import DashboardLayout from '@/layouts/DashboardLayout'
import Login from '@/pages/Login'
import Landing from '@/pages/Landing'
import Dashboard from '@/pages/Dashboard'
import Clients from '@/pages/Clients'
import ClientDetail from '@/pages/ClientDetail'
import ClientAccountStatement from '@/pages/ClientAccountStatement'
import SubAccountDetail from '@/pages/SubAccountDetail'
import SubAccountStatement from '@/pages/SubAccountStatement'
import Inventory from '@/pages/Inventory'
import ProductDetail from '@/pages/ProductDetail'
import Suppliers from '@/pages/Suppliers'
import SupplierDetail from '@/pages/SupplierDetail'
import SupplierPurchaseNew from '@/pages/SupplierPurchaseNew'
import ReceiptNew from '@/pages/ReceiptNew'
import TransferNew from '@/pages/TransferNew'
import TransferHistory from '@/pages/TransferHistory'
import SupplierPaymentNew from '@/pages/SupplierPaymentNew'
import Safe from '@/pages/Safe'
import InvoiceNew from '@/pages/InvoiceNew'
import Invoices from '@/pages/Invoices'
import InvoiceDetail from '@/pages/InvoiceDetail'
import PaymentNew from '@/pages/PaymentNew'
import PaymentDetail from '@/pages/PaymentDetail'
import Payments from '@/pages/Payments'
import Discounts from '@/pages/Discounts'
import Reports from '@/pages/Reports'
import Settings from '@/pages/Settings'
import Users from '@/pages/Users'
import Invoice from '@/pages/Invoice'
import ReturnNew from '@/pages/ReturnNew'
import AppsManager from '@/pages/apps/AppsManager'
import CRM from '@/pages/crm/CRM'
import POS from '@/pages/pos/POS'
import HR from '@/pages/hr/HR'
import AuditLogs from '@/pages/AuditLogs'
import Docs from './pages/Docs'
import { hasPermission } from '@/lib/roles'
import { useModulesStore, getInstalledModuleRoutes } from '@/platform/modules'

const DYNAMIC_COMPONENTS: Record<string, React.ComponentType> = {
  '/crm': CRM,
  '/audit-logs': AuditLogs,
  '/docs': Docs,
  '/pos': POS,
  '/hr': HR,
}

function PermissionRoute({
  permission,
  children,
}: {
  permission: string
  children: React.ReactNode
}) {
  const role = useAuthStore((s) => s.user?.role)
  if (!hasPermission(role, permission)) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((s) => s.token)
  if (!token) return <Navigate to="/login" replace />
  return <>{children}</>
}

/** Staff users cannot access financial pages (reports, safe, suppliers, statements, etc.) */
function FinanceOnlyRoute({ children }: { children: React.ReactNode }) {
  const role = useAuthStore((s) => s.user?.role)
  if (!canViewFinancials(role)) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

/** Conditionally render route only if a feature is enabled */
function FeatureRoute({
  feature,
  children,
}: {
  feature: keyof typeof features
  children: React.ReactNode
}) {
  if (!features[feature]) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}

function App() {
  const installedModules = useModulesStore((s) => s.installedModules)
  const dynamicRoutes = getInstalledModuleRoutes(installedModules).filter(
    (route) => route.moduleId !== 'core'
  )

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/clients" element={<Clients />} />
        <Route path="/clients/:id" element={<ClientDetail />} />
        <Route
          path="/clients/:id/account-statement"
          element={
            <FinanceOnlyRoute>
              <ClientAccountStatement />
            </FinanceOnlyRoute>
          }
        />
        {/* Sub-accounts (formerly "barns") — only if feature is enabled */}
        {features.subAccounts && (
          <>
            <Route path="/sub-accounts/:id" element={<SubAccountDetail />} />
            <Route
              path="/sub-accounts/:id/account-statement"
              element={
                <FinanceOnlyRoute>
                  <SubAccountStatement />
                </FinanceOnlyRoute>
              }
            />
          </>
        )}
        {/* Legacy barn routes — redirect to sub-accounts */}
        <Route path="/barns/:id" element={<Navigate to="../sub-accounts/:id" replace />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/inventory/products/:id" element={<ProductDetail />} />
        {features.suppliers && (
          <>
            <Route
              path="/suppliers"
              element={
                <FinanceOnlyRoute>
                  <Suppliers />
                </FinanceOnlyRoute>
              }
            />
            <Route
              path="/suppliers/:id"
              element={
                <FinanceOnlyRoute>
                  <SupplierDetail />
                </FinanceOnlyRoute>
              }
            />
            <Route
              path="/suppliers/:id/purchases/new"
              element={
                <FinanceOnlyRoute>
                  <SupplierPurchaseNew />
                </FinanceOnlyRoute>
              }
            />
          </>
        )}
        <Route path="/receipt/new" element={<ReceiptNew />} />
        {features.transfers && (
          <>
            <Route path="/transfers/new" element={<TransferNew />} />
            <Route path="/transfer-history" element={<TransferHistory />} />
          </>
        )}
        {/* Legacy route redirect */}
        <Route path="/transfer-to-shobra" element={<Navigate to="/transfers/new" replace />} />
        {features.suppliers && (
          <Route
            path="/supplier-payments/new"
            element={
              <FinanceOnlyRoute>
                <SupplierPaymentNew />
              </FinanceOnlyRoute>
            }
          />
        )}
        {features.safeRegister && (
          <Route
            path="/safe"
            element={
              <FinanceOnlyRoute>
                <Safe />
              </FinanceOnlyRoute>
            }
          />
        )}
        <Route path="/invoices/new" element={<InvoiceNew />} />
        <Route path="/invoice" element={<Invoice />} />
        <Route path="/invoices/:id/edit" element={<InvoiceNew />} />
        <Route path="/invoices" element={<Invoices />} />
        <Route path="/invoices/:id" element={<InvoiceDetail />} />
        {features.returns && (
          <Route path="/returns/new" element={<ReturnNew />} />
        )}
        <Route
          path="/payments/new"
          element={
            <FinanceOnlyRoute>
              <PaymentNew />
            </FinanceOnlyRoute>
          }
        />
        <Route
          path="/payments/:id"
          element={
            <FinanceOnlyRoute>
              <PaymentDetail />
            </FinanceOnlyRoute>
          }
        />
        <Route
          path="/payments"
          element={
            <FinanceOnlyRoute>
              <Payments />
            </FinanceOnlyRoute>
          }
        />
        {features.discounts && (
          <Route
            path="/discounts"
            element={
              <FinanceOnlyRoute>
                <Discounts />
              </FinanceOnlyRoute>
            }
          />
        )}
        <Route
          path="/reports"
          element={
            <FinanceOnlyRoute>
              <Reports />
            </FinanceOnlyRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <FinanceOnlyRoute>
              <Settings />
            </FinanceOnlyRoute>
          }
        />
        <Route
          path="/audit-logs"
          element={
            <PermissionRoute permission="core.audit.view">
              <AuditLogs />
            </PermissionRoute>
          }
        />
        <Route path="/apps" element={<AppsManager />} />
        <Route path="/docs" element={<Docs />} />
        <Route
          path="/users"
          element={
            <FinanceOnlyRoute>
              <Users />
            </FinanceOnlyRoute>
          }
        />
        {dynamicRoutes.map((route) => {
          const Component = DYNAMIC_COMPONENTS[route.path]
          if (!Component) return null
          return (
            <Route
              key={route.path}
              path={route.path}
              element={
                route.permission ? (
                  <PermissionRoute permission={route.permission}>
                    <Component />
                  </PermissionRoute>
                ) : (
                  <Component />
                )
              }
            />
          )
        })}
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default App
