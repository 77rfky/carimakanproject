import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Clock, CheckCircle2, XCircle, Flame, CheckCheck, ChevronDown, MapPin, Inbox, Check, ChefHat, PackageCheck } from 'lucide-react'

const G = { primary: '#059669', light: '#d1fae5', bg: '#f0fdf4', text: '#065f46', border: '#a7f3d0' }

const STATUS = {
  pending:    { label: 'Menunggu',    color: '#d97706', bg: '#fef3c7', icon: Clock,         action: 'Konfirmasi',  nextStatus: 'confirmed'  },
  confirmed:  { label: 'Dikonfirmasi', color: G.primary, bg: G.light,  icon: ChefHat,       action: 'Mulai Masak', nextStatus: 'preparing'  },
  preparing:  { label: 'Dimasak',     color: '#3b82f6', bg: '#dbeafe', icon: Flame,         action: 'Siap Antar',  nextStatus: 'ready'      },
  ready:      { label: 'Siap Antar',  color: '#7c3aed', bg: '#ede9fe', icon: PackageCheck,  action: 'Selesai',     nextStatus: 'completed'  },
  completed:  { label: 'Selesai',     color: '#6b7280', bg: '#f3f4f6', icon: CheckCircle2,  action: null,          nextStatus: null         },
  cancelled:  { label: 'Dibatalkan',  color: '#ef4444', bg: '#fee2e2', icon: XCircle,       action: null,          nextStatus: null         },
}

const getStepIndex = (status) => {
  if (status === 'pending') return 0;
  if (status === 'confirmed' || status === 'preparing') return 1;
  if (status === 'ready') return 2;
  if (status === 'completed') return 3;
  return -1;
}
const STEP_LABELS = ['Menunggu', 'Diproses', 'Siap Antar', 'Selesai'];

const initOrders = [
  { id: 'ORD-001', buyer: 'Budi Santoso',  phone: '0812-xxxx', items: [{ name: 'Nasi Gudeg Komplit', qty: 2, price: 25000 }, { name: 'Es Teh Manis', qty: 1, price: 5000 }], status: 'pending',   address: 'Jl. Kemang Raya No. 10', time: '15:04' },
  { id: 'ORD-002', buyer: 'Dewi Pratiwi',  phone: '0819-xxxx', items: [{ name: 'Ayam Bakar Kecap',  qty: 1, price: 28000 }, { name: 'Nasi Pecel',   qty: 1, price: 18000 }], status: 'preparing', address: 'Jl. Sudirman Kav. 52', time: '14:49' },
  { id: 'ORD-003', buyer: 'Rizky Putra',   phone: '0878-xxxx', items: [{ name: 'Nasi Gudeg Komplit', qty: 1, price: 25000 }], status: 'confirmed', address: 'Jl. Fatmawati No. 8', time: '14:35' },
  { id: 'ORD-004', buyer: 'Maya Indah',    phone: '0856-xxxx', items: [{ name: 'Es Teh Manis',      qty: 3, price: 5000  }], status: 'completed', address: 'Jl. Ragunan No. 22',  time: '13:55' },
]

const TABS = ['Semua', 'Menunggu', 'Diproses', 'Selesai', 'Dibatalkan']
const tabFilter = {
  'Semua': () => true,
  'Menunggu': o => o.status === 'pending',
  'Diproses': o => ['confirmed','preparing','ready'].includes(o.status),
  'Selesai':  o => o.status === 'completed',
  'Dibatalkan': o => o.status === 'cancelled',
}

