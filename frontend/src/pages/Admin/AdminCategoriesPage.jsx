import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, GripVertical, Save, X } from 'lucide-react'

const R = { primary: '#dc2626', light: '#fee2e2', bg: '#fff5f5', text: '#7f1d1d', border: '#fecaca' }

const initCategories = [
  { id: 1,  name: 'Nasi',       slug: 'nasi',       icon: '🍚', active: true,  foods: 48, sort: 1  },
  { id: 2,  name: 'Mie',        slug: 'mie',        icon: '🍜', active: true,  foods: 32, sort: 2  },
  { id: 3,  name: 'Ayam',       slug: 'ayam',       icon: '🍗', active: true,  foods: 27, sort: 3  },
  { id: 4,  name: 'Seafood',    slug: 'seafood',    icon: '🦐', active: true,  foods: 19, sort: 4  },
  { id: 5,  name: 'Soto',       slug: 'soto',       icon: '🍲', active: true,  foods: 15, sort: 5  },
  { id: 6,  name: 'Bakso',      slug: 'bakso',      icon: '🥣', active: true,  foods: 22, sort: 6  },
  { id: 7,  name: 'Burger',     slug: 'burger',     icon: '🍔', active: true,  foods: 11, sort: 7  },
  { id: 8,  name: 'Pizza',      slug: 'pizza',      icon: '🍕', active: true,  foods: 8,  sort: 8  },
  { id: 9,  name: 'Snack',      slug: 'snack',      icon: '🍟', active: true,  foods: 36, sort: 9  },
  { id: 10, name: 'Minuman',    slug: 'minuman',    icon: '🧃', active: true,  foods: 54, sort: 10 },
  { id: 11, name: 'Dessert',    slug: 'dessert',    icon: '🍰', active: true,  foods: 17, sort: 11 },
  { id: 12, name: 'Vegetarian', slug: 'vegetarian', icon: '🥗', active: false, foods: 7,  sort: 12 },
]

const EMOJIS = ['🍚','🍜','🍗','🦐','🍲','🥣','🍔','🍕','🍟','🧃','🍰','🥗','🌮','🍱','🥘','🍛','🧆','🌯','🥪','🍣','🥤','☕']

export default function AdminCategoriesPage() {
  const [cats, setCats] = useState(initCategories)
  const [modal, setModal] = useState(null) // null | 'add' | {edit: cat}
  const [form, setForm] = useState({ name: '', slug: '', icon: '🍽️', active: true })

  const openAdd = () => { setForm({ name: '', slug: '', icon: '🍽️', active: true }); setModal('add') }
  const openEdit = (cat) => { setForm({ name: cat.name, slug: cat.slug, icon: cat.icon, active: cat.active }); setModal({ edit: cat }) }
  const closeModal = () => setModal(null)

  const handleSave = () => {
    if (!form.name.trim()) return
    if (modal === 'add') {
      const newCat = { id: Date.now(), ...form, foods: 0, sort: cats.length + 1 }
      setCats(p => [...p, newCat])
    } else {
      setCats(p => p.map(c => c.id === modal.edit.id ? { ...c, ...form } : c))
    }
    closeModal()
  }

  const toggleActive = (id) => setCats(p => p.map(c => c.id === id ? { ...c, active: !c.active } : c))
  const deletecat = (id) => setCats(p => p.filter(c => c.id !== id))

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>Kelola Kategori</h1>
            <p style={{ fontSize: 13, color: '#9ca3af', marginTop: 3 }}>
              {cats.filter(c => c.active).length} aktif · {cats.filter(c => !c.active).length} nonaktif
            </p>
          </div>
          <button onClick={openAdd} style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px',
            background: '#111827', color: 'white', border: 'none', borderRadius: 10,
            fontSize: 13.5, fontWeight: 700, cursor: 'pointer',
          }}>
            <Plus size={16} />Tambah Kategori
          </button>
        </div>
      </motion.div>

      {/* Grid kategori */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
        {cats.map((cat, i) => (
          <motion.div key={cat.id}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            style={{
              background: 'white', borderRadius: 14, border: cat.active ? '1px solid #f3f4f6' : `1px solid #fecaca`,
              padding: '16px', display: 'flex', alignItems: 'center', gap: 14, opacity: cat.active ? 1 : 0.65,
            }}
          >
            <div style={{
              width: 48, height: 48, borderRadius: 12, background: cat.active ? '#f3f4f6' : R.light,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0,
            }}>
              {cat.icon}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <p style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>{cat.name}</p>
                {!cat.active && (
                  <span style={{ fontSize: 10, color: R.primary, background: R.light, fontWeight: 700, padding: '1px 6px', borderRadius: 10 }}>Nonaktif</span>
                )}
              </div>
              <p style={{ fontSize: 11.5, color: '#9ca3af' }}>{cat.foods} menu · /{cat.slug}</p>
            </div>
            <div style={{ display: 'flex', gap: 5, flexShrink: 0 }}>
              <button onClick={() => openEdit(cat)} style={{ width: 30, height: 30, borderRadius: 7, background: '#eff6ff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Pencil size={13} color="#3b82f6" />
              </button>
              <button onClick={() => toggleActive(cat.id)} style={{ width: 30, height: 30, borderRadius: 7, background: cat.active ? R.light : '#d1fae5', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {cat.active ? <X size={13} color={R.primary} /> : <Plus size={13} color="#059669" />}
              </button>
              <button onClick={() => deletecat(cat.id)} style={{ width: 30, height: 30, borderRadius: 7, background: '#f9fafb', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Trash2 size={13} color="#9ca3af" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Modal Add/Edit */}
      <AnimatePresence>
        {modal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={closeModal}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 50 }} />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
              style={{
                position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                background: 'white', borderRadius: 20, padding: 28, width: 380, zIndex: 51,
                boxShadow: '0 24px 64px rgba(0,0,0,0.2)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <p style={{ fontSize: 16, fontWeight: 800, color: '#111827' }}>
                  {modal === 'add' ? 'Tambah Kategori' : 'Edit Kategori'}
                </p>
                <button onClick={closeModal} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#9ca3af' }}><X size={20} /></button>
              </div>
              {/* Pilih ikon */}
              <p style={{ fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 8 }}>Pilih Ikon</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
                {EMOJIS.map(e => (
                  <button key={e} onClick={() => setForm(p => ({ ...p, icon: e }))} style={{
                    width: 36, height: 36, borderRadius: 8, border: form.icon === e ? '2px solid #111827' : '2px solid #f3f4f6',
                    background: form.icon === e ? '#f9fafb' : 'white', fontSize: 18, cursor: 'pointer',
                  }}>{e}</button>
                ))}
              </div>
              {/* Nama */}
              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 5 }}>Nama Kategori</label>
                <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }))}
                  placeholder="Contoh: Nasi Goreng"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e5e7eb', outline: 'none', fontSize: 13.5, boxSizing: 'border-box' }} />
              </div>
              {/* Slug */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 5 }}>Slug URL</label>
                <input value={form.slug} onChange={e => setForm(p => ({ ...p, slug: e.target.value }))}
                  placeholder="nasi-goreng"
                  style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e5e7eb', outline: 'none', fontSize: 13.5, boxSizing: 'border-box', fontFamily: 'monospace' }} />
              </div>
              <button onClick={handleSave} style={{
                width: '100%', padding: 12, background: '#111827', color: 'white',
                border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}>
                <Save size={15} />Simpan
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
