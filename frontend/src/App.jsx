import { Suspense, lazy } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Toaster } from 'react-hot-toast'

// ─── Layouts ─────────────────────────────────────────────────────────────────
import MainLayout from './components/layout/MainLayout'
import RestoLayout from './components/layout/RestoLayout'
import AdminLayout from './components/layout/AdminLayout'
import { ProtectedRoute, RoleRoute, GuestRoute } from './components/layout/ProtectedRoleRoute'

// ─── Halaman Publik / Pembeli (lazy) ─────────────────────────────────────────
const HomePage         = lazy(() => import('./pages/Home/HomePage'))
const LoginPage        = lazy(() => import('./pages/Auth/LoginPage'))
const RegisterPage     = lazy(() => import('./pages/Auth/RegisterPage'))
const RestoRegisterPage = lazy(() => import('./pages/Auth/RestoRegisterPage'))
const CartPage         = lazy(() => import('./pages/Cart/CartPage'))
const CheckoutPage     = lazy(() => import('./pages/Cart/CheckoutPage'))
const OrdersPage       = lazy(() => import('./pages/Order/OrdersPage'))
const OrderDetailPage  = lazy(() => import('./pages/Order/OrderDetailPage'))
const FoodDetailPage   = lazy(() => import('./pages/Food/FoodDetailPage'))
const SearchPage       = lazy(() => import('./pages/Food/SearchPage'))
const ProfilePage      = lazy(() => import('./pages/Profile/ProfilePage'))
const FavoritesPage    = lazy(() => import('./pages/Profile/FavoritesPage'))

// ─── Halaman Restoran / Owner (lazy) ─────────────────────────────────────────
const RestoDashboard   = lazy(() => import('./pages/Resto/RestoDashboard'))
const RestoMenuPage    = lazy(() => import('./pages/Resto/RestoMenuPage'))
const RestoOrdersPage  = lazy(() => import('./pages/Resto/RestoOrdersPage'))
const RestoProfilePage = lazy(() => import('./pages/Resto/RestoProfilePage'))
const RestoReportsPage = lazy(() => import('./pages/Resto/RestoReportsPage'))
const RestoReviewsPage = lazy(() => import('./pages/Resto/RestoReviewsPage'))

// ─── Halaman Admin / Pengelola (lazy) ────────────────────────────────────────
const AdminDashboard       = lazy(() => import('./pages/Admin/AdminDashboard'))
const AdminRestaurantsPage = lazy(() => import('./pages/Admin/AdminRestaurantsPage'))
const AdminUsersPage       = lazy(() => import('./pages/Admin/AdminUsersPage'))
const AdminCategoriesPage  = lazy(() => import('./pages/Admin/AdminCategoriesPage'))
const AdminReportsPage     = lazy(() => import('./pages/Admin/AdminReportsPage'))
const AdminSettingsPage    = lazy(() => import('./pages/Admin/AdminSettingsPage'))

// ─── Loading & Transition ─────────────────────────────────────────────────────
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="flex flex-col items-center gap-3">
      <div className="w-10 h-10 rounded-full border-4 border-purple-200 border-t-purple-600 animate-spin" />
      <p className="text-text-secondary text-sm font-medium animate-pulse">Memuat...</p>
    </div>
  </div>
)

const PT = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.25, ease: [0, 0, 0.2, 1] }}
  >
    {children}
  </motion.div>
)

// ─── Halaman 404 ─────────────────────────────────────────────────────────────
const NotFound = () => (
  <PT>
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      <div className="text-8xl mb-4">🍽️</div>
      <h1 className="text-3xl font-display font-bold text-text-primary mb-2">404 — Halaman Tidak Ditemukan</h1>
      <p className="text-text-secondary mb-6 max-w-sm">Sepertinya menu yang kamu cari tidak ada. Yuk cari makanan lain!</p>
      <a href="/" className="bg-gradient-to-br from-purple-500 to-purple-700 text-white px-8 py-3 rounded-2xl font-semibold shadow-lg shadow-purple-500/30 hover:shadow-xl transition-all">
        Kembali ke Beranda
      </a>
    </div>
  </PT>
)

