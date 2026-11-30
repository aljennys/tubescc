import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { BackofficeLayout } from './components/BackofficeLayout'
import { CustomerLayout } from './components/CustomerLayout'
import { ScrollToTop } from './components/ScrollToTop'
import { StoreProvider } from './context/StoreContext'

const HomePage = lazy(() =>
  import('./pages/HomePage').then((module) => ({ default: module.HomePage })),
)
const MenuPage = lazy(() =>
  import('./pages/MenuPage').then((module) => ({ default: module.MenuPage })),
)
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((module) => ({ default: module.CheckoutPage })),
)
const PaymentPage = lazy(() =>
  import('./pages/PaymentPage').then((module) => ({ default: module.PaymentPage })),
)
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((module) => ({ default: module.ProfilePage })),
)
const OrderPage = lazy(() =>
  import('./pages/OrderPage').then((module) => ({ default: module.OrderPage })),
)
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((module) => ({ default: module.DashboardPage })),
)
const InventoryPage = lazy(() =>
  import('./pages/InventoryPage').then((module) => ({ default: module.InventoryPage })),
)
const PosPage = lazy(() =>
  import('./pages/PosPage').then((module) => ({ default: module.PosPage })),
)
const ReportsPage = lazy(() =>
  import('./pages/ReportsPage').then((module) => ({ default: module.ReportsPage })),
)
const OrdersAdminPage = lazy(() =>
  import('./pages/AdminModulesPage').then((module) => ({ default: module.OrdersAdminPage })),
)
const ProductsAdminPage = lazy(() =>
  import('./pages/AdminModulesPage').then((module) => ({ default: module.ProductsAdminPage })),
)
const TablesAdminPage = lazy(() =>
  import('./pages/AdminModulesPage').then((module) => ({ default: module.TablesAdminPage })),
)
const UsersAdminPage = lazy(() =>
  import('./pages/AdminModulesPage').then((module) => ({ default: module.UsersAdminPage })),
)
const SettingsAdminPage = lazy(() =>
  import('./pages/AdminModulesPage').then((module) => ({ default: module.SettingsAdminPage })),
)

function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <ScrollToTop />
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route element={<CustomerLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/menu" element={<MenuPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/payment/:code" element={<PaymentPage />} />
              <Route path="/order/:code" element={<OrderPage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            <Route element={<BackofficeLayout />}>
              <Route path="/admin" element={<DashboardPage />} />
              <Route path="/admin/inventory" element={<InventoryPage />} />
              <Route path="/admin/reports" element={<ReportsPage />} />
              <Route path="/admin/orders" element={<OrdersAdminPage />} />
              <Route path="/admin/products" element={<ProductsAdminPage />} />
              <Route path="/admin/tables" element={<TablesAdminPage />} />
              <Route path="/admin/users" element={<UsersAdminPage />} />
              <Route path="/admin/settings" element={<SettingsAdminPage />} />
              <Route path="/pos" element={<PosPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </StoreProvider>
    </BrowserRouter>
  )
}

function PageLoader() {
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-cream">
      <div className="text-center">
        <span className="mx-auto grid size-12 animate-pulse place-items-center rounded-full bg-lime">
          <span className="size-3 rounded-full bg-ink" />
        </span>
        <p className="mt-3 text-[10px] font-extrabold tracking-[0.16em] text-forest uppercase">
          Sedang melaju
        </p>
      </div>
    </div>
  )
}

export default App
