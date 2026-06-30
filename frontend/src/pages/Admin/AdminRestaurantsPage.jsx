import { useState } from 'react'
import { motion } from 'framer-motion'
import { Store, CheckCircle, XCircle, Clock, MapPin, Eye, Search, Filter } from 'lucide-react'

const R = { primary: '#dc2626', light: '#fee2e2', bg: '#fff5f5', text: '#7f1d1d', border: '#fecaca' }

const restaurants = [
  { id: 1, name: 'Warung Bu Siti',       owner: 'Siti Nusantara', city: 'Jakarta Selatan', status: 'verified',  orders: 234, rating: 4.7, joined: '10 Mar 2026' },
  { id: 2, name: 'Bakso Mania Pak Ahmad', owner: 'Ahmad Bakso',   city: 'Jakarta Selatan', status: 'verified',  orders: 189, rating: 4.5, joined: '15 Apr 2026' },
  { id: 3, name: 'Sate Pak Wahyu',        owner: 'Wahyu Santoso', city: 'Jakarta Barat',   status: 'pending',   orders: 0,   rating: 0,   joined: '29 Jun 2026' },
  { id: 4, name: 'Mie Ayam Ceria',        owner: 'Sri Mulyani',   city: 'Tangerang',       status: 'pending',   orders: 0,   rating: 0,   joined: '29 Jun 2026' },
  { id: 5, name: 'Warung Padang Asli',    owner: 'Andi Saputra',  city: 'Depok',           status: 'pending',   orders: 0,   rating: 0,   joined: '28 Jun 2026' },
  { id: 6, name: 'Pizza Nusantara',       owner: 'Bima Sakti',    city: 'Jakarta Pusat',   status: 'suspended', orders: 45,  rating: 3.2, joined: '01 May 2026' },
]

const statusMap = {
  verified:  { label: 'Terverifikasi', color: '#059669', bg: '#d1fae5', icon: CheckCircle },
  pending:   { label: 'Menunggu',      color: '#d97706', bg: '#fef3c7', icon: Clock },
  suspended: { label: 'Disuspend',     color: R.primary, bg: R.light,  icon: XCircle },
}

export default function AdminRestaurantsPage() {
  const [list, setList] = useState(restaurants)
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState('Semua')

  const tabs = ['Semua', 'Menunggu', 'Terverifikasi', 'Disuspend']
  const counts = {
    'Menunggu': list.filter(r => r.status === 'pending').length,
    'Disuspend': list.filter(r => r.status === 'suspended').length,
  }

  const shown = list.filter(r => {
    const matchQ = r.name.toLowerCase().includes(q.toLowerCase()) || r.owner.toLowerCase().includes(q.toLowerCase())
    const matchFilter = filter === 'Semua' || statusMap[r.status]?.label === filter
    return matchQ && matchFilter
  })

  const verify  = (id) => setList(p => p.map(r => r.id === id ? { ...r, status: 'verified'  } : r))
  const suspend = (id) => setList(p => p.map(r => r.id === id ? { ...r, status: 'suspended' } : r))
  const restore = (id) => setList(p => p.map(r => r.id === id ? { ...r, status: 'verified'  } : r))

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>Kelola Restauran</h1>
        <p style={{ fontSize: 13, color: '#9ca3af', marginTop: 3 }}>
          {list.filter(r => r.status === 'verified').length} terverifikasi · {list.filter(r => r.status === 'pending').length} menunggu
        </p>
      </motion.div>

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 200px' }}>
          <Search size={15} color="#9ca3af" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Cari nama atau pemilik..."
            style={{ width: '100%', paddingLeft: 36, paddingRight: 12, paddingTop: 9, paddingBottom: 9, borderRadius: 10, border: '1.5px solid #e5e7eb', outline: 'none', fontSize: 13, background: 'white', boxSizing: 'border-box' }} />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {tabs.map(t => (
            <button key={t} onClick={() => setFilter(t)} style={{
              padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
              fontSize: 12.5, fontWeight: 600, position: 'relative',
              background: filter === t ? '#111827' : '#f3f4f6',
              color: filter === t ? 'white' : '#6b7280',
            }}>
              {t}
              {counts[t] > 0 && (
                <span style={{
                  position: 'absolute', top: -5, right: -5, width: 16, height: 16,
                  borderRadius: '50%', background: R.primary, color: 'white',
                  fontSize: 9, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid white',
                }}>{counts[t]}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: 'white', borderRadius: 16, border: '1px solid #f3f4f6', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb' }}>
              {['Restoran', 'Pemilik', 'Kota', 'Total Order', 'Rating', 'Status', 'Aksi'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11.5, fontWeight: 700, color: '#6b7280', letterSpacing: '0.04em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map(r => {
              const s = statusMap[r.status]
              const SIcon = s.icon
              return (
                <tr key={r.id} style={{ borderTop: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 8, background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Store size={16} color="#9ca3af" />
                      </div>
                      <div>
                        <p style={{ fontSize: 13.5, fontWeight: 700, color: '#111827' }}>{r.name}</p>
                        <p style={{ fontSize: 11, color: '#9ca3af' }}>Bergabung {r.joined}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 12px', fontSize: 13, color: '#374151' }}>{r.owner}</td>
                  <td style={{ padding: '14px 12px' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#6b7280' }}>
                      <MapPin size={11} />{r.city}
                    </span>
                  </td>
                  <td style={{ padding: '14px 12px', fontSize: 13, fontWeight: 700, color: '#111827' }}>{r.orders.toLocaleString()}</td>
                  <td style={{ padding: '14px 12px', fontSize: 13 }}>
                    {r.rating > 0 ? <span style={{ color: '#f59e0b', fontWeight: 700 }}>⭐ {r.rating}</span> : <span style={{ color: '#d1d5db' }}>–</span>}
                  </td>
                  <td style={{ padding: '14px 12px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, color: s.color, background: s.bg, padding: '3px 9px', borderRadius: 20 }}>
                      <SIcon size={11} />{s.label}
                    </span>
                  </td>
                  <td style={{ padding: '14px 12px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      {r.status === 'pending' && (
                        <button onClick={() => verify(r.id)} style={{
                          padding: '5px 10px', background: '#d1fae5', color: '#059669',
                          border: 'none', borderRadius: 7, fontSize: 11, fontWeight: 700, cursor: 'pointer',
                        }}>✅ Verifikasi</button>
                      )}
                      {r.status === 'verified' && (
                        <button onClick={() => suspend(r.id)} style={{
                          padding: '5px 10px', background: R.light, color: R.primary,
                          border: 'none', borderRadius: 7, fontSize: 11, fontWeight: 700, cursor: 'pointer',
                        }}>Suspend</button>
                      )}
                      {r.status === 'suspended' && (
                        <button onClick={() => restore(r.id)} style={{
                          padding: '5px 10px', background: '#eff6ff', color: '#3b82f6',
                          border: 'none', borderRadius: 7, fontSize: 11, fontWeight: 700, cursor: 'pointer',
                        }}>Aktifkan</button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
            {shown.length === 0 && (
              <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>Tidak ada restoran ditemukan</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
