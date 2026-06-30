import { motion } from 'framer-motion'
import {
  Users, Store, ShoppingBag, TrendingUp, AlertTriangle,
  CheckCircle, Clock, ArrowUpRight, Activity,
} from 'lucide-react'

const R = { primary: '#dc2626', light: '#fee2e2', bg: '#fff5f5', text: '#7f1d1d', border: '#fecaca' }

const StatCard = ({ label, value, sub, icon: Icon, color, trend, delay }) => (
  <motion.div
    whileHover={{ y: -4 }}
    whileTap={{ scale: 0.97 }}
    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
    className="card p-5"
  >
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <p style={{ fontSize: 12, color: '#9ca3af', fontWeight: 600, marginBottom: 4 }}>{label}</p>
        <p style={{ fontSize: 28, fontWeight: 800, color: '#111827', lineHeight: 1 }}>{value}</p>
        {trend && (
          <p style={{ fontSize: 11, color: trend.up ? '#059669' : '#ef4444', marginTop: 4, fontWeight: 600 }}>
            {trend.up ? '↑' : '↓'} {trend.text}
          </p>
        )}
      </div>
      <div style={{ width: 46, height: 46, borderRadius: 12, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={22} color={color} />
      </div>
    </div>
  </motion.div>
)

const pendingRestaurants = [
  { id: 1, name: 'Sate Pak Wahyu',    owner: 'Wahyu Santoso', city: 'Jakarta Barat',    since: '2 jam lalu' },
  { id: 2, name: 'Mie Ayam Ceria',    owner: 'Sri Mulyani',   city: 'Tangerang Selatan', since: '5 jam lalu' },
  { id: 3, name: 'Warung Padang Asli', owner: 'Andi Saputra', city: 'Depok',            since: '1 hari lalu' },
]

const recentTx = [
  { no: 'ORD-2006-289', user: 'Budi S.',   resto: 'Warung Bu Siti',  amount: 55000,  status: 'completed' },
  { no: 'ORD-2006-288', user: 'Dewi P.',   resto: 'Bakso Mania',     amount: 47000,  status: 'delivering' },
  { no: 'ORD-2006-287', user: 'Rizky P.',  resto: 'Warung Bu Siti',  amount: 25000,  status: 'completed' },
  { no: 'ORD-2006-286', user: 'Maya I.',   resto: 'Bakso Mania',     amount: 22000,  status: 'cancelled'  },
]

const txColor = { completed: '#059669', delivering: '#3b82f6', cancelled: '#ef4444', pending: '#f59e0b' }

export default function AdminDashboard() {
  return (
    <div>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#111827', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertTriangle className="text-red-500" /> Panel Pengelola
        </h1>
        <p style={{ fontSize: 13.5, color: '#6b7280', marginTop: 3 }}>Senin, 30 Juni 2026 — Ringkasan Platform CariMakan</p>
      </motion.div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
        <StatCard label="Total Pengguna"     value="2.418"  trend={{ up: true,  text: '128 bulan ini'  }} icon={Users}      color="#7c3aed" delay={0} />
        <StatCard label="Total Restauran"    value="134"    trend={{ up: true,  text: '8 bulan ini'    }} icon={Store}      color="#059669" delay={0.05} />
        <StatCard label="Pesanan Bulan Ini"  value="8.732"  trend={{ up: true,  text: '12% dari kemarin'}} icon={ShoppingBag} color="#3b82f6" delay={0.1} />
        <StatCard label="Pendapatan Platform" value="Rp 43 Jt" trend={{ up: true, text: '7% bulan ini'  }} icon={TrendingUp}  color={R.primary} delay={0.15} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Restauran Menunggu Verifikasi */}
        <motion.div
          initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
          className="card p-5"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: R.primary }} />
              <p style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Menunggu Verifikasi</p>
              <span style={{ background: R.light, color: R.primary, fontSize: 11, fontWeight: 800, padding: '2px 7px', borderRadius: 20 }}>
                {pendingRestaurants.length}
              </span>
            </div>
            <a href="/admin/restauran" style={{ fontSize: 12, color: R.primary, fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3 }}>
              Lihat Semua <ArrowUpRight size={13} />
            </a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {pendingRestaurants.map(r => (
              <motion.div whileHover={{ scale: 1.01 }} key={r.id} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
                borderRadius: 10, border: '1px solid rgba(255,255,255,0.4)', background: 'rgba(255,255,255,0.25)',
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: 8, background: '#fef3c7',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <Store size={16} color="#d97706" />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>{r.name}</p>
                  <p style={{ fontSize: 11, color: '#9ca3af' }}>{r.owner} · {r.city}</p>
                </div>
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <motion.button whileTap={{ scale: 0.9 }} style={{
                    padding: '5px 12px', background: '#d1fae5', color: '#059669',
                    border: 'none', borderRadius: 7, fontSize: 11, fontWeight: 700, cursor: 'pointer',
                  }}>Verifikasi</motion.button>
                  <motion.button whileTap={{ scale: 0.9 }} style={{
                    padding: '5px 12px', background: R.light, color: R.primary,
                    border: 'none', borderRadius: 7, fontSize: 11, fontWeight: 700, cursor: 'pointer',
                  }}>Tolak</motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Transaksi terbaru */}
        <motion.div
          initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 }}
          className="card p-5"
        >
          <p style={{ fontSize: 14, fontWeight: 700, color: '#111827', marginBottom: 16 }}>Transaksi Terbaru</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recentTx.map((tx, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f9fafb' }}>
                <div>
                  <p style={{ fontSize: 12.5, fontWeight: 600, color: '#111827' }}>{tx.no}</p>
                  <p style={{ fontSize: 11, color: '#9ca3af' }}>{tx.user} · {tx.resto}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#111827' }}>Rp {tx.amount.toLocaleString()}</p>
                  <span style={{ fontSize: 10, color: txColor[tx.status], fontWeight: 700 }}>● {tx.status}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* System health */}
      <motion.div
        initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="card p-5"
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <Activity size={16} color={R.primary} />
          <p style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Status Sistem</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
          {[
            { label: 'API Server',    status: 'OK',     ok: true  },
            { label: 'Database',      status: 'OK',     ok: true  },
            { label: 'Payment Gate',  status: 'OK',     ok: true  },
            { label: 'Email Service', status: 'Lambat', ok: false },
          ].map(({ label, status, ok }) => (
            <div key={label} style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px',
              borderRadius: 10, background: ok ? '#f0fdf4' : '#fff5f5',
              border: `1px solid ${ok ? '#a7f3d0' : '#fecaca'}`,
            }}>
              {ok
                ? <CheckCircle size={15} color="#059669" />
                : <AlertTriangle size={15} color={R.primary} />}
              <div>
                <p style={{ fontSize: 12, fontWeight: 700, color: ok ? '#065f46' : R.text }}>{label}</p>
                <p style={{ fontSize: 10, color: ok ? '#059669' : R.primary, fontWeight: 600 }}>{status}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
