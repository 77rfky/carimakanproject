import { useState } from 'react'
import { motion } from 'framer-motion'
import { Camera, Clock, MapPin, Phone, Mail, Save, ToggleRight, ToggleLeft, Crosshair } from 'lucide-react'

const G = { primary: '#059669', light: '#d1fae5', bg: '#f0fdf4', text: '#065f46', border: '#a7f3d0' }

const Field = ({ label, type = 'text', value, onChange, placeholder, hint }) => (
  <div style={{ marginBottom: 18 }}>
    <label style={{ fontSize: 12.5, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>
      {label}
    </label>
    {type === 'textarea' ? (
      <textarea
        value={value} onChange={onChange} placeholder={placeholder} rows={3}
        style={{
          width: '100%', padding: '10px 14px', borderRadius: 10, border: `1.5px solid ${G.border}`,
          fontSize: 13.5, outline: 'none', resize: 'vertical', background: 'white',
          boxSizing: 'border-box', fontFamily: 'inherit',
        }}
      />
    ) : (
      <input
        type={type} value={value} onChange={onChange} placeholder={placeholder}
        style={{
          width: '100%', padding: '10px 14px', borderRadius: 10, border: `1.5px solid ${G.border}`,
          fontSize: 13.5, outline: 'none', background: 'white', boxSizing: 'border-box',
        }}
      />
    )}
    {hint && <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>{hint}</p>}
  </div>
)

export default function RestoProfilePage() {
  const [form, setForm] = useState({
    name: 'Warung Bu Siti',
    description: 'Masakan rumahan otentik dengan cita rasa Jawa yang lezat.',
    phone: '08123000001',
    email: 'siti@warungsiti.com',
    address: 'Jl. Pasar Minggu No. 5',
    city: 'Bandar Lampung',
    latitude: '-5.450000',
    longitude: '105.266670',
    openTime: '09:00',
    closeTime: '21:00',
    minOrder: '15000',
    delivery: '25',
    isOpen: true,
  })
  const [saved, setSaved] = useState(false)

  const up = (field) => (e) => setForm(p => ({ ...p, [field]: e.target.value }))

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert("Browser Anda tidak mendukung deteksi lokasi otomatis.")
      return
    }
    navigator.geolocation.getCurrentPosition((pos) => {
      setForm(p => ({
        ...p,
        latitude: pos.coords.latitude.toFixed(6),
        longitude: pos.coords.longitude.toFixed(6)
      }))
    }, (err) => {
      alert("Gagal mengambil lokasi: " + err.message)
    })
  }

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>Pengaturan Toko</h1>
        <p style={{ fontSize: 13, color: '#9ca3af', marginTop: 3 }}>Kelola informasi dan profil restoran Anda</p>
      </motion.div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 24, alignItems: 'flex-start' }}>
        {/* Foto toko */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ background: 'white', borderRadius: 16, border: `1px solid ${G.border}`, padding: 20 }}>
            <p style={{ fontSize: 13.5, fontWeight: 700, color: '#111827', marginBottom: 14 }}>Foto & Banner</p>
            {/* Logo */}
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <div style={{
                width: 90, height: 90, borderRadius: '50%', margin: '0 auto 10px',
                background: G.light, display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: `3px solid ${G.border}`, cursor: 'pointer', fontSize: 36,
              }}>🍱</div>
              <button style={{
                padding: '6px 14px', background: G.bg, border: `1px solid ${G.border}`,
                borderRadius: 8, fontSize: 12, fontWeight: 600, color: G.text, cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 6,
              }}>
                <Camera size={13} />Ganti Logo
              </button>
            </div>
            {/* Banner */}
            <div style={{
              height: 80, borderRadius: 10, background: `linear-gradient(135deg, ${G.primary}, #10b981)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              position: 'relative',
            }}>
              <span style={{ fontSize: 24 }}>🌿</span>
              <div style={{
                position: 'absolute', bottom: 6, right: 6, background: 'rgba(0,0,0,0.35)',
                borderRadius: 6, padding: '3px 8px', fontSize: 11, color: 'white', display: 'flex', alignItems: 'center', gap: 4,
              }}>
                <Camera size={11} />Ganti Banner
              </div>
            </div>
          </div>

          {/* Status buka/tutup */}
          <div style={{ background: 'white', borderRadius: 16, border: `1px solid ${G.border}`, padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: 13.5, fontWeight: 700, color: '#111827' }}>Status Toko</p>
                <p style={{ fontSize: 12, color: form.isOpen ? G.primary : '#9ca3af' }}>
                  {form.isOpen ? '● Sedang Buka' : '● Sedang Tutup'}
                </p>
              </div>
              <button onClick={() => setForm(p => ({ ...p, isOpen: !p.isOpen }))} style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
                {form.isOpen
                  ? <ToggleRight size={32} color={G.primary} />
                  : <ToggleLeft size={32} color="#d1d5db" />}
              </button>
            </div>
          </div>
        </div>

        {/* Form */}
        <div style={{ background: 'white', borderRadius: 16, border: `1px solid ${G.border}`, padding: 24 }}>
          <p style={{ fontSize: 14, fontWeight: 800, color: '#111827', marginBottom: 18 }}>Informasi Restoran</p>

          <Field label="Nama Restoran" value={form.name} onChange={up('name')} />
          <Field label="Deskripsi" type="textarea" value={form.description} onChange={up('description')}
            placeholder="Ceritakan tentang restoran Anda..." />

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div>
              <label style={{ fontSize: 12.5, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Phone size={12} />Nomor HP</span>
              </label>
              <input value={form.phone} onChange={up('phone')} type="tel"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: `1.5px solid ${G.border}`, fontSize: 13.5, outline: 'none', background: 'white', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ fontSize: 12.5, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Mail size={12} />Email</span>
              </label>
              <input value={form.email} onChange={up('email')} type="email"
                style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: `1.5px solid ${G.border}`, fontSize: 13.5, outline: 'none', background: 'white', boxSizing: 'border-box' }} />
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <label style={{ fontSize: 12.5, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><MapPin size={12} />Kota / Wilayah</span>
            </label>
            <input value={form.city} disabled
              style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: `1.5px solid ${G.border}`, fontSize: 13.5, background: '#f3f4f6', color: '#6b7280', boxSizing: 'border-box', cursor: 'not-allowed', fontWeight: 600 }} />
            <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 4 }}>Saat ini CariMakan hanya beroperasi di Bandar Lampung.</p>
          </div>

          <div style={{ marginTop: 18 }}>
            <label style={{ fontSize: 12.5, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><MapPin size={12} />Alamat Lengkap</span>
            </label>
            <input value={form.address} onChange={up('address')}
              style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: `1.5px solid ${G.border}`, fontSize: 13.5, outline: 'none', background: 'white', boxSizing: 'border-box' }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginTop: 18, alignItems: 'flex-end' }}>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>Latitude</label>
              <input type="number" step="any" value={form.latitude} onChange={up('latitude')}
                style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: `1.5px solid ${G.border}`, fontSize: 13, outline: 'none', background: 'white', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>Longitude</label>
              <input type="number" step="any" value={form.longitude} onChange={up('longitude')}
                style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: `1.5px solid ${G.border}`, fontSize: 13, outline: 'none', background: 'white', boxSizing: 'border-box' }} />
            </div>
            <button onClick={handleGetLocation} style={{
              padding: '9px 12px', background: G.light, color: G.primary,
              border: `1px solid ${G.border}`, borderRadius: 10, fontSize: 12, fontWeight: 700,
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              height: 38
            }}>
              <Crosshair size={14} /> Ambil Lokasi
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12, marginTop: 18 }}>
            {[
              { label: '⏰ Buka', field: 'openTime', type: 'time' },
              { label: '⏰ Tutup', field: 'closeTime', type: 'time' },
              { label: '🛒 Min. Order (Rp)', field: 'minOrder', type: 'number' },
              { label: '🚗 Est. Kirim (menit)', field: 'delivery', type: 'number' },
            ].map(({ label, field, type }) => (
              <div key={field}>
                <label style={{ fontSize: 11.5, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>{label}</label>
                <input type={type} value={form[field]} onChange={up(field)}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 10, border: `1.5px solid ${G.border}`, fontSize: 13, outline: 'none', background: 'white', boxSizing: 'border-box' }} />
              </div>
            ))}
          </div>

          {/* Save button */}
          <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            {saved && (
              <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                style={{ padding: '10px 16px', background: G.bg, color: G.primary, borderRadius: 10, fontSize: 13, fontWeight: 700 }}>
                ✅ Tersimpan!
              </motion.span>
            )}
            <button onClick={handleSave} style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '11px 22px',
              background: G.primary, color: 'white', border: 'none',
              borderRadius: 10, fontSize: 13.5, fontWeight: 700, cursor: 'pointer',
            }}>
              <Save size={16} />Simpan Perubahan
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