export default function RestoOrdersPage() {
  const [orders, setOrders] = useState(initOrders)
  const [tab, setTab] = useState('Semua')
  const [expanded, setExpanded] = useState(null)

  const shown = orders.filter(tabFilter[tab])
  const counts = {
    'Menunggu': orders.filter(o => o.status === 'pending').length,
    'Diproses': orders.filter(o => ['confirmed','preparing','ready'].includes(o.status)).length,
  }

  const advanceOrder = (id) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== id) return o
      const next = STATUS[o.status]?.nextStatus
      return next ? { ...o, status: next } : o
    }))
  }

  const cancelOrder = (id) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'cancelled' } : o))
  }

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>Pesanan Masuk</h1>
        <p style={{ fontSize: 13, color: '#9ca3af', marginTop: 3 }}>Kelola dan update status pesanan pembeli</p>
      </motion.div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '8px 16px', borderRadius: 10, border: 'none', cursor: 'pointer',
            fontSize: 13, fontWeight: 700, position: 'relative',
            background: tab === t ? G.primary : G.bg,
            color: tab === t ? 'white' : G.text,
          }}>
            {t}
            {counts[t] > 0 && (
              <span style={{
                position: 'absolute', top: -5, right: -5, width: 17, height: 17,
                borderRadius: '50%', background: '#ef4444', color: 'white',
                fontSize: 10, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: '2px solid white',
              }}>{counts[t]}</span>
            )}
          </button>
        ))}
      </div>

      {/* Order cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <AnimatePresence>
          {shown.map(order => {
            const s = STATUS[order.status]
            const SIcon = s.icon
            const isExpanded = expanded === order.id
            const total = order.items.reduce((sum, i) => sum + i.price * i.qty, 0)

            return (
              <motion.div key={order.id}
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                style={{
                  background: 'white', borderRadius: 14, border: `1px solid ${G.border}`,
                  overflow: 'hidden',
                }}
              >
                {/* Header */}
                <div
                  onClick={() => setExpanded(isExpanded ? null : order.id)}
                  style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer' }}
                >
                  <div style={{
                    width: 38, height: 38, borderRadius: 10, background: s.bg,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <SIcon size={18} color={s.color} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <p style={{ fontSize: 13.5, fontWeight: 700, color: '#111827' }}>{order.buyer}</p>
                      <span style={{
                        fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
                        color: s.color, background: s.bg,
                      }}>{s.label}</span>
                    </div>
                    <p style={{ fontSize: 11.5, color: '#9ca3af', marginTop: 2 }}>
                      {order.id} · {order.time} · {order.items.length} item
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: 14, fontWeight: 800, color: '#111827' }}>Rp {total.toLocaleString()}</p>
                    <ChevronDown size={14} color="#9ca3af" style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: '0.2s' }} />
                  </div>
                </div>

                {/* Detail */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div style={{ padding: '0 16px 16px', borderTop: `1px solid ${G.border}` }}>
                        {/* Stepper */}
                        {order.status !== 'cancelled' && (
                          <div style={{ padding: '24px 16px 16px', position: 'relative' }}>
                            {/* Track container */}
                            <div style={{ position: 'absolute', top: 36, left: 48, right: 48, height: 2, background: '#e5e7eb', zIndex: 0 }}>
                              <motion.div 
                                initial={{ width: '0%' }}
                                animate={{ width: `${(Math.max(0, getStepIndex(order.status)) / 3) * 100}%` }}
                                transition={{ duration: 0.6, ease: 'easeInOut' }}
                                style={{ height: '100%', background: G.primary, borderRadius: 2 }}
                              />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 2 }}>
                              {STEP_LABELS.map((stepLabel, idx) => {
                                const currentIdx = getStepIndex(order.status);
                                const isPast = currentIdx >= idx;
                                const isActive = currentIdx === idx;
                                return (
                                  <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, width: 64 }}>
                                    <motion.div 
                                      initial={{ scale: 0.8 }}
                                      animate={{ scale: isActive ? 1.15 : 1, backgroundColor: isPast ? G.primary : 'white' }}
                                      style={{ 
                                        width: 24, height: 24, borderRadius: '50%', 
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: isPast ? 'white' : '#9ca3af', border: `2px solid ${isPast ? G.primary : '#e5e7eb'}`,
                                        transition: 'background-color 0.4s, border-color 0.4s'
                                      }}
                                    >
                                      {isPast ? <Check size={14} strokeWidth={3} /> : <span style={{ fontSize: 10, fontWeight: 600 }}>{idx + 1}</span>}
                                    </motion.div>
                                    <span style={{ fontSize: 10, fontWeight: isActive ? 700 : 500, color: isPast ? '#111827' : '#9ca3af', textAlign: 'center' }}>
                                      {stepLabel}
                                    </span>
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        )}
                        {/* Items */}
                        <div style={{ paddingTop: order.status !== 'cancelled' ? 0 : 12, marginBottom: 12 }}>
                          {order.items.map((item, i) => (
                            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 13 }}>
                              <span style={{ color: '#374151' }}>{item.name} × {item.qty}</span>
                              <span style={{ fontWeight: 700, color: '#111827' }}>Rp {(item.price * item.qty).toLocaleString()}</span>
                            </div>
                          ))}
                          <div style={{ borderTop: '1px dashed #e5e7eb', marginTop: 8, paddingTop: 8, display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 800 }}>
                            <span>Total</span><span style={{ color: G.primary }}>Rp {total.toLocaleString()}</span>
                          </div>
                        </div>
                        {/* Alamat */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#4b5563', marginBottom: 12, padding: '10px 12px', background: '#f9fafb', borderRadius: 8, border: `1px solid #f3f4f6` }}>
                          <MapPin size={14} color="#6b7280" style={{ flexShrink: 0 }} />
                          <span>{order.address} · {order.phone}</span>
                        </div>
                        {/* Actions */}
                        {s.action && (
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button onClick={() => advanceOrder(order.id)} style={{
                              flex: 1, padding: '10px', background: G.primary, color: 'white',
                              border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)', transition: 'opacity 0.2s'
                            }} onMouseOver={(e) => e.currentTarget.style.opacity = '0.9'} onMouseOut={(e) => e.currentTarget.style.opacity = '1'}>
                              <Check size={16} /> {s.action}
                            </button>
                            {order.status === 'pending' && (
                              <button onClick={() => cancelOrder(order.id)} style={{
                                padding: '10px 16px', background: 'white', color: '#ef4444',
                                border: '1px solid #fee2e2', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                                transition: 'background-color 0.2s', boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)'
                              }} onMouseOver={(e) => e.currentTarget.style.background = '#fee2e2'} onMouseOut={(e) => e.currentTarget.style.background = 'white'}>
                                Tolak
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </AnimatePresence>
        {shown.length === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 24px', color: '#9ca3af' }}>
            <Inbox size={48} color="#d1d5db" style={{ marginBottom: 16 }} />
            <p style={{ margin: 0, fontSize: 14, fontWeight: 500, color: '#6b7280' }}>Tidak ada pesanan di tab ini</p>
          </div>
        )}
      </div>
    </div>
  )
}
