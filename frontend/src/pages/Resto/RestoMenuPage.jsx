import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Search, UtensilsCrossed, Tag, X } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useFoods, useCategories } from '../../hooks/useFood'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../../services/api'
import toast from 'react-hot-toast'

const G = { primary: '#059669', light: '#d1fae5', bg: '#f0fdf4', text: '#065f46', border: '#a7f3d0' }

const MenuRow = ({ item, onToggle, onEdit, onDelete, onPromo }) => (
  <motion.tr
    initial={{ opacity: 0 }} animate={{ opacity: 1 }}
    style={{ borderBottom: '1px solid #f3f4f6' }}
  >
    <td style={{ padding: '14px 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <img 
          src={item.image || 'https://placehold.co/100x100?text=Menu'} 
          alt={item.name}
          style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
        />
        <div>
          <p style={{ fontSize: 13.5, fontWeight: 700, color: '#111827' }}>
            {item.name}
            {item.promo_price && (
              <span style={{ marginLeft: 6, fontSize: 10, background: '#fce7f3', color: '#be185d', padding: '2px 6px', borderRadius: 4, fontWeight: 'bold' }}>
                PROMO
              </span>
            )}
          </p>
          <p style={{ fontSize: 11, color: '#9ca3af' }}>Terjual {item.total_sold || 0}×</p>
        </div>
      </div>
    </td>
    <td style={{ padding: '14px 12px', fontSize: 13, color: '#6b7280' }}>{item.category?.name}</td>
    <td style={{ padding: '14px 12px', fontSize: 13.5, fontWeight: 700, color: '#111827' }}>
      {item.promo_price ? (
        <>
          <span style={{ textDecoration: 'line-through', color: '#9ca3af', fontSize: 11, display: 'block' }}>Rp {item.price.toLocaleString()}</span>
          <span style={{ color: '#be185d' }}>Rp {item.promo_price.toLocaleString()}</span>
        </>
      ) : (
        `Rp ${item.price.toLocaleString()}`
      )}
    </td>
    <td style={{ padding: '14px 12px', fontSize: 13, color: item.stock === 0 ? '#ef4444' : '#6b7280' }}>
      {item.stock === 0 ? 'Habis' : `${item.stock} pcs`}
    </td>
    <td style={{ padding: '14px 12px' }}>
      <span style={{
        fontSize: 11, fontWeight: 700,
        color: item.rating_average >= 4.5 ? G.primary : '#f59e0b',
        background: item.rating_average >= 4.5 ? G.light : '#fef3c7',
        padding: '2px 8px', borderRadius: 20,
      }}>⭐ {item.rating_average || 0}</span>
    </td>
    <td style={{ padding: '14px 12px' }}>
      <button onClick={() => onToggle(item.id)} style={{
        border: 'none', background: 'none', cursor: 'pointer', padding: 4,
      }}>
        {item.is_available
          ? <ToggleRight size={24} color={G.primary} />
          : <ToggleLeft size={24} color="#d1d5db" />}
      </button>
    </td>
    <td style={{ padding: '14px 12px' }}>
      <div style={{ display: 'flex', gap: 6 }}>
        <button onClick={() => onPromo(item)} title="Buat Promo" style={{
          width: 32, height: 32, borderRadius: 8, background: '#fce7f3', border: 'none',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Tag size={14} color="#be185d" />
        </button>
        <button onClick={() => onEdit(item)} title="Edit" style={{
          width: 32, height: 32, borderRadius: 8, background: '#eff6ff', border: 'none',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Pencil size={14} color="#3b82f6" />
        </button>
        <button onClick={() => onDelete(item.id)} title="Hapus" style={{
          width: 32, height: 32, borderRadius: 8, background: '#fef2f2', border: 'none',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Trash2 size={14} color="#ef4444" />
        </button>
      </div>
    </td>
  </motion.tr>
)

export default function RestoMenuPage() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  
  const [q, setQ] = useState('')
  const [filterCat, setFilterCat] = useState('Semua')
  
  const { data: foodData, isPending } = useFoods({ restaurant_id: user?.restaurant_id, limit: 100 })
  const { data: categories } = useCategories()
  
  const foods = foodData?.data || []
  const catNames = ['Semua', ...(categories?.map(c => c.name) || [])]
  
  const filtered = foods.filter(m =>
    m.name.toLowerCase().includes(q.toLowerCase()) &&
    (filterCat === 'Semua' || m.category?.name === filterCat)
  )

  // Promo Modal State
  const [promoItem, setPromoItem] = useState(null)
  const [promoForm, setPromoForm] = useState({ price: '', startDate: '', endDate: '' })

  const createPromoMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post(`/restaurants/${user.restaurant_id}/promos`, payload)
      return res.data
    },
    onSuccess: () => {
      toast.success('Promo berhasil dibuat!')
      setPromoItem(null)
      queryClient.invalidateQueries(['foods'])
      queryClient.invalidateQueries(['flash-sales'])
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Gagal membuat promo')
  })

  const handlePromoSubmit = (e) => {
    e.preventDefault()
    if (!promoForm.price || !promoForm.startDate || !promoForm.endDate) {
      return toast.error('Semua kolom harus diisi')
    }
    createPromoMutation.mutate({
      food_id: promoItem.id,
      promo_price: parseInt(promoForm.price),
      start_date: promoForm.startDate,
      end_date: promoForm.endDate,
    })
  }

  // Placeholder actions (You can wire them up later)
  const handleToggle = (id) => toast.error('Fitur toggle belum diintegrasikan ke API')
  const handleDelete = (id) => toast.error('Fitur hapus belum diintegrasikan ke API')
  const handleEdit = (item) => toast.error('Fitur edit belum diintegrasikan')

  return (
    <div>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827' }}>Kelola Menu</h1>
            <p style={{ fontSize: 13, color: '#9ca3af', marginTop: 3 }}>
              {foods.filter(m => m.is_available).length} menu aktif · {foods.filter(m => !m.is_available).length} tidak aktif
            </p>
          </div>
          <button style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px',
            background: G.primary, color: 'white', border: 'none', borderRadius: 10,
            fontSize: 13.5, fontWeight: 700, cursor: 'pointer',
          }}>
            <Plus size={16} />Tambah Menu
          </button>
        </div>
      </motion.div>

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 18, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 200px' }}>
          <Search size={15} color="#9ca3af" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            value={q} onChange={e => setQ(e.target.value)}
            placeholder="Cari nama menu..."
            style={{
              width: '100%', paddingLeft: 36, paddingRight: 12, paddingTop: 9, paddingBottom: 9,
              borderRadius: 10, border: `1.5px solid ${G.border}`, outline: 'none',
              fontSize: 13, background: 'white', boxSizing: 'border-box',
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
          {catNames.map(cat => (
            <button key={cat} onClick={() => setFilterCat(cat)} style={{
              padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
              fontSize: 12.5, fontWeight: 600, flexShrink: 0,
              background: filterCat === cat ? G.primary : G.bg,
              color: filterCat === cat ? 'white' : G.text,
            }}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={{ background: 'white', borderRadius: 16, border: `1px solid ${G.border}`, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
          <thead>
            <tr style={{ background: G.bg }}>
              {['Nama Menu', 'Kategori', 'Harga', 'Stok', 'Rating', 'Aktif', 'Aksi'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11.5, fontWeight: 700, color: G.text, letterSpacing: '0.04em' }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isPending ? (
              <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>Memuat menu...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#9ca3af', fontSize: 13 }}>Tidak ada menu ditemukan</td></tr>
            ) : (
              filtered.map(item => (
                <MenuRow key={item.id} item={item} onToggle={handleToggle} onEdit={handleEdit} onDelete={handleDelete} onPromo={() => setPromoItem(item)} />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Promo Modal */}
      <AnimatePresence>
        {promoItem && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPromoItem(null)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }} />
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} style={{ background: 'white', borderRadius: 24, width: '100%', maxWidth: 400, padding: 24, position: 'relative', zIndex: 51, boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
              
              <button onClick={() => setPromoItem(null)} style={{ position: 'absolute', top: 16, right: 16, background: '#f3f4f6', border: 'none', width: 32, height: 32, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                <X size={16} color="#4b5563" />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: '#fce7f3', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Tag size={24} color="#be185d" />
                </div>
                <div>
                  <h2 style={{ fontSize: 18, fontWeight: 800, color: '#111827', margin: 0 }}>Atur Promo</h2>
                  <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>{promoItem.name}</p>
                </div>
              </div>

              <form onSubmit={handlePromoSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 6 }}>Harga Normal: Rp {promoItem.price.toLocaleString()}</label>
                  <input type="number" required placeholder="Masukkan harga promo" value={promoForm.price} onChange={e => setPromoForm(p => ({ ...p, price: e.target.value }))} style={{ width: '100%', padding: '12px 16px', borderRadius: 12, border: '2px solid #e5e7eb', outline: 'none', fontSize: 14, boxSizing: 'border-box' }} />
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 6 }}>Waktu Mulai</label>
                    <input type="datetime-local" required value={promoForm.startDate} onChange={e => setPromoForm(p => ({ ...p, startDate: e.target.value }))} style={{ width: '100%', padding: '10px 12px', borderRadius: 12, border: '2px solid #e5e7eb', outline: 'none', fontSize: 13, boxSizing: 'border-box' }} />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 6 }}>Waktu Selesai</label>
                    <input type="datetime-local" required value={promoForm.endDate} onChange={e => setPromoForm(p => ({ ...p, endDate: e.target.value }))} style={{ width: '100%', padding: '10px 12px', borderRadius: 12, border: '2px solid #e5e7eb', outline: 'none', fontSize: 13, boxSizing: 'border-box' }} />
                  </div>
                </div>

                <button type="submit" disabled={createPromoMutation.isPending} style={{ width: '100%', padding: 14, borderRadius: 12, border: 'none', background: '#be185d', color: 'white', fontWeight: 800, fontSize: 14, marginTop: 8, cursor: 'pointer', transition: 'all 0.2s', opacity: createPromoMutation.isPending ? 0.7 : 1 }}>
                  {createPromoMutation.isPending ? 'Menyimpan...' : 'Simpan Promo'}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
