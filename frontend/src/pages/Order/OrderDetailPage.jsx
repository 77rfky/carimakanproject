import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft, Clock, CheckCircle, Package, Truck,
  XCircle, MapPin, Phone, ShoppingBag, ChefHat,
  CreditCard, ReceiptText, Store, ExternalLink, Printer, Star
} from 'lucide-react'
import api from '../../services/api'
import MockPaymentGateway from '../../components/common/MockPaymentGateway'
import ReceiptModal from '../../components/ReceiptModal'
import ReviewModal from '../../components/ReviewModal'

const STATUS_CONFIG = {
  pending:    { label: 'Menunggu Pembayaran', color: 'text-amber-600',  bg: 'bg-amber-50',  border: 'border-amber-200',  Icon: Clock },
  confirmed:  { label: 'Pesanan Dikonfirmasi', color: 'text-blue-600',  bg: 'bg-blue-50',   border: 'border-blue-200',   Icon: CheckCircle },
  preparing:  { label: 'Sedang Dimasak',      color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200', Icon: ChefHat },
  ready:      { label: 'Siap Dikirim',         color: 'text-violet-600', bg: 'bg-violet-50', border: 'border-violet-200', Icon: Package },
  delivering: { label: 'Dalam Pengiriman',     color: 'text-blue-600',  bg: 'bg-blue-50',   border: 'border-blue-200',   Icon: Truck },
  completed:  { label: 'Pesanan Selesai',      color: 'text-green-600', bg: 'bg-green-50',  border: 'border-green-200',  Icon: CheckCircle },
  cancelled:  { label: 'Pesanan Dibatalkan',   color: 'text-red-500',   bg: 'bg-red-50',    border: 'border-red-200',    Icon: XCircle },
}

const STEPS = ['pending', 'confirmed', 'preparing', 'ready', 'delivering', 'completed']

const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n || 0)
const fmtDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const OrderDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [showMockPayment, setShowMockPayment] = useState(false)
  const [showReceipt, setShowReceipt] = useState(false)
  const [reviewItem, setReviewItem] = useState(null)
  const [reviewedItems, setReviewedItems] = useState({})
  const queryClient = useQueryClient()

  const { data, isPending } = useQuery({
    queryKey: ['order', id],
    queryFn: async () => {
      const res = await api.get(`/orders/${id}`)
      return res.data.data
    },
    refetchInterval: (d) => {
      const active = ['pending', 'confirmed', 'preparing', 'ready', 'delivering']
      return d?.order_status && active.includes(d.order_status) ? 10000 : false
    },
  })

  if (isPending) return (
    <div className="flex items-center justify-center py-24">
      <div className="w-8 h-8 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
    </div>
  )

  if (!data) return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-14 h-14 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
        <Package className="w-7 h-7 text-gray-300" />
      </div>
      <p className="font-bold text-gray-700 text-lg mb-4">Pesanan tidak ditemukan</p>
      <Link to="/orders" className="bg-violet-600 text-white text-sm font-bold px-4 py-2.5 rounded-xl hover:bg-violet-700 transition-colors">
        Lihat Semua Pesanan
      </Link>
    </div>
  )

  const cfg = STATUS_CONFIG[data.order_status] || STATUS_CONFIG.pending
  const { Icon: StatusIcon } = cfg
  const isCancelled = data.order_status === 'cancelled'
  const currentStep = isCancelled ? -1 : STEPS.indexOf(data.order_status)

  return (
    <div className="max-w-3xl">
      {/* Back & Receipt Button */}
      <div className="flex items-center justify-between gap-3 mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(-1)}
            className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-all flex-shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="text-xl font-black text-gray-900 tracking-tight">Detail Pesanan</h1>
            <p className="text-xs text-gray-400 mt-0.5">#{data.order_number}</p>
          </div>
        </div>
        
        {data.order_status !== 'pending' && data.order_status !== 'cancelled' && (
          <button 
            onClick={() => setShowReceipt(true)}
            className="flex items-center gap-2 bg-white border border-gray-200 text-gray-700 text-xs font-bold px-3 py-2 rounded-xl hover:bg-gray-50 transition-all shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" /> 
            <span className="hidden sm:inline">Cetak Struk</span>
          </button>
        )}
      </div>

      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">

        {/* Status Card */}
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div className={`h-1 w-full ${isCancelled ? 'bg-red-400' : 'bg-violet-600'}`} />
          <div className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl ${cfg.bg} ${cfg.border} border flex items-center justify-center flex-shrink-0`}>
                  <StatusIcon className={`w-5 h-5 ${cfg.color}`} />
                </div>
                <div>
                  <p className={`font-bold text-base ${cfg.color}`}>{cfg.label}</p>
                  <p className="text-xs text-gray-400">{fmtDate(data.created_at)}</p>
                </div>
              </div>
              {data.order_status === 'pending' && data.payment?.snap_token && (
                <button
                  onClick={() => {
                    if (data.payment.snap_token.startsWith('dummy-snap')) {
                      setShowMockPayment(true)
                    } else if (window.snap) {
                      window.snap.pay(data.payment.snap_token)
                    } else if (data.payment.snap_redirect_url) {
                      window.location.href = data.payment.snap_redirect_url
                    }
                  }}
                  className="flex items-center gap-1.5 bg-violet-600 text-white text-xs font-bold px-3 py-2 rounded-xl hover:bg-violet-700 transition-colors flex-shrink-0"
                >
                  Bayar Sekarang <ExternalLink className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Progress Steps */}
            {!isCancelled && (
              <div className="mt-5 pt-4 border-t border-gray-50">
                <div className="flex items-center justify-between relative">
                  <div className="absolute top-3.5 left-0 right-0 h-0.5 bg-gray-100 -z-0" />
                  <div
                    className="absolute top-3.5 left-0 h-0.5 bg-violet-500 -z-0 transition-all duration-500"
                    style={{ width: `${Math.max(0, currentStep / (STEPS.length - 1)) * 100}%` }}
                  />
                  {STEPS.map((step, idx) => {
                    const done = idx <= currentStep
                    const labels = { pending: 'Bayar', confirmed: 'Dikonfirmasi', preparing: 'Dimasak', ready: 'Siap', delivering: 'Dikirim', completed: 'Selesai' }
                    return (
                      <div key={step} className="flex flex-col items-center gap-1.5 z-10">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${done ? 'bg-violet-600 border-violet-600' : 'bg-white border-gray-200'}`}>
                          <div className={`w-2 h-2 rounded-full ${done ? 'bg-white' : 'bg-gray-300'}`} />
                        </div>
                        <p className={`text-[10px] font-semibold leading-none ${done ? 'text-violet-600' : 'text-gray-300'}`}>{labels[step]}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Restaurant & Delivery */}
        <div className="bg-white rounded-2xl border border-gray-100 divide-y divide-gray-50" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div className="p-5">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Dari Restoran</p>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-violet-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <Store className="w-4.5 h-4.5 text-violet-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">{data.restaurant?.name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{data.restaurant?.address || data.restaurant?.full_address || '–'}</p>
              </div>
            </div>
          </div>
          <div className="p-5">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Dikirim Ke</p>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <MapPin className="w-4.5 h-4.5 text-green-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">{data.recipient_name}</p>
                <p className="text-xs text-gray-400 mt-0.5">{data.delivery_address}</p>
                <div className="flex items-center gap-1 mt-1.5 text-xs text-gray-400">
                  <Phone className="w-3 h-3" /> {data.recipient_phone}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Items */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div className="flex items-center gap-2 mb-4">
            <ShoppingBag className="w-4 h-4 text-violet-600" />
            <p className="text-sm font-bold text-gray-900">Rincian Item</p>
          </div>
          <div className="space-y-3">
            {data.items?.map((item) => {
              const imgSrc = item.food_image
                ? (item.food_image.startsWith('http') ? item.food_image : `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/uploads/${item.food_image}`)
                : null
              return (
                <div key={item.id} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl overflow-hidden bg-gray-100 flex-shrink-0">
                    {imgSrc
                      ? <img src={imgSrc} alt={item.food_name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full bg-violet-50 flex items-center justify-center"><Package className="w-4 h-4 text-violet-200" /></div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 leading-tight">{item.quantity}× {item.food_name}</p>
                    {item.notes && <p className="text-[11px] text-violet-500 mt-0.5 italic">"{item.notes}"</p>}
                    
                    {data.order_status === 'completed' && (
                      <div className="mt-2">
                        {reviewedItems[item.id] ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-green-600 bg-green-50 px-2 py-1 rounded-lg">
                            <Star className="w-3 h-3 fill-green-600 text-green-600" /> Sudah Diulas
                          </span>
                        ) : (
                          <button
                            onClick={() => setReviewItem(item)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-violet-600 bg-violet-50 hover:bg-violet-100 px-2.5 py-1 rounded-lg transition-colors border border-violet-100"
                          >
                            <Star className="w-3 h-3" /> Beri Ulasan
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <p className="text-sm font-bold text-gray-900 flex-shrink-0 self-start">{fmt(item.subtotal)}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Payment Summary */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div className="flex items-center gap-2 mb-4">
            <ReceiptText className="w-4 h-4 text-violet-600" />
            <p className="text-sm font-bold text-gray-900">Rincian Pembayaran</p>
          </div>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Metode pembayaran</span>
              <span className="font-semibold text-gray-700 uppercase flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-gray-400" /> {data.payment_method}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-semibold">{fmt(data.subtotal)}</span>
            </div>
            {data.discount_amount > 0 && (
              <div className="flex justify-between">
                <span className="text-green-600">Diskon promo</span>
                <span className="font-semibold text-green-600">-{fmt(data.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">Ongkos kirim</span>
              <span className="font-semibold">{data.delivery_fee === 0 ? <span className="text-green-600">Gratis</span> : fmt(data.delivery_fee)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Biaya layanan</span>
              <span className="font-semibold">{fmt(data.service_fee)}</span>
            </div>
            <div className="h-px bg-gray-100 my-1" />
            <div className="flex justify-between text-[15px]">
              <span className="font-bold text-gray-900">Total Pembayaran</span>
              <span className="font-black text-violet-700">{fmt(data.total_amount)}</span>
            </div>
          </div>
        </div>

      </motion.div>
      
      <MockPaymentGateway 
        isOpen={showMockPayment}
        onClose={() => setShowMockPayment(false)}
        order={data}
        selectedMethod={data?.payment_method || 'qris'}
        onSuccess={() => {
          setShowMockPayment(false)
          queryClient.invalidateQueries({ queryKey: ['order', id] })
          queryClient.invalidateQueries({ queryKey: ['orders'] })
        }}
      />

      <ReceiptModal 
        isOpen={showReceipt}
        onClose={() => setShowReceipt(false)}
        order={data}
      />

      <ReviewModal
        isOpen={!!reviewItem}
        onClose={() => setReviewItem(null)}
        item={reviewItem}
        orderId={data?.id}
        onSuccess={(itemId) => setReviewedItems(prev => ({ ...prev, [itemId]: true }))}
      />
    </div>
  )
}

export default OrderDetailPage
