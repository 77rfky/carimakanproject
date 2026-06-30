import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, UtensilsCrossed, ClipboardList, BarChart3,
  Store, Bell, LogOut, ChevronRight, Menu as MenuIcon, X,
  TrendingUp, Settings, Star,
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../hooks/useAuth'

// ─── Warna tema restoran ─────────────────────────────────────────────────────
const THEME = {
  primary: '#059669',   // emerald-600
  light:   '#d1fae5',   // emerald-100
  bg:      '#f0fdf4',   // green-50
  text:    '#065f46',   // emerald-800
  border:  '#a7f3d0',   // emerald-200
}

// ─── Sidebar Items ────────────────────────────────────────────────────────────
const navItems = [
  { to: '/resto/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/resto/menu',      icon: UtensilsCrossed,  label: 'Kelola Menu' },
  { to: '/resto/orders',    icon: ClipboardList,    label: 'Pesanan Masuk', badge: true },
  { to: '/resto/reviews',   icon: Star,             label: 'Ulasan' },
  { to: '/resto/laporan',   icon: BarChart3,        label: 'Laporan' },
  { to: '/resto/profil',    icon: Settings,         label: 'Pengaturan Toko' },
]

// ─── Sidebar ─────────────────────────────────────────────────────────────────
const RestoSidebar = ({ collapsed, onClose }) => {
  const location = useLocation()
  const { user, logout } = useAuth()
  const isActive = (p) => location.pathname.startsWith(p)

  return (
    <aside className="glass-panel" style={{
      width: collapsed ? 0 : 240,
      borderRight: `1px solid ${THEME.border}`,
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'fixed',
      top: 0, left: 0,
      zIndex: 40,
      transition: 'width 0.25s ease',
      overflow: 'hidden',
      boxShadow: '4px 0 24px rgba(5,150,105,0.08)',
    }}>
      {/* Logo */}
      <div style={{
        padding: '20px 20px 16px',
        borderBottom: `1px solid ${THEME.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        minWidth: 240,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: `linear-gradient(135deg, ${THEME.primary}, #10b981)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <Store size={18} color="white" />
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 800, color: THEME.text, lineHeight: 1.2 }}>
              {user?.name?.split(' ')[0] || 'Restoran'}
            </p>
            <p style={{ fontSize: 10, color: THEME.primary, fontWeight: 600, letterSpacing: '0.05em' }}>
              DASHBOARD PENJUAL
            </p>
          </div>
        </div>
        <button onClick={onClose} style={{ padding: 4, color: '#9ca3af', cursor: 'pointer', border: 'none', background: 'none' }}>
          <X size={18} />
        </button>
      </div>

      {/* Status toko */}
      <div style={{ padding: '12px 16px', borderBottom: `1px solid ${THEME.border}` }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          background: THEME.bg, borderRadius: 10, padding: '8px 12px',
        }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22c55e', flexShrink: 0 }} />
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, color: THEME.text }}>Toko Buka</p>
            <p style={{ fontSize: 10, color: '#6b7280' }}>09:00 – 21:00 WIB</p>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <span style={{
              fontSize: 10, fontWeight: 700, color: THEME.primary,
              background: THEME.light, padding: '2px 7px', borderRadius: 20,
            }}>Online</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '12px 10px' }}>
        {navItems.map(({ to, icon: Icon, label, badge }) => {
          const active = isActive(to)
          return (
            <Link key={to} to={to} style={{
              display: 'flex', alignItems: 'center', gap: 11,
              padding: '10px 12px', borderRadius: 10, marginBottom: 2,
              textDecoration: 'none', transition: 'all 0.15s',
              background: active ? THEME.bg : 'transparent',
              color: active ? THEME.text : '#6b7280',
              fontWeight: active ? 700 : 500,
              fontSize: 13.5,
              whiteSpace: 'nowrap',
            }}>
              <Icon size={17} color={active ? THEME.primary : '#9ca3af'} strokeWidth={active ? 2.2 : 1.8} style={{ flexShrink: 0 }} />
              {label}
              {badge && (
                <span style={{
                  marginLeft: 'auto', background: '#ef4444', color: 'white',
                  fontSize: 10, fontWeight: 800, padding: '1px 6px', borderRadius: 20,
                }}>3</span>
              )}
              {active && <ChevronRight size={14} color={THEME.primary} style={{ marginLeft: badge ? 0 : 'auto', flexShrink: 0 }} />}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '12px 16px', borderTop: `1px solid ${THEME.border}` }}>
        <Link to="/" style={{
          display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px',
          borderRadius: 8, color: '#6b7280', textDecoration: 'none', fontSize: 12.5,
          fontWeight: 500, marginBottom: 6,
        }}>
          <Store size={15} />Lihat Toko Saya
        </Link>
        <button onClick={logout} style={{
          display: 'flex', alignItems: 'center', gap: 8, width: '100%',
          padding: '8px 10px', borderRadius: 8, color: '#ef4444', border: 'none',
          background: 'none', cursor: 'pointer', fontSize: 12.5, fontWeight: 600,
        }}>
          <LogOut size={15} />Keluar
        </button>
      </div>
    </aside>
  )
}

