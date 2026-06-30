import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { ClipboardList, ChevronRight, Clock, CheckCircle, Truck, Package, XCircle, ChefHat, ReceiptText } from 'lucide-react'
import api from '../../services/api'
import ReceiptModal from '../../components/ReceiptModal'

const STATUS = {
  pending:    { label: 'Menunggu Pembayaran', color: 'text-amber-600',  bg: 'bg-amber-50',  border: 'border-amber-200', Icon: Clock },
  confirmed:  { label: 'Dikonfirmasi',        color: 'text-blue-600',   bg: 'bg-blue-50',   border: 'border-blue-200',  Icon: CheckCircle },
  preparing:  { label: 'Sedang Dimasak',      color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200',Icon: ChefHat },
  ready:      { label: 'Siap Dikirim',        color: 'text-violet-600', bg: 'bg-violet-50', border: 'border-violet-200',Icon: Package },
  delivering: { label: 'Dalam Pengiriman',    color: 'text-blue-600',   bg: 'bg-blue-50',   border: 'border-blue-200',  Icon: Truck },
  completed:  { label: 'Selesai',             color: 'text-green-600',  bg: 'bg-green-50',  border: 'border-green-200', Icon: CheckCircle },
  cancelled:  { label: 'Dibatalkan',          color: 'text-red-500',    bg: 'bg-red-50',    border: 'border-red-200',   Icon: XCircle },
}

const formatRp = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n || 0)
const formatDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const OrdersPage = () => {
  const [activeTab, setActiveTab] = useState('active')
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState(null)
  const tabs = [
    { key: 'all', label: 'Semua' },
    { key: 'active', label: 'Aktif' },
    { key: 'completed', label: 'Selesai' },
    { key: 'cancelled', label: 'Dibatalkan' },
  ]

  const { data, isPending } = useQuery({
    queryKey: ['orders', activeTab],
    queryFn: async () => {
      const statusMap = {
        active: 'pending,confirmed,preparing,ready,delivering',
        completed: 'completed',
        cancelled: 'cancelled',
      }
      const qs = activeTab !== 'all' ? `?status=${statusMap[activeTab]}` : ''
      const res = await api.get(`/orders${qs}`)
      return res.data.data
    },
    enabled: !!localStorage.getItem('access_token'),
  })
  const orders = data?.data || []

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-violet-50 rounded-xl flex items-center justify-center">
          <ClipboardList className="w-5 h-5 text-violet-600" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight">Pesanan Saya</h1>
          <p className="text-sm text-gray-300">Riwayat dan status pesanan aktif</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white/5 rounded-xl p-1 mb-6 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === tab.key ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-400 hover:text-white'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {isPending && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 animate-pulse">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-gray-100 rounded-xl" />
                <div className="flex-1">
                  <div className="h-4 bg-gray-100 rounded w-1/3 mb-2" />
                  <div className="h-3 bg-gray-100 rounded w-1/4" />
                </div>
              </div>
              <div className="h-16 bg-gray-50 rounded-xl" />
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!isPending && !orders.length && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 text-center px-4"
        >
          {activeTab === 'completed' ? (
            <>
              <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-5">
                <CheckCircle className="w-10 h-10 text-green-400" />
              </div>
              <p className="font-bold text-white text-lg mb-2">Belum ada pesanan yang selesai</p>
              <p className="text-gray-300 text-sm mb-6 max-w-xs">Pesanan yang sudah berhasil dikirim dan diselesaikan akan muncul di tab ini.</p>
            </>
          ) : activeTab === 'cancelled' ? (
            <>
              <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-5">
                <XCircle className="w-10 h-10 text-red-400" />
              </div>
              <p className="font-bold text-white text-lg mb-2">Tidak ada pesanan batal</p>
              <p className="text-gray-300 text-sm mb-6 max-w-xs">Bagus! Belum ada riwayat pesanan yang dibatalkan sejauh ini.</p>
            </>
          ) : activeTab === 'active' ? (
            <>
              <div className="w-20 h-20 bg-orange-50 rounded-full flex items-center justify-center mb-5">
                <ChefHat className="w-10 h-10 text-orange-400" />
              </div>
              <p className="font-bold text-white text-lg mb-2">Tidak ada pesanan aktif</p>
              <p className="text-gray-300 text-sm mb-6 max-w-xs">Saat ini Anda tidak memiliki pesanan yang sedang diproses atau dikirim.</p>
              <Link to="/" className="bg-violet-600 text-white text-sm font-bold px-6 py-3 rounded-xl hover:bg-violet-700 transition-colors shadow-lg shadow-violet-500/30">
                Mulai Pesan Makan
              </Link>
            </>
          ) : (
            <>
              <div className="w-20 h-20 bg-violet-50 rounded-full flex items-center justify-center mb-5">
                <ClipboardList className="w-10 h-10 text-violet-400" />
              </div>
              <p className="font-bold text-white text-lg mb-2">Belum ada riwayat pesanan</p>
              <p className="text-gray-300 text-sm mb-6 max-w-xs">Yuk, jelajahi berbagai restoran dan temukan makanan favoritmu sekarang!</p>
              <Link to="/" className="bg-violet-600 text-white text-sm font-bold px-6 py-3 rounded-xl hover:bg-violet-700 transition-colors shadow-lg shadow-violet-500/30">
                Eksplor Makanan
              </Link>
            </>
          )}
        </motion.div>
      )}

      {/* Orders List */}
      <div className="space-y-3">
        {orders.map((order, i) => {
          const cfg = STATUS[order.order_status] || STATUS.pending
          const { Icon } = cfg
          const firstItem = order.items?.[0]
          const imgSrc = firstItem?.food_image
            ? (firstItem.food_image.startsWith('http') ? firstItem.food_image : `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/uploads/${firstItem.food_image}`)
            : null

          return (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link to={`/orders/${order.id}`}>
                <div className="bg-white rounded-2xl border border-gray-100 hover:border-violet-200 hover:shadow-md hover:shadow-violet-500/5 transition-all p-5 cursor-pointer group"
                  style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
                >
                  {/* Top row */}
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-bold text-gray-900">#{order.order_number}</span>
                        <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${cfg.color} ${cfg.bg} ${cfg.border}`}>
                          <Icon className="w-3 h-3" />
                          {cfg.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400">{formatDate(order.created_at)}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-violet-500 group-hover:translate-x-0.5 transition-all mt-1 flex-shrink-0" />
                  </div>

                  {/* Items preview */}
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-200 flex-shrink-0">
                      {imgSrc
                        ? <img src={imgSrc} alt={firstItem?.food_name} className="w-full h-full object-cover" />
                        : <div className="w-full h-full bg-violet-100 flex items-center justify-center"><Package className="w-5 h-5 text-violet-300" /></div>
                      }
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 line-clamp-1">{firstItem?.food_name}</p>
                      <p className="text-xs text-gray-400">{order.restaurant?.name}</p>
                      {order.items?.length > 1 && (
                        <p className="text-[11px] text-violet-600 font-semibold mt-0.5">+{order.items.length - 1} item lainnya</p>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-sm font-black text-gray-900">{formatRp(order.total_amount)}</p>
                      <p className="text-[11px] text-gray-400 uppercase font-semibold mt-0.5">{order.payment_method}</p>
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="mt-3 pt-3 border-t border-gray-100 flex gap-2">
                    {order.order_status === 'pending' && order.payment?.snap_token ? (
                      <button className="w-full bg-violet-600 text-white text-sm font-bold py-2.5 rounded-xl hover:bg-violet-700 transition-colors shadow-sm shadow-violet-500/20">
                        Selesaikan Pembayaran
                      </button>
                    ) : order.order_status !== 'cancelled' ? (
                      <button 
                        onClick={(e) => {
                          e.preventDefault()
                          e.stopPropagation()
                          setSelectedReceiptOrder(order)
                        }}
                        className="w-full bg-violet-50 border border-violet-100 text-violet-600 text-sm font-bold py-2.5 rounded-xl hover:bg-violet-100 transition-colors flex items-center justify-center gap-2"
                      >
                        <ReceiptText className="w-4 h-4" /> Lihat Struk
                      </button>
                    ) : (
                      <button className="w-full bg-white border border-gray-200 text-gray-500 text-sm font-bold py-2.5 rounded-xl hover:bg-gray-50 transition-colors flex items-center justify-center gap-2">
                        Lihat Detail Pesanan
                      </button>
                    )}
                  </div>
                </div>
              </Link>
            </motion.div>
          )
        })}
      </div>

      <ReceiptModal 
        isOpen={!!selectedReceiptOrder} 
        onClose={() => setSelectedReceiptOrder(null)} 
        order={selectedReceiptOrder} 
      />
    </div>
  )
}

export default OrdersPage
