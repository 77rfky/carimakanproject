import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import {
  Search, ShoppingBag, Bell, User, Home, ClipboardList, Heart,
  Zap, Tag, ChevronDown, X, Store, LogOut, Settings,
} from 'lucide-react'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useCart } from '../../hooks/useCart'
import { useAuth } from '../../hooks/useAuth'
import PromoWidget from '../common/PromoWidget'

// ─── Top Navbar ─────────────────────────────────────────────────────────────
const Navbar = () => {
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [q, setQ] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { totalItems } = useCart()
  const { user, isAdmin, isOwner, logout } = useAuth()
  const inputRef = useRef(null)
  const menuRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (q.trim()) { navigate(`/search?q=${encodeURIComponent(q)}`); inputRef.current?.blur() }
  }

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
      style={{
        background: scrolled ? 'rgba(15,17,23,0.8)' : 'rgba(15,17,23,0.45)',
        backdropFilter: 'blur(40px) saturate(180%)',
        WebkitBackdropFilter: 'blur(40px) saturate(180%)',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.08)' : '1px solid transparent',
        boxShadow: scrolled ? '0 4px 32px rgba(0,0,0,0.4)' : 'none',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-6 flex items-center gap-5" style={{ height: 60 }}>

        {/* Logo */}
        <Link to="/" className="flex-shrink-0 flex items-center gap-2">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center" style={{ boxShadow: '0 0 16px rgba(124,58,237,0.5)' }}>
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/></svg>
          </div>
          <span className="text-[17px] font-bold text-white tracking-tight">CariMakan</span>
        </Link>



        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 max-w-2xl relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Search className={`h-4 w-4 transition-colors ${isFocused ? 'text-violet-500' : 'text-gray-400'}`} />
          </div>
          <input
            ref={inputRef}
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="w-full pl-10 pr-10 py-2.5 rounded-xl text-sm transition-all outline-none"
            style={{
              background: isFocused ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.07)',
              border: isFocused ? '1.5px solid rgba(124,58,237,0.8)' : '1px solid rgba(255,255,255,0.12)',
              color: 'white',
              backdropFilter: 'blur(10px)',
            }}
            placeholder="Cari makanan atau restoran..."
          />
          {q && (
            <button type="button" onClick={() => setQ('')} className="absolute inset-y-0 right-0 pr-3.5 flex items-center">
              <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </form>

        {/* Nav Items */}
        <div className="hidden lg:flex items-center gap-1">
          <PromoWidget />
          {user && (
            <Link to="/orders" className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-all"
              style={{ color: 'rgba(255,255,255,0.7)' }}
              onMouseEnter={e => { e.currentTarget.style.color = 'white'; e.currentTarget.style.background = 'rgba(255,255,255,0.08)' }}
              onMouseLeave={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; e.currentTarget.style.background = 'transparent' }}
            >
              <ClipboardList className="w-3.5 h-3.5" />Pesanan
            </Link>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {/* Keranjang — hanya untuk user/pembeli (bukan owner/admin) */}
          {user && !isOwner && !isAdmin && (
            <Link to="/cart" className="relative p-2 rounded-xl transition-all" style={{ color: 'rgba(255,255,255,0.7)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <ShoppingBag className="h-5 w-5" />
              <AnimatePresence>
                {totalItems > 0 && (
                  <motion.span
                    initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                    className="absolute -top-0.5 -right-0.5 bg-violet-500 text-white text-[10px] font-bold min-w-[17px] h-[17px] rounded-full flex items-center justify-center px-1"
                  >
                    {totalItems > 9 ? '9+' : totalItems}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          )}

          {/* Notifikasi — untuk pengguna yang sudah login */}
          {user && (
            <Link to="/profile/notifications" className="relative p-2 rounded-xl transition-all" style={{ color: 'rgba(255,255,255,0.7)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-2 right-2 h-1.5 w-1.5 bg-red-500 rounded-full" />
            </Link>
          )}

          <div className="w-px h-6 mx-1" style={{ background: 'rgba(255,255,255,0.12)' }} />

          {user ? (
            /* ── Dropdown avatar ─────────────────────────────────────────── */
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(v => !v)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-xl transition-all"
                style={{ color: 'rgba(255,255,255,0.8)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${
                  isAdmin ? 'bg-red-600' : isOwner ? 'bg-emerald-600' : 'bg-violet-600'
                }`}>
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <div className="hidden xl:block text-left">
                  <p className="text-sm font-semibold text-white leading-none">{user.name?.split(' ')[0]}</p>
                  <p className={`text-[10px] font-semibold uppercase tracking-wide mt-0.5 ${
                    isAdmin ? 'text-red-400' : isOwner ? 'text-emerald-400' : 'text-violet-400'
                  }`}>
                    {isAdmin ? 'Pengelola' : isOwner ? 'Penjual' : 'Pembeli'}
                  </p>
                </div>
                <ChevronDown className="hidden xl:block w-3.5 h-3.5" style={{ color: 'rgba(255,255,255,0.4)' }} />
              </button>

              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-52 rounded-2xl shadow-xl py-2 z-50"
                    style={{ background: 'rgba(255,255,255,0.75)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.8)' }}
                  >
                    {/* Goto dashboard sesuai role */}
                    {isAdmin && (
                      <Link to="/admin/dashboard" onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors">
                        <Settings className="w-4 h-4" />Panel Pengelola
                      </Link>
                    )}
                    {isOwner && (
                      <Link to="/resto/dashboard" onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50 transition-colors">
                        <Store className="w-4 h-4" />Dashboard Restoran
                      </Link>
                    )}
                    {!isAdmin && !isOwner && (
                      <Link to="/profile" onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
                        <User className="w-4 h-4" />Profil Saya
                      </Link>
                    )}
                    <div className="h-px bg-gray-100 mx-3 my-1" />
                    <button onClick={() => { logout(); setMenuOpen(false) }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 transition-colors">
                      <LogOut className="w-4 h-4" />Keluar
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            /* ── Tombol guest ─────────────────────────────────────────────── */
            <div className="flex items-center gap-2">
              <Link to="/register/resto"
                className="px-3 py-2 text-sm font-semibold rounded-xl transition-all hidden md:block"
                style={{ color: 'rgba(52,211,153,0.9)', border: '1px solid rgba(52,211,153,0.25)' }}
              >
                Buka Restoran
              </Link>
              <div className="w-px h-5 hidden md:block mx-1" style={{ background: 'rgba(255,255,255,0.12)' }} />
              <Link to="/login"
                className="px-3.5 py-2 text-sm font-semibold rounded-xl transition-all"
                style={{ color: 'rgba(255,255,255,0.8)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                Masuk
              </Link>
              <Link to="/register"
                className="px-3.5 py-2 text-sm font-bold text-white rounded-xl transition-all"
                style={{ background: 'linear-gradient(135deg, #6366f1, #7c3aed)', boxShadow: '0 4px 16px rgba(99,102,241,0.5)' }}
              >
                Daftar
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

// ─── Sidebar ─────────────────────────────────────────────────────────────────
const Sidebar = () => {
  const location = useLocation()
  const { user } = useAuth()

  const navItems = [
    { to: '/', icon: Home, label: 'Beranda' },
    { to: '/search', icon: Search, label: 'Cari Makanan' },
    ...(user ? [
      { to: '/orders', icon: ClipboardList, label: 'Pesanan Saya' },
      { to: '/profile/favorites', icon: Heart, label: 'Favorit Saya' },
      { to: '/profile', icon: User, label: 'Akun Saya' },
    ] : []),
  ]
  const isActive = (p) => p === '/' ? location.pathname === '/' : location.pathname.startsWith(p)

  return (
    <aside className="hidden xl:block w-52 flex-shrink-0">
      <div className="sticky top-20 space-y-2">
        <nav className="rounded-2xl shadow-sm p-1.5" style={{ background: 'rgba(15,17,23,0.7)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
          {navItems.map(({ to, icon: Icon, label }) => (
            <Link key={to} to={to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all mb-0.5 last:mb-0 ${
                isActive(to) ? 'bg-violet-600/20 text-violet-400 font-semibold border border-violet-500/20' : 'text-gray-400 hover:bg-white/10 hover:text-white font-medium border border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${isActive(to) ? 'text-violet-400' : 'text-gray-400'}`} />
              {label}
              {isActive(to) && (
                <motion.div layoutId="sidebar-active" className="ml-auto w-1.5 h-1.5 rounded-full bg-violet-400" />
              )}
            </Link>
          ))}
        </nav>


        {/* Login CTA — tampil kalau belum login */}
        {!user && (
          <div className="rounded-2xl p-4" style={{ background: 'rgba(15,17,23,0.7)', backdropFilter: 'blur(24px)', border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
            <p className="text-xs font-semibold text-gray-300 mb-1">Belum punya akun?</p>
            <p className="text-[11px] text-gray-400 mb-3">Daftar sekarang dan nikmati berbagai promo eksklusif!</p>
            <Link to="/register" className="block text-center text-[11px] font-bold bg-violet-600 hover:bg-violet-700 text-white px-3 py-2 rounded-lg transition-colors">
              Daftar Gratis
            </Link>
          </div>
        )}
      </div>
    </aside>
  )
}

// ─── Mobile Bottom Nav ────────────────────────────────────────────────────────
const MobileBottomNav = () => {
  const location = useLocation()
  const { totalItems } = useCart()
  const { user } = useAuth()

  const navItems = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/search', icon: Search, label: 'Cari' },
    ...(user ? [
      { to: '/cart', icon: ShoppingBag, label: 'Keranjang', badge: totalItems },
      { to: '/orders', icon: ClipboardList, label: 'Pesanan' },
      { to: '/profile', icon: User, label: 'Profil' },
    ] : [
      { to: '/login', icon: User, label: 'Masuk' },
    ]),
  ]
  const isActive = (p) => p === '/' ? location.pathname === '/' : location.pathname.startsWith(p)

  return (
    <div className="xl:hidden fixed bottom-0 w-full z-50" style={{ background: 'rgba(15,17,23,0.85)', backdropFilter: 'blur(24px)', WebkitBackdropFilter: 'blur(24px)', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
      <div className="flex items-center h-16 max-w-lg mx-auto px-2">
        {navItems.map(({ to, icon: Icon, label, badge }) => (
          <Link key={to} to={to} className={`flex flex-col items-center justify-center flex-1 py-2 relative transition-colors ${isActive(to) ? 'text-violet-400' : 'text-gray-400'}`}>
            {isActive(to) && (
              <motion.div layoutId="mobile-nav-bg" className="absolute inset-x-1 inset-y-0.5 bg-violet-900/30 border border-violet-500/20 rounded-xl" style={{ zIndex: -1 }} />
            )}
            <div className="relative">
              <Icon className={`w-5 h-5 mb-0.5 ${isActive(to) ? 'stroke-[2.5px]' : 'stroke-2'}`} />
              {badge > 0 && <span className="absolute -top-1.5 -right-1.5 bg-violet-600 text-white text-[9px] font-bold min-w-[14px] h-3.5 rounded-full flex items-center justify-center px-0.5">{badge}</span>}
            </div>
            <span className={`text-[10px] leading-none ${isActive(to) ? 'font-bold' : 'font-medium'}`}>{label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

// ─── Main Layout ──────────────────────────────────────────────────────────────
const MainLayout = () => (
  <div className="min-h-screen">
    <Navbar />
    <div className="max-w-[1440px] mx-auto px-4 lg:px-6" style={{ paddingTop: 68, paddingBottom: 80 }}>
      <div className="flex gap-5 items-start">
        <Sidebar />
        <main className="flex-1 min-w-0 py-5">
          <Outlet />
        </main>
      </div>
    </div>
    <MobileBottomNav />
  </div>
)

export default MainLayout
