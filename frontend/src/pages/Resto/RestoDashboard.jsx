import { motion } from 'framer-motion'
import {
  TrendingUp, ShoppingBag, Star, UtensilsCrossed,
  Clock, CheckCircle2, XCircle, AlertCircle,
  ArrowUpRight, Eye,
} from 'lucide-react'

const G = { primary: '#059669', light: '#d1fae5', bg: '#f0fdf4', text: '#065f46', border: '#a7f3d0' }

// ─── Stat card ────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, icon: Icon, color, delay }) => (
  <motion.div
    whileHover={{ y: -4 }}
    whileTap={{ scale: 0.97 }}
    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.4 }}
    className="card p-5"
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <p style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600, marginBottom: 4 }}>{label}</p>
        <p style={{ fontSize: 26, fontWeight: 800, color: '#111827', lineHeight: 1 }}>{value}</p>
        {sub && <p style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>{sub}</p>}
      </div>
      <div style={{
        width: 44, height: 44, borderRadius: 12,
        background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={20} color={color} />
      </div>
    </div>
  </motion.div>
)

// ─── Order row ────────────────────────────────────────────────────────────────
const orderStatusMap = {
  pending:    { label: 'Menunggu',  color: '#f59e0b', bg: '#fef3c7', icon: Clock },
  confirmed:  { label: 'Dikonfirmasi', color: G.primary, bg: G.light, icon: CheckCircle2 },
  preparing:  { label: 'Dimasak',  color: '#3b82f6', bg: '#dbeafe', icon: UtensilsCrossed },
  completed:  { label: 'Selesai',  color: '#6b7280', bg: '#f3f4f6', icon: CheckCircle2 },
  cancelled:  { label: 'Dibatalkan', color: '#ef4444', bg: '#fee2e2', icon: XCircle },
}

const demoOrders = [
  { id: 'ORD-001', buyer: 'Budi Santoso',   items: 'Nasi Gudeg × 2, Es Teh', total: 55000, status: 'pending',   time: '5 mnt lalu' },
  { id: 'ORD-002', buyer: 'Dewi Pratiwi',   items: 'Ayam Bakar, Nasi Pecel',  total: 46000, status: 'preparing', time: '18 mnt lalu' },
  { id: 'ORD-003', buyer: 'Rizky Putra',    items: 'Nasi Gudeg Komplit × 1',  total: 25000, status: 'confirmed', time: '32 mnt lalu' },
  { id: 'ORD-004', buyer: 'Maya Indah',     items: 'Es Teh × 3',              total: 15000, status: 'completed', time: '1 jam lalu' },
]

// ─── Chart mini (bar) ─────────────────────────────────────────────────────────
const weekData = [
  { day: 'Sen', val: 420000 }, { day: 'Sel', val: 680000 },
  { day: 'Rab', val: 510000 }, { day: 'Kam', val: 790000 },
  { day: 'Jum', val: 920000 }, { day: 'Sab', val: 1100000 },
  { day: 'Min', val: 850000 },
]
const maxVal = Math.max(...weekData.map(d => d.val))

export default function RestoDashboard() {
  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <UtensilsCrossed className="text-emerald-600" /> Dashboard Restoran
        </h1>
        <p style={{ fontSize: 13.5, color: '#9ca3af', marginTop: 3 }}>
          Senin, 30 Juni 2026 — Selamat datang kembali!
        </p>
      </motion.div>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard label="Pesanan Hari Ini"  value="18"        sub="↑ 3 dari kemarin"  icon={ShoppingBag}    color="#3b82f6" delay={0} />
        <StatCard label="Pendapatan Hari Ini" value="Rp 1,2 Jt" sub="↑ 12% dari kemarin" icon={TrendingUp}  color={G.primary} delay={0.05} />
        <StatCard label="Rating Restoran"  value="4.7 ⭐"    sub="dari 234 ulasan"   icon={Star}           color="#f59e0b" delay={0.1} />
        <StatCard label="Menu Aktif"       value="12"         sub="dari 15 menu total" icon={UtensilsCrossed} color="#8b5cf6" delay={0.15} />
      </div>

      {/* Chart + Pesanan Baru */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 20, marginBottom: 24 }}>
        {/* Grafik mingguan */}
        <motion.div
          initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
          className="card p-5"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Pendapatan Mingguan</p>
            <span style={{ fontSize: 11, color: G.primary, fontWeight: 600, background: G.light, padding: '3px 9px', borderRadius: 20 }}>7 Hari</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 100 }}>
            {weekData.map(({ day, val }) => (
              <div key={day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <div style={{
                  width: '100%', borderRadius: 6,
                  height: `${(val / maxVal) * 90}px`,
                  background: day === 'Sab' ? G.primary : G.light,
                  transition: 'height 0.6s ease',
                }} />
                <span style={{ fontSize: 10, color: '#9ca3af', fontWeight: 600 }}>{day}</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 14, padding: '10px 14px', background: G.bg, borderRadius: 10 }}>
            <p style={{ fontSize: 11, color: G.text, fontWeight: 700 }}>
              Total minggu ini: <span style={{ color: G.primary }}>Rp 5,27 Juta</span>
            </p>
          </div>
        </motion.div>

        {/* Pesanan baru */}
        <motion.div
          initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}
          className="card p-5"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Pesanan Terbaru</p>
            <a href="/resto/orders" style={{
              fontSize: 12, color: G.primary, fontWeight: 600, textDecoration: 'none',
              display: 'flex', alignItems: 'center', gap: 4,
            }}>
              Lihat Semua <ArrowUpRight size={13} />
            </a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {demoOrders.map(order => {
              const s = orderStatusMap[order.status]
              const SIcon = s.icon
              return (
                <motion.div whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }} key={order.id} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '10px 12px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.4)',
                  background: 'rgba(255,255,255,0.25)',
                }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 8, background: s.bg,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <SIcon size={15} color={s.color} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 12.5, fontWeight: 700, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {order.buyer}
                    </p>
                    <p style={{ fontSize: 11, color: '#9ca3af', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {order.items}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontSize: 12, fontWeight: 700, color: '#111827' }}>Rp {order.total.toLocaleString()}</p>
                    <span style={{ fontSize: 10, color: s.color, fontWeight: 600, background: s.bg, padding: '1px 7px', borderRadius: 20 }}>
                      {s.label}
                    </span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </div>

      {/* Peringatan pesanan pending */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}
        style={{
          display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px',
          background: '#fef3c7', border: '1px solid #fde68a', borderRadius: 14,
        }}
      >
        <AlertCircle size={20} color="#d97706" />
        <div>
          <p style={{ fontSize: 13, fontWeight: 700, color: '#92400e' }}>1 pesanan menunggu konfirmasi</p>
          <p style={{ fontSize: 11.5, color: '#b45309' }}>Segera konfirmasi pesanan dari Budi Santoso sebelum otomatis dibatalkan.</p>
        </div>
        <motion.a href="/resto/orders" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} style={{
          marginLeft: 'auto', padding: '7px 14px', background: '#d97706', color: 'white',
          borderRadius: 8, fontSize: 12, fontWeight: 700, textDecoration: 'none', flexShrink: 0,
        }}>
          Konfirmasi
        </motion.a>
      </motion.div>
    </div>
  )
}
