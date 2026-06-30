import { useState } from 'react'
import { motion } from 'framer-motion'
import { Users, CheckCircle, XCircle, Search, Shield, ShoppingBag, Store, ChevronDown } from 'lucide-react'

const R = { primary: '#dc2626', light: '#fee2e2', bg: '#fff5f5', text: '#7f1d1d' }

const ROLE_COLORS = {
  admin: { color: R.primary, bg: R.light, label: 'Admin' },
  owner: { color: '#059669', bg: '#d1fae5', label: 'Owner' },
  user:  { color: '#3b82f6', bg: '#dbeafe', label: 'Pembeli' },
}

const demoUsers = [
  { id: 1, name: 'Super Admin',        email: 'admin@carimakan.id',    role: 'admin', active: true,  verified: true,  joined: '01 Jan 2026', orders: 0   },
  { id: 2, name: 'Budi Santoso',       email: 'budi@example.com',      role: 'user',  active: true,  verified: true,  joined: '15 Mar 2026', orders: 12  },
  { id: 3, name: 'Siti Nusantara',     email: 'siti@warungsiti.com',    role: 'owner', active: true,  verified: true,  joined: '10 Mar 2026', orders: 0   },
  { id: 4, name: 'Ahmad Bakso',        email: 'ahmad@baksomania.com',   role: 'owner', active: true,  verified: true,  joined: '15 Apr 2026', orders: 0   },
  { id: 5, name: 'Dewi Pratiwi',       email: 'dewi@example.com',      role: 'user',  active: true,  verified: true,  joined: '20 Apr 2026', orders: 8   },
  { id: 6, name: 'Rizky Putra',        email: 'rizky@example.com',     role: 'user',  active: false, verified: false, joined: '25 Jun 2026', orders: 0   },
  { id: 7, name: 'Maya Indah',         email: 'maya@example.com',      role: 'user',  active: true,  verified: true,  joined: '28 May 2026', orders: 5   },
]

export default function AdminUsersPage() {
  const [users, setUsers] = useState(demoUsers)
  const [q, setQ] = useState('')
  const [filterRole, setFilterRole] = useState('Semua')

  const tabs = ['Semua', 'Admin', 'Owner', 'Pembeli']

  const shown = users.filter(u => {
    const matchQ = u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase())
    const matchRole = filterRole === 'Semua' || ROLE_COLORS[u.role]?.label === filterRole
    return matchQ && matchRole
  })

  const toggleActive = (id) => setUsers(p => p.map(u => u.id === id ? { ...u, active: !u.active } : u))

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>Kelola Pengguna</h1>
        <p style={{ fontSize: 13, color: '#9ca3af', marginTop: 3 }}>
          {users.length} pengguna · {users.filter(u => u.active).length} aktif · {users.filter(u => !u.active).length} nonaktif
        </p>
      </motion.div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 200px' }}>
          <Search size={15} color="#9ca3af" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Cari nama atau email..."
            style={{ width: '100%', paddingLeft: 36, paddingRight: 12, paddingTop: 9, paddingBottom: 9, borderRadius: 10, border: '1.5px solid #e5e7eb', outline: 'none', fontSize: 13, background: 'white', boxSizing: 'border-box' }} />
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {tabs.map(t => (
            <button key={t} onClick={() => setFilterRole(t)} style={{
              padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
              fontSize: 12.5, fontWeight: 600,
              background: filterRole === t ? '#111827' : '#f3f4f6',
              color: filterRole === t ? 'white' : '#6b7280',
            }}>{t}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: 'white', borderRadius: 16, border: '1px solid #f3f4f6', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb' }}>
              {['Pengguna', 'Email', 'Role', 'Order', 'Status', 'Bergabung', 'Aksi'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11.5, fontWeight: 700, color: '#6b7280', letterSpacing: '0.04em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map(u => {
              const rc = ROLE_COLORS[u.role]
              return (
                <tr key={u.id} style={{ borderTop: '1px solid #f3f4f6' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: '50%', background: rc.bg,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 14, fontWeight: 800, color: rc.color, flexShrink: 0,
                      }}>
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p style={{ fontSize: 13.5, fontWeight: 700, color: '#111827' }}>{u.name}</p>
                        {u.verified ? (
                          <span style={{ fontSize: 10, color: '#059669', display: 'flex', alignItems: 'center', gap: 3, fontWeight: 600 }}>
                            <CheckCircle size={10} />Email terverifikasi
                          </span>
                        ) : (
                          <span style={{ fontSize: 10, color: '#9ca3af', fontWeight: 600 }}>Email belum verifikasi</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 12px', fontSize: 12.5, color: '#6b7280' }}>{u.email}</td>
                  <td style={{ padding: '14px 12px' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: rc.color, background: rc.bg, padding: '2px 9px', borderRadius: 20 }}>{rc.label}</span>
                  </td>
                  <td style={{ padding: '14px 12px', fontSize: 13, fontWeight: 700, color: '#374151' }}>
                    {u.role === 'user' ? u.orders : '–'}
                  </td>
                  <td style={{ padding: '14px 12px' }}>
                    <span style={{
                      fontSize: 11, fontWeight: 700,
                      color: u.active ? '#059669' : '#9ca3af',
                      background: u.active ? '#d1fae5' : '#f3f4f6',
                      padding: '2px 9px', borderRadius: 20,
                    }}>
                      {u.active ? '● Aktif' : '● Nonaktif'}
                    </span>
                  </td>
                  <td style={{ padding: '14px 12px', fontSize: 12, color: '#9ca3af' }}>{u.joined}</td>
                  <td style={{ padding: '14px 12px' }}>
                    {u.role !== 'admin' && (
                      <button onClick={() => toggleActive(u.id)} style={{
                        padding: '5px 12px', border: 'none', borderRadius: 7,
                        fontSize: 11, fontWeight: 700, cursor: 'pointer',
                        background: u.active ? R.light : '#d1fae5',
                        color: u.active ? R.primary : '#059669',
                      }}>
                        {u.active ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
            {shown.length === 0 && (
              <tr><td colSpan={7} style={{ padding: 40, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>Pengguna tidak ditemukan</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