// ─── Top Bar ──────────────────────────────────────────────────────────────────
const RestoTopBar = ({ onMenuToggle }) => {
  const { user } = useAuth()
  return (
    <header className="glass-panel" style={{
      position: 'fixed', top: 0, left: 0, right: 0, height: 60, zIndex: 30,
      borderBottom: `1px solid ${THEME.border}`,
      display: 'flex', alignItems: 'center', padding: '0 20px', gap: 16,
      boxShadow: '0 2px 8px rgba(5,150,105,0.06)',
    }}>
      <button onClick={onMenuToggle} style={{
        width: 36, height: 36, borderRadius: 8, border: 'none',
        background: THEME.bg, cursor: 'pointer', display: 'flex',
        alignItems: 'center', justifyContent: 'center', color: THEME.primary, flexShrink: 0,
      }}>
        <MenuIcon size={18} />
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{
          width: 28, height: 28, borderRadius: '50%',
          background: `linear-gradient(135deg, ${THEME.primary}, #10b981)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'white', fontSize: 12, fontWeight: 700,
        }}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <p style={{ fontSize: 12, fontWeight: 700, color: '#111827', lineHeight: 1.2 }}>{user?.name}</p>
          <p style={{ fontSize: 10, color: THEME.primary, fontWeight: 600 }}>Penjual / Owner</p>
        </div>
      </div>

      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
        {/* Quick stats */}
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px',
            background: THEME.bg, borderRadius: 8, border: `1px solid ${THEME.border}`,
          }}>
            <TrendingUp size={13} color={THEME.primary} />
            <span style={{ fontSize: 12, fontWeight: 700, color: THEME.text }}>Rp 1,2 Jt</span>
            <span style={{ fontSize: 10, color: '#9ca3af' }}>hari ini</span>
          </div>
        </div>

        <button style={{
          position: 'relative', width: 36, height: 36, borderRadius: 8,
          background: THEME.bg, border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: THEME.primary,
        }}>
          <Bell size={18} />
          <span style={{
            position: 'absolute', top: 6, right: 6, width: 8, height: 8,
            borderRadius: '50%', background: '#ef4444', border: '2px solid white',
          }} />
        </button>
      </div>
    </header>
  )
}

// ─── Resto Layout ─────────────────────────────────────────────────────────────
const RestoLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // Di layar kecil, tutup sidebar default
  useEffect(() => {
    const check = () => { if (window.innerWidth < 1024) setSidebarOpen(false) }
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const sidebarWidth = sidebarOpen ? 240 : 0

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* Overlay mobile */}
      <AnimatePresence>
        {sidebarOpen && window.innerWidth < 1024 && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)',
              zIndex: 35, backdropFilter: 'blur(2px)',
            }}
          />
        )}
      </AnimatePresence>

      <RestoSidebar collapsed={!sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <RestoTopBar onMenuToggle={() => setSidebarOpen(v => !v)} />

      <main style={{
        marginLeft: sidebarWidth,
        paddingTop: 60,
        flex: 1,
        minHeight: '100vh',
        transition: 'margin-left 0.25s ease',
        overflow: 'auto',
      }}>
        <div style={{ padding: '28px 28px 40px' }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default RestoLayout
