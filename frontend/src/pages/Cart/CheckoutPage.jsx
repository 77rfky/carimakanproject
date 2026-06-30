import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { MapPin, Tag, ChevronDown, ShoppingBag, CheckCircle, ArrowLeft, Bike } from 'lucide-react'
import { useCart } from '../../hooks/useCart'
import { useCheckout, useVoucherValidate } from '../../hooks/useOrder'
import Button from '../../components/common/Button'
import api from '../../services/api'

import MockPaymentGateway from '../../components/common/MockPaymentGateway'

const checkoutSchema = z.object({
  recipient_name: z.string().min(2, 'Nama penerima minimal 2 karakter'),
  phone: z.string().min(10, 'Nomor telepon tidak valid'),
  full_address: z.string().min(10, 'Alamat terlalu singkat'),
  notes: z.string().optional(),
})

const formatRp = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n || 0)

// Payment method selector removed as we inline it now

const CheckoutPage = () => {
  const navigate = useNavigate()
  const { cart, subtotal, totalItems } = useCart()
  const { mutateAsync: checkout, isPending: isCheckingOut } = useCheckout()
  const { mutate: validateVoucher, isPending: isValidating } = useVoucherValidate()
  const [voucherCode, setVoucherCode] = useState('')
  const [appliedVoucher, setAppliedVoucher] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('qris')
  const [orderSuccess, setOrderSuccess] = useState(null)
  const [showMockPayment, setShowMockPayment] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(checkoutSchema),
  })

  const discount = appliedVoucher?.discount_amount || 0
  const deliveryFee = subtotal > 50000 ? 0 : 12000
  const serviceFee = 2000
  const total = subtotal - discount + deliveryFee + serviceFee

  const handleApplyVoucher = () => {
    validateVoucher({ code: voucherCode, subtotal }, {
      onSuccess: (data) => setAppliedVoucher(data),
    })
  }

  const onSubmit = async (formData) => {
    try {
      const addressPayload = {
        label: 'Alamat Pengiriman (Otomatis)',
        recipient_name: formData.recipient_name,
        recipient_phone: formData.phone,
        full_address: formData.full_address,
        city: 'Jakarta Selatan', 
        province: 'DKI Jakarta',
        latitude: -6.2200, 
        longitude: 106.8200, 
        is_primary: true
      }
      
      const { data: addressData } = await api.post('/users/addresses', addressPayload)
      const addressId = addressData.data.id

      // 2. Checkout
      const payload = {
        address_id: addressId,
        payment_method: paymentMethod,
        voucher_code: appliedVoucher?.voucher?.code || undefined,
        notes: formData.notes || '',
      }
      const result = await checkout(payload)
      setOrderSuccess(result)

      // Always show mock gateway for dummy tokens
      if (result?.snap_token) {
        if (result.snap_token.startsWith('dummy-snap')) {
          setShowMockPayment(true)
          return // stop here, don't navigate yet
        } else if (window.snap) {
          window.snap.pay(result.snap_token, {
            onSuccess: () => navigate(`/orders/${result.order_id}`),
            onPending: () => navigate(`/orders/${result.order_id}`),
            onError: () => navigate(`/orders/${result.order_id}`),
            onClose: () => {}
          })
          return
        } else if (result?.snap_redirect_url) {
          window.location.href = result.snap_redirect_url
          return
        }
      }
    } catch (err) {
      // Handled by mutation
    }
  }

  // Order success state
  if (orderSuccess) {
    return (
      <div className="container mx-auto px-4 max-w-lg">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-16"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle className="w-12 h-12 text-success" />
          </motion.div>
          <h1 className="text-2xl font-display font-bold text-text-primary mb-2">Pesanan Diterima! 🎉</h1>
          <p className="text-text-secondary mb-2">
            Nomor pesanan: <span className="font-bold text-purple-600">#{orderSuccess.order_number}</span>
          </p>
          <p className="text-sm text-text-secondary mb-8 max-w-xs mx-auto">
            {paymentMethod === 'midtrans' ? 'Selesaikan pembayaran untuk memproses pesananmu' : 'Pesananmu sedang diproses oleh restoran'}
          </p>
          <div className="flex flex-col gap-3">
            {orderSuccess?.snap_token && (
              <Button variant="primary" fullWidth className="rounded-2xl" onClick={() => {
                if (orderSuccess.snap_token.startsWith('dummy-snap')) {
                  setShowMockPayment(true)
                } else if (window.snap) {
                  window.snap.pay(orderSuccess.snap_token)
                } else {
                  window.location.href = orderSuccess.snap_redirect_url
                }
              }}>
                Selesaikan Pembayaran
              </Button>
            )}
            <Button variant="secondary" fullWidth className="rounded-2xl" onClick={() => navigate(`/orders/${orderSuccess.order_id}`)}>
              Lihat Detail Pesanan
            </Button>
          </div>
        </motion.div>

        <MockPaymentGateway 
          isOpen={showMockPayment}
          onClose={() => setShowMockPayment(false)}
          order={orderSuccess}
          selectedMethod={paymentMethod}
          onSuccess={() => {
            setShowMockPayment(false)
            navigate(`/orders/${orderSuccess.order_id}`)
          }}
        />
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 max-w-2xl pb-32">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-600 hover:bg-purple-100 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-display font-bold text-text-primary">Checkout</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Delivery Address */}
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 bg-purple-50 rounded-xl"><MapPin className="w-4 h-4 text-purple-600" /></div>
            <h2 className="font-bold text-text-primary">Alamat Pengiriman</h2>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Nama Penerima</label>
              <input {...register('recipient_name')} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-purple-400 focus:bg-white/10 transition-all placeholder:text-gray-500" placeholder="Nama lengkap penerima" />
              {errors.recipient_name && <p className="text-xs text-error mt-1">{errors.recipient_name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Nomor Telepon</label>
              <input {...register('phone')} type="tel" className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-purple-400 focus:bg-white/10 transition-all placeholder:text-gray-500" placeholder="08xxxxxxxxxx" />
              {errors.phone && <p className="text-xs text-error mt-1">{errors.phone.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Alamat Lengkap</label>
              <textarea {...register('full_address')} rows={2} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white resize-none focus:outline-none focus:border-purple-400 focus:bg-white/10 transition-all placeholder:text-gray-500" placeholder="Jl. nama jalan, nomor, RT/RW, kelurahan..." />
              {errors.full_address && <p className="text-xs text-error mt-1">{errors.full_address.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Catatan untuk Kurir (opsional)</label>
              <input {...register('notes')} className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-purple-400 focus:bg-white/10 transition-all placeholder:text-gray-500" placeholder="Contoh: Parkir di sebelah minimarket" />
            </div>
          </div>
        </div>

        {/* Order Items Summary */}
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-1.5 bg-purple-50 rounded-xl"><ShoppingBag className="w-4 h-4 text-purple-600" /></div>
            <h2 className="font-bold text-text-primary">Ringkasan Pesanan ({totalItems} item)</h2>
          </div>
          <div className="space-y-2.5">
            {cart?.items?.map((item) => (
              <div key={item.id} className="flex items-center justify-between text-sm">
                <span className="text-text-secondary">{item.quantity}x {item.food?.name}</span>
                <span className="font-medium text-text-primary">
                  {formatRp((item.food?.promo_price || item.food?.price) * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Voucher */}
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 bg-purple-50 rounded-xl"><Tag className="w-4 h-4 text-purple-600" /></div>
            <h2 className="font-bold text-text-primary">Voucher & Promo</h2>
          </div>
          {appliedVoucher ? (
              <div className="flex items-center justify-between bg-green-900/20 border border-green-500/30 rounded-xl px-3 py-2.5">
              <div>
                <p className="text-sm font-semibold text-success">{appliedVoucher.voucher?.code}</p>
                <p className="text-xs text-text-secondary">Hemat {formatRp(appliedVoucher.discount_amount)}</p>
              </div>
              <button onClick={() => setAppliedVoucher(null)} className="text-xs text-error font-medium hover:underline">Hapus</button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-purple-400 focus:bg-white/10 transition-all uppercase placeholder:text-gray-500"
                placeholder="Masukkan kode voucher"
              />
              <Button type="button" variant="secondary" isLoading={isValidating} onClick={handleApplyVoucher} disabled={!voucherCode.trim()} className="rounded-xl px-4 py-2 text-sm">
                Pakai
              </Button>
            </div>
          )}
        </div>

        {/* Payment Method UI */}
        <div className="glass-panel rounded-2xl p-5 space-y-6">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-6 h-6 rounded-full bg-red-100 text-red-500 flex items-center justify-center text-xs font-bold">3</div>
            <h2 className="font-bold text-lg text-white">Pilih metode bayar</h2>
          </div>

          {/* Coins Toggle */}
          <div className="flex items-center justify-between bg-white/5 p-4 rounded-xl border border-white/10">
            <div>
              <p className="font-semibold text-white flex items-center gap-2">
                Gunakan <span className="bg-amber-100 text-amber-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">C</span> Rp0 Coins
              </p>
              <p className="text-xs text-gray-300 mt-1">Kamu punya Rp0</p>
            </div>
            <div className="w-12 h-6 bg-slate-200 rounded-full flex items-center p-1 cursor-not-allowed">
              <div className="w-4 h-4 bg-white rounded-full shadow-sm" />
            </div>
          </div>

          {/* Rekomendasi */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Rekomendasi Metode Bayar</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'qris', name: 'QRIS', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a2/Logo_QRIS.svg', cheap: true },
                { id: 'dana', name: 'DANA', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/72/Logo_dana_blue.svg', cheap: true }
              ].map(m => (
                <div key={m.id} onClick={() => setPaymentMethod(m.id)} className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all bg-white flex flex-col justify-between min-h-[90px] overflow-hidden ${paymentMethod === m.id ? 'border-blue-600 shadow-md' : 'border-slate-100 hover:border-blue-200'}`}>
                  {m.cheap && <div className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-bl-lg">Termurah</div>}
                  <div className="flex items-center gap-2 mt-2">
                    <img src={m.logo} alt={m.name} className="h-6 object-contain" />
                    {m.id === 'qris' && <span className="text-xs font-semibold text-slate-600 uppercase">{m.name}</span>}
                  </div>
                  <div className="mt-4 text-right">
                    <p className="font-bold text-slate-800 text-sm">{formatRp(total)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* E-Wallet */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">E-Wallet dan QRIS</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'gopay', name: 'GoPay', logo: 'https://upload.wikimedia.org/wikipedia/commons/8/86/Gopay_logo.svg', cheap: true },
                { id: 'ovo', name: 'OVO', logo: 'https://upload.wikimedia.org/wikipedia/commons/e/eb/Logo_OVO.svg', cheap: true },
                { id: 'linkaja', name: 'LINKAJA', logo: 'https://upload.wikimedia.org/wikipedia/commons/8/85/LinkAja.svg', cheap: true },
                { id: 'shopeepay', name: 'ShopeePay', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Shopee.svg', cheap: true },
              ].map(m => (
                <div key={m.id} onClick={() => setPaymentMethod(m.id)} className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all bg-white flex flex-col justify-between min-h-[90px] overflow-hidden ${paymentMethod === m.id ? 'border-blue-600 shadow-md' : 'border-slate-100 hover:border-blue-200'}`}>
                  {m.cheap && <div className="absolute top-0 right-0 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-bl-lg">Termurah</div>}
                  <div className="flex items-center gap-2 mt-2">
                    <img src={m.logo} alt={m.name} className="h-6 max-w-[60px] object-contain" />
                    <span className="text-xs font-medium text-slate-600">{m.name}</span>
                  </div>
                  <div className="mt-4 text-right">
                    <p className="font-bold text-slate-800 text-sm">{formatRp(total)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* VA */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Virtual Account</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'va_bca', name: 'VA BCA', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/5c/Bank_Central_Asia.svg' },
                { id: 'va_mandiri', name: 'VA Mandiri', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a2/Logo_of_Mandiri.svg' },
                { id: 'va_bri', name: 'VA BRI', logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/BRI_2020.svg' },
                { id: 'va_bni', name: 'VA BNI', logo: 'https://upload.wikimedia.org/wikipedia/commons/3/38/Logo_BNI.svg' },
              ].map(m => (
                <div key={m.id} onClick={() => setPaymentMethod(m.id)} className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all bg-white flex items-center justify-between min-h-[70px] ${paymentMethod === m.id ? 'border-blue-600 shadow-md' : 'border-slate-100 hover:border-blue-200'}`}>
                  <div className="flex items-center gap-2">
                    <img src={m.logo} alt={m.name} className="h-4 max-w-[50px] object-contain" />
                    <span className="text-[11px] font-medium text-slate-500">{m.name}</span>
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-sm">{formatRp(total + 1000)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bill Summary */}
        <div className="glass-panel rounded-2xl p-5">
          <h2 className="font-bold text-text-primary mb-4">Rincian Tagihan</h2>
          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between"><span className="text-text-secondary">Subtotal</span><span className="font-medium">{formatRp(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between"><span className="text-success">Diskon Voucher</span><span className="font-medium text-success">-{formatRp(discount)}</span></div>}
            <div className="flex justify-between">
              <span className="text-text-secondary">Ongkos Kirim</span>
              {deliveryFee === 0 ? <span className="font-medium text-success">Gratis 🎉</span> : <span className="font-medium">{formatRp(deliveryFee)}</span>}
            </div>
            <div className="flex justify-between"><span className="text-text-secondary">Biaya Layanan</span><span className="font-medium">{formatRp(serviceFee)}</span></div>
            <div className="h-px bg-purple-100 my-1" />
            <div className="flex justify-between text-base font-bold">
              <span className="text-text-primary">Total Pembayaran</span>
              <span className="text-purple-700">{formatRp(total)}</span>
            </div>
          </div>
        </div>
      </form>

      {/* Sticky CTA */}
      <div className="fixed bottom-16 md:bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-purple-100 p-4 z-50">
        <div className="container mx-auto max-w-2xl flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-text-secondary">Total Bayar</p>
            <p className="text-lg font-bold text-purple-700">{formatRp(total)}</p>
          </div>
          <Button type="submit" form="checkout-form" variant="primary" isLoading={isCheckingOut}
            onClick={handleSubmit(onSubmit)}
            className="flex-1 rounded-2xl shadow-lg shadow-purple-500/25"
          >
            Buat Pesanan
          </Button>
        </div>
      </div>
      
      <MockPaymentGateway 
        isOpen={showMockPayment}
        onClose={() => setShowMockPayment(false)}
        order={orderSuccess}
        selectedMethod={paymentMethod}
        onSuccess={() => {
          setShowMockPayment(false)
          navigate(`/orders/${orderSuccess?.order_id || orderSuccess?.id}`)
        }}
      />
    </div>
  )
}

export default CheckoutPage
