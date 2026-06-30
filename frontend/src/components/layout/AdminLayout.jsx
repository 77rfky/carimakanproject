import { Outlet, Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Users, Store, Tag, BarChart3,
  Bell, LogOut, ChevronRight, Menu as MenuIcon, X,
  ShieldCheck, Settings, FileText,
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../hooks/useAuth'

// ─── Warna tema admin ─────────────────────────────────────────────────────────
const THEME = {
  primary: '#dc2626',   // red-600
  dark:    '#991b1b',   // red-800
  light:   '#fee2e2',   // red-100
  bg:      '#fff5f5',
  text:    '#7f1d1d',   // red-900
  border:  '#fecaca',   // red-200
}

// ─── Nav items ────────────────────────────────────────────────────────────────
const navItems = [
  { to: '/admin/dashboard',    icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/pengguna',     icon: Users,           label: 'Pengguna', badge: '12' },
  { to: '/admin/restauran',    icon: Store,           label: 'Restauran', badge: '3' },
  { to: '/admin/kategori',     icon: Tag,             label: 'Kategori' },
  { to: '/admin/laporan',      icon: BarChart3,       label: 'Laporan' },
  { to: '/admin/pengaturan',   icon: Settings,        label: 'Pengaturan' },
]

// ─── Sidebar ──────────────────────────────────────────────────────────────────
const AdminSidebar = ({ collapsed, onClose }) => {
  const location = useLocation()
  const { user, logout } = useAuth()
  const isActive = (p) => location.pathname.startsWith(p)

  return (
    <aside className="glass-dark" style={{
      width: collapsed ? 0 : 240,
      display: 'flex',
      flexDirection: 'column',
      height: '100vh',
      position: 'fixed',
      top: 0, left: 0,
      zIndex: 40,
      transition: 'width 0.25s ease',
      overflow: 'hidden',
    }}>
      {/* Logo */}
      <div style={{
        padding: '20px 20px 16px',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        minWidth: 240,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: `linear-gradient(135deg, ${THEME.primary}, ${THEME.dark})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <ShieldCheck size={18} color="white" />
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 800, color: 'white', lineHeight: 1.2 }}>CariMakan</p>
            <p style={{ fontSize: 10, color: THEME.primary, fontWeight: 700, letterSpacing: '0.06em' }}>
              PANEL PENGELOLA
            </p>
          </div>
        </div>
        <button onClick={onClose} style={{
          padding: 4, color: '#6b7280', cursor: 'pointer', border: 'none', background: 'none',
        }}>
          <X size={18} />
        </button>
      </div>

      {/* Admin info */}
      <div style={{ padding: '14px 16px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: `linear-gradient(135deg, ${THEME.primary}, #f87171)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontSize: 14, fontWeight: 800, flexShrink: 0,
          }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <p style={{ fontSize: 12.5, fontWeight: 700, color: 'white' }}>{user?.name}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e' }} />
              <p style={{ fontSize: 10, color: '#9ca3af' }}>Super Admin</p>
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '14px 10px' }}>
        {navItems.map(({ to, icon: Icon, label, badge }) => {
          const active = isActive(to)
          return (
            <Link key={to} to={to} style={{
              display: 'flex', alignItems: 'center', gap: 11,
              padding: '10px 12px', borderRadius: 9, marginBottom: 2,
              textDecoration: 'none', transition: 'all 0.15s',
              background: active ? 'rgba(220,38,38,0.18)' : 'transparent',
              color: active ? '#f87171' : '#9ca3af',
              fontWeight: active ? 700 : 500, fontSize: 13.5, minWidth: 220,
            }}>
              <Icon size={16} color={active ? '#f87171' : '#6b7280'} strokeWidth={active ? 2.2 : 1.8} />
              {label}
              {badge && (
                <span style={{
                  marginLeft: 'auto', background: THEME.primary, color: 'white',
                  fontSize: 10, fontWeight: 800, padding: '1px 7px', borderRadius: 20,
                }}>{badge}</span>
              )}
              {active && !badge && <ChevronRight size={14} color="#f87171" style={{ marginLeft: 'auto' }} />}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
        <button onClick={logout} style={{
          display: 'flex', alignItems: 'center', gap: 8, width: '100%',
          padding: '9px 12px', borderRadius: 9, color: '#f87171',
          border: '1px solid rgba(220,38,38,0.25)', background: 'rgba(220,38,38,0.1)',
          cursor: 'pointer', fontSize: 13, fontWeight: 600,
        }}>
          <LogOut size={15} />Keluar dari Panel
        </button>
      </div>
    </aside>
  )
}

// ─── Top Bar ──────────────────────────────────────────────────────────────────
const AdminTopBar = ({ onMenuToggle }) => {
  return (
    <header className="glass-panel" style={{
      position: 'fixed', top: 0, left: 0, right: 0, height: 60, zIndex: 30,
      borderBottom: `1px solid rgba(220,38,38,0.2)`,
      display: 'flex', alignItems: 'center', padding: '0 24px', gap: 16,
    }}>
      <button onClick={onMenuToggle} style={{
        width: 36, height: 36, borderRadius: 8, border: 'none',
        background: THEME.light, cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: THEME.primary, flexShrink: 0,
      }}>
        <MenuIcon size={18} />
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <ShieldCheck size={20} color={THEME.primary} />
        <span style={{ fontSize: 15, fontWeight: 800, color: '#111827' }}>
          Panel <span style={{ color: THEME.primary }}>Pengelola</span>
        </span>
      </div>

      {/* Quick stats chips */}
      <div style={{ marginLeft: 'auto', display: 'flex', gap: 10, alignItems: 'center' }}>
        {[
          { label: '2.4K Pengguna', color: '#7c3aed' },
          { label: '128 Restauran', color: '#059669' },
          { label: '3 Menunggu Verif', color: THEME.primary },
        ].map(({ label, color }) => (
          <div key={label} style={{
            padding: '4px 10px', borderRadius: 20,
            background: `${color}15`, border: `1px solid ${color}30`,
            fontSize: 11, fontWeight: 700, color,
          }}>
            {label}
          </div>
        ))}

        <button style={{
          position: 'relative', width: 36, height: 36, borderRadius: 8,
          background: THEME.light, border: 'none', cursor: 'pointer',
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

// ─── Admin Layout ─────────────────────────────────────────────────────────────
const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true)

  useEffect(() => {
    const check = () => { if (window.innerWidth < 1024) setSidebarOpen(false) }
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const sidebarWidth = sidebarOpen ? 240 : 0

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      <AnimatePresence>
        {sidebarOpen && window.innerWidth < 1024 && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSidebarOpen(false)}
            style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
              zIndex: 35, backdropFilter: 'blur(2px)',
            }}
          />
        )}
      </AnimatePresence>

      <AdminSidebar collapsed={!sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <AdminTopBar onMenuToggle={() => setSidebarOpen(v => !v)} />

      <main style={{
        marginLeft: sidebarWidth,
        paddingTop: 60,
        flex: 1,
        minHeight: '100vh',
        transition: 'margin-left 0.25s ease',
        overflow: 'auto',
      }}>
        <div style={{ padding: '28px 28px 48px' }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default AdminLayout
