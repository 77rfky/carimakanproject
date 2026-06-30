import { motion, AnimatePresence } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, Plus, Minus, Trash2, ArrowRight, Tag, AlertCircle, Package } from 'lucide-react'
import { useCart } from '../../hooks/useCart'
import Button from '../../components/common/Button'

const formatRp = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n || 0)

const CartPage = () => {
  const navigate = useNavigate()
  const { cart, subtotal, totalItems, isPending, updateItem, removeItem, clearCart } = useCart()
  const items = cart?.items || []

  const deliveryFee = subtotal > 50000 ? 0 : 12000
  const serviceFee = 2000
  const total = subtotal + deliveryFee + serviceFee

  if (isPending) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-8 h-8 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
    </div>
  )

  if (!items.length) return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-24 text-center"
    >
      <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mb-6">
        <ShoppingBag className="w-10 h-10 text-gray-300" />
      </div>
      <h2 className="text-xl font-bold text-white mb-2">Keranjang masih kosong</h2>
      <p className="text-gray-300 text-sm mb-8 max-w-xs">Tambahkan menu favoritmu dari berbagai restoran</p>
      <Button onClick={() => navigate('/search')} className="bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl px-6 py-3 border-0">
        Jelajahi Menu
      </Button>
    </motion.div>
  )

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Keranjang</h1>
          <p className="text-sm text-gray-300 mt-0.5">{totalItems} item dari {cart?.restaurant_name || 'restoran'}</p>
        </div>
        <button onClick={() => clearCart()} className="text-xs font-semibold text-red-500 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-all">
          Hapus Semua
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6">
        {/* Cart Items */}
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {items.map((item) => {
              const price = item.food?.promo_price || item.food?.price || 0
              const imgSrc = item.food?.image
                ? (item.food.image.startsWith('http') ? item.food.image : `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/uploads/${item.food.image}`)
                : null

              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16, height: 0 }}
                  className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-4"
                  style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
                >
                  {/* Image */}
                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                    {imgSrc ? (
                      <img src={imgSrc} alt={item.food?.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-violet-50 flex items-center justify-center">
                        <Package className="w-6 h-6 text-violet-300" />
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-sm line-clamp-1">{item.food?.name}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">{item.food?.restaurant?.name}</p>
                    {item.notes && (
                      <p className="text-[11px] text-violet-600 bg-violet-50 px-2 py-0.5 rounded-md mt-1.5 inline-block">
                        Catatan: {item.notes}
                      </p>
                    )}
                    <p className="text-sm font-bold text-gray-900 mt-1.5">{formatRp(price * item.quantity)}</p>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => item.quantity <= 1 ? removeItem(item.id) : updateItem({ itemId: item.id, quantity: item.quantity - 1 })}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${item.quantity <= 1 ? 'bg-red-50 text-red-400 hover:bg-red-100' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                    >
                      {item.quantity <= 1 ? <Trash2 className="w-3.5 h-3.5" /> : <Minus className="w-3.5 h-3.5" />}
                    </button>
                    <span className="w-6 text-center text-sm font-bold text-gray-900">{item.quantity}</span>
                    <button
                      onClick={() => updateItem({ itemId: item.id, quantity: item.quantity + 1 })}
                      className="w-7 h-7 rounded-lg bg-violet-600 text-white flex items-center justify-center hover:bg-violet-700 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>

          {/* Free delivery notice */}
          {subtotal < 50000 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex items-center gap-3">
              <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <p className="text-sm text-amber-700">
                Tambah <span className="font-bold">{formatRp(50000 - subtotal)}</span> lagi untuk gratis ongkir!
              </p>
            </div>
          )}
        </div>

        {/* Order Summary */}
        <div className="xl:sticky xl:top-24 self-start">
          <div className="bg-white rounded-2xl border border-gray-100 p-5" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <h2 className="font-bold text-gray-900 text-[15px] mb-4">Ringkasan Pesanan</h2>

            <div className="space-y-2.5 text-sm mb-4">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal ({totalItems} item)</span>
                <span className="font-semibold text-gray-900">{formatRp(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Ongkos kirim</span>
                {deliveryFee === 0
                  ? <span className="font-semibold text-green-600">Gratis</span>
                  : <span className="font-semibold text-gray-900">{formatRp(deliveryFee)}</span>}
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Biaya layanan</span>
                <span className="font-semibold text-gray-900">{formatRp(serviceFee)}</span>
              </div>
              <div className="h-px bg-gray-100" />
              <div className="flex justify-between text-base">
                <span className="font-bold text-gray-900">Total</span>
                <span className="font-black text-violet-700">{formatRp(total)}</span>
              </div>
            </div>

            {/* Promo input */}
            <div className="flex gap-2 mb-4">
              <div className="flex-1 relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <input type="text" className="w-full pl-8 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-violet-400 transition-all uppercase font-semibold" placeholder="Kode promo" />
              </div>
              <button className="px-3 py-2 bg-gray-900 text-white text-xs font-bold rounded-xl hover:bg-gray-700 transition-colors">Pakai</button>
            </div>

            <Button
              onClick={() => navigate('/checkout')}
              className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl py-3 border-0 flex items-center justify-center gap-2 shadow-lg shadow-violet-500/20"
            >
              Lanjut Checkout <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CartPage
