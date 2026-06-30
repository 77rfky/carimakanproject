import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Copy, CheckCircle2, QrCode, Building, Smartphone, Clock } from 'lucide-react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { useQueryClient } from '@tanstack/react-query'

// ------- Metadata per method -------
const METHOD_META = {
  qris:      { type: 'qris',   label: 'QRIS', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a2/Logo_QRIS.svg' },
  dana:      { type: 'ewallet', label: 'DANA',      logo: 'https://upload.wikimedia.org/wikipedia/commons/7/72/Logo_dana_blue.svg',  color: '#118EEA', bg: '#EBF6FF' },
  gopay:     { type: 'ewallet', label: 'GoPay',     logo: 'https://upload.wikimedia.org/wikipedia/commons/8/86/Gopay_logo.svg',        color: '#00AED6', bg: '#E0F7FA' },
  ovo:       { type: 'ewallet', label: 'OVO',        logo: 'https://upload.wikimedia.org/wikipedia/commons/e/eb/Logo_OVO.svg',         color: '#4C3494', bg: '#F3EEFF' },
  linkaja:   { type: 'ewallet', label: 'LinkAja',   logo: 'https://upload.wikimedia.org/wikipedia/commons/8/85/LinkAja.svg',           color: '#E82529', bg: '#FFF0F0' },
  shopeepay: { type: 'ewallet', label: 'ShopeePay', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Shopee.svg',            color: '#EE4D2D', bg: '#FFF3F0' },
  va_bca:    { type: 'va', label: 'BCA Virtual Account',     bank: 'BCA',     logo: 'https://upload.wikimedia.org/wikipedia/commons/5/5c/Bank_Central_Asia.svg' },
  va_mandiri:{ type: 'va', label: 'Mandiri Virtual Account', bank: 'Mandiri', logo: 'https://upload.wikimedia.org/wikipedia/commons/a/a2/Logo_of_Mandiri.svg' },
  va_bri:    { type: 'va', label: 'BRI Virtual Account',     bank: 'BRI',     logo: 'https://upload.wikimedia.org/wikipedia/commons/2/2e/BRI_2020.svg' },
  va_bni:    { type: 'va', label: 'BNI Virtual Account',     bank: 'BNI',     logo: 'https://upload.wikimedia.org/wikipedia/commons/3/38/Logo_BNI.svg' },
}

const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n || 0)

export default function MockPaymentGateway({ isOpen, onClose, order, selectedMethod = 'qris', onSuccess }) {
  const [isProcessing, setIsProcessing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [timeLeft, setTimeLeft] = useState(15 * 60)
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!isOpen) return
    setTimeLeft(15 * 60)
    const timer = setInterval(() => setTimeLeft(p => p > 0 ? p - 1 : 0), 1000)
    return () => clearInterval(timer)
  }, [isOpen])

  if (!isOpen || !order) return null

  const mm = String(Math.floor(timeLeft / 60)).padStart(2, '0')
  const ss = String(timeLeft % 60).padStart(2, '0')

  const meta = METHOD_META[selectedMethod] || METHOD_META['qris']
  const orderNum = order?.order_number || order?.id || 'XXX'
  const vaNumber = `8801${orderNum.toString().replace(/\D/g,'').padStart(10, '0')}`.substring(0, 14)
  const amount = fmt(order?.total_amount)

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    toast.success('Disalin!')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSimulate = async () => {
    setIsProcessing(true)
    try {
      await api.post('/orders/payments/mock-webhook', { order_id: order?.order_id || order?.id })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      toast.success('Pembayaran berhasil! 🎉')
      if (onSuccess) onSuccess()
    } catch {
      toast.error('Gagal mensimulasikan pembayaran')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Sheet */}
        <motion.div
          initial={{ opacity: 0, y: 80 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 80 }}
          transition={{ type: 'spring', stiffness: 350, damping: 30 }}
          className="relative w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        >
          {/* Drag handle (mobile) */}
          <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mt-3 mb-1 sm:hidden" />

          {/* Header */}
          <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <img src={meta.logo} alt={meta.label} className="h-6 object-contain max-w-[80px]" />
              <div>
                <p className="font-bold text-slate-800 text-sm leading-tight">{meta.label}</p>
                <p className="text-xs text-slate-400">Sandbox Payment Simulator</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <X className="w-4 h-4 text-slate-500" />
            </button>
          </div>

          {/* Timer + Amount */}
          <div className="flex items-center justify-between px-5 py-3 bg-slate-50 border-b border-slate-100">
            <div>
              <p className="text-xs text-slate-500">Total Pembayaran</p>
              <p className="font-black text-slate-900 text-xl">{amount}</p>
              <p className="text-xs text-slate-400">Order #{orderNum}</p>
            </div>
            <div className="text-right flex items-center gap-2">
              <Clock className="w-4 h-4 text-red-400" />
              <div>
                <p className="text-xs text-slate-500">Batas Waktu</p>
                <p className="font-mono font-bold text-red-500 text-lg">{mm}:{ss}</p>
              </div>
            </div>
          </div>

          {/* Content based on payment type */}
          <div className="flex-1 overflow-y-auto">

            {/* ===== QRIS ===== */}
            {meta.type === 'qris' && (
              <div className="flex flex-col items-center px-5 py-6">
                <p className="text-sm text-slate-500 text-center mb-5">
                  Buka aplikasi e-wallet favorit Anda, pilih <strong>Scan QR</strong> lalu arahkan kamera ke kode di bawah ini.
                </p>
                <div className="p-4 bg-white border-2 border-slate-100 rounded-2xl shadow-sm inline-block mb-4">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=10&data=https://carimakan.id/pay/${orderNum}`}
                    alt="QRIS Code"
                    className="w-52 h-52"
                  />
                </div>
                <div className="flex gap-2 flex-wrap justify-center">
                  {['GoPay','OVO','Dana','ShopeePay','LinkAja','BCA Mobile','Jenius'].map(w => (
                    <span key={w} className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded-full">{w}</span>
                  ))}
                </div>
              </div>
            )}

            {/* ===== E-WALLET ===== */}
            {meta.type === 'ewallet' && (
              <div className="px-5 py-6">
                <p className="text-sm text-slate-500 text-center mb-6">
                  Selesaikan pembayaran melalui aplikasi <strong>{meta.label}</strong> Anda.
                </p>
                {/* App card */}
                <div
                  className="rounded-2xl p-5 flex items-center gap-4 mb-5"
                  style={{ background: meta.bg, border: `1.5px solid ${meta.color}22` }}
                >
                  <img src={meta.logo} alt={meta.label} className="h-12 w-12 object-contain rounded-xl bg-white p-2 shadow-sm" />
                  <div className="flex-1">
                    <p className="font-bold text-slate-800">{meta.label}</p>
                    <p className="text-xs text-slate-500">Saldo perlu ≥ {amount}</p>
                  </div>
                  <div>
                    <p className="text-xl font-black" style={{ color: meta.color }}>{amount}</p>
                  </div>
                </div>

                {/* Steps */}
                <div className="space-y-3">
                  {[
                    `Buka aplikasi ${meta.label} di smartphone Anda`,
                    `Pilih menu "Bayar" atau "Transfer"`,
                    `Masukkan kode merchant: CARIMAKAN-${orderNum}`,
                    `Konfirmasi pembayaran sebesar ${amount}`,
                  ].map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0 mt-0.5" style={{ background: meta.color }}>
                        {i + 1}
                      </div>
                      <p className="text-sm text-slate-600">{step}</p>
                    </div>
                  ))}
                </div>

                {/* Copy merchant code */}
                <div className="mt-5 bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <p className="text-xs text-slate-500 mb-1">Kode Merchant</p>
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-800">CARIMAKAN-{orderNum}</span>
                    <button
                      onClick={() => handleCopy(`CARIMAKAN-${orderNum}`)}
                      className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 transition-colors"
                    >
                      {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ===== VIRTUAL ACCOUNT ===== */}
            {meta.type === 'va' && (
              <div className="px-5 py-6">
                <p className="text-sm text-slate-500 text-center mb-5">
                  Transfer ke nomor Virtual Account {meta.bank} di bawah ini melalui ATM, m-Banking, atau Internet Banking.
                </p>

                {/* VA Card */}
                <div className="bg-white border-2 border-slate-100 rounded-2xl p-5 shadow-sm mb-5">
                  <div className="flex items-center justify-between mb-3">
                    <img src={meta.logo} alt={meta.bank} className="h-6 object-contain max-w-[80px]" />
                    <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded-full">Virtual Account</span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <div>
                      <p className="text-xs text-slate-500 mb-1">Nomor Rekening</p>
                      <p className="font-mono font-black text-2xl text-slate-900 tracking-widest">{vaNumber}</p>
                    </div>
                    <button
                      onClick={() => handleCopy(vaNumber)}
                      className="p-2.5 bg-slate-100 hover:bg-violet-100 rounded-xl transition-colors flex items-center gap-1.5"
                    >
                      {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-slate-600" />}
                    </button>
                  </div>
                  <div className="mt-4 pt-3 border-t border-dashed border-slate-200 flex justify-between text-sm">
                    <span className="text-slate-500">Atas Nama</span>
                    <span className="font-semibold text-slate-700">CARIMAKAN</span>
                  </div>
                  <div className="flex justify-between text-sm mt-2">
                    <span className="text-slate-500">Total Transfer</span>
                    <span className="font-bold text-violet-700">{amount}</span>
                  </div>
                </div>

                {/* Steps */}
                <div className="space-y-2.5">
                  {[
                    `Buka aplikasi Mobile Banking / Internet Banking ${meta.bank}`,
                    `Pilih Transfer → Virtual Account`,
                    `Masukkan nomor VA di atas`,
                    `Konfirmasi transfer sebesar ${amount}`,
                  ].map((step, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                        {i + 1}
                      </div>
                      <p className="text-sm text-slate-600">{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-5 border-t border-slate-100 bg-white">
            <button
              onClick={handleSimulate}
              disabled={isProcessing}
              className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] disabled:opacity-60 text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/25"
            >
              {isProcessing
                ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : <><CheckCircle2 className="w-5 h-5" /> Simulasikan Pembayaran Berhasil</>
              }
            </button>
            <p className="text-center text-[10px] text-slate-400 mt-2 uppercase tracking-widest">Tombol ini khusus untuk simulasi / testing</p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