// ─── App ──────────────────────────────────────────────────────────────────────
function App() {
  const location = useLocation()

  return (
    <>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'rgba(255,255,255,0.92)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(139,92,246,0.15)',
            borderRadius: '14px',
            color: '#1C1C1E',
            fontWeight: 500,
            fontSize: '14px',
            boxShadow: '0 8px 32px rgba(139,92,246,0.12)',
          },
          success: { iconTheme: { primary: '#8B5CF6', secondary: '#fff' } },
          error:   { iconTheme: { primary: '#F87171', secondary: '#fff' } },
        }}
      />

      <div className="min-h-screen bg-bg-base font-sans selection:bg-purple-200 selection:text-purple-900">
        <AnimatePresence mode="wait">
          <Suspense fallback={<PageLoader />}>
            <Routes location={location} key={location.pathname}>

              {/* ── Auth Pages (guest only, redirect jika sudah login) ────── */}
              <Route path="/login"    element={<GuestRoute><PT><LoginPage    /></PT></GuestRoute>} />
              <Route path="/register" element={<GuestRoute><PT><RegisterPage /></PT></GuestRoute>} />
              <Route path="/register/resto" element={<GuestRoute><PT><RestoRegisterPage /></PT></GuestRoute>} />

              {/* ── Halaman Publik & Pembeli ─────────────────────────────── */}
              <Route path="/" element={<MainLayout />}>
                <Route index                element={<PT><HomePage /></PT>} />
                <Route path="search"        element={<PT><SearchPage /></PT>} />
                <Route path="food/:id"      element={<PT><FoodDetailPage /></PT>} />

                {/* Protected (harus login, role user) */}
                <Route path="cart"
                  element={<ProtectedRoute><PT><CartPage /></PT></ProtectedRoute>} />
                <Route path="checkout"
                  element={<ProtectedRoute><PT><CheckoutPage /></PT></ProtectedRoute>} />
                <Route path="orders"
                  element={<ProtectedRoute><PT><OrdersPage /></PT></ProtectedRoute>} />
                <Route path="orders/:id"
                  element={<ProtectedRoute><PT><OrderDetailPage /></PT></ProtectedRoute>} />
                <Route path="profile"
                  element={<ProtectedRoute><PT><ProfilePage /></PT></ProtectedRoute>} />
                <Route path="profile/favorites"
                  element={<ProtectedRoute><PT><FavoritesPage /></PT></ProtectedRoute>} />

                {/* 404 */}
                <Route path="*" element={<NotFound />} />
              </Route>

              {/* ── Dashboard Restoran (role: owner) ────────────────────── */}
              <Route
                path="/resto"
                element={
                  <RoleRoute allowedRoles={['owner']} redirectTo="/">
                    <RestoLayout />
                  </RoleRoute>
                }
              >
                <Route index          element={<PT><RestoDashboard   /></PT>} />
                <Route path="dashboard" element={<PT><RestoDashboard   /></PT>} />
                <Route path="menu"    element={<PT><RestoMenuPage    /></PT>} />
                <Route path="orders"  element={<PT><RestoOrdersPage  /></PT>} />
                <Route path="profil"  element={<PT><RestoProfilePage /></PT>} />
                <Route path="laporan" element={<PT><RestoReportsPage /></PT>} />
                <Route path="reviews" element={<PT><RestoReviewsPage /></PT>} />
              </Route>

              {/* ── Dashboard Admin / Pengelola (role: admin) ───────────── */}
              <Route
                path="/admin"
                element={
                  <RoleRoute allowedRoles={['admin']} redirectTo="/">
                    <AdminLayout />
                  </RoleRoute>
                }
              >
                <Route index               element={<PT><AdminDashboard       /></PT>} />
                <Route path="dashboard"    element={<PT><AdminDashboard       /></PT>} />
                <Route path="restauran"    element={<PT><AdminRestaurantsPage /></PT>} />
                <Route path="pengguna"     element={<PT><AdminUsersPage       /></PT>} />
                <Route path="kategori"     element={<PT><AdminCategoriesPage  /></PT>} />
                <Route path="laporan"      element={<PT><AdminReportsPage     /></PT>} />
                <Route path="pengaturan"   element={<PT><AdminSettingsPage    /></PT>} />
              </Route>

            </Routes>
          </Suspense>
        </AnimatePresence>
      </div>
    </>
  )
}

export default App
