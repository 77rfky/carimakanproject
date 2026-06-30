import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Printer, Download } from 'lucide-react'

const formatRp = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n || 0)
const formatDate = (d) => new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })

const ReceiptModal = ({ isOpen, onClose, order }) => {
  if (!isOpen || !order) return null

  const handlePrint = () => {
    window.print()
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm print:bg-white print:p-0">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="bg-white rounded-2xl w-full max-w-sm overflow-hidden flex flex-col max-h-[90vh] print:max-h-none print:shadow-none print:rounded-none"
        >
          {/* Header Action (Hide on print) */}
          <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50 print:hidden">
            <h3 className="font-bold text-gray-800">Struk Pesanan</h3>
            <div className="flex items-center gap-2">
              <button onClick={handlePrint} className="p-2 text-violet-600 bg-violet-50 rounded-xl hover:bg-violet-100 transition-colors">
                <Printer className="w-4 h-4" />
              </button>
              <button onClick={onClose} className="p-2 text-gray-500 bg-gray-200/50 rounded-xl hover:bg-gray-200 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Thermal Receipt Content */}
          <div className="p-6 overflow-y-auto print:overflow-visible bg-white font-mono text-sm text-gray-800" id="printable-receipt">
            <div className="text-center mb-6">
              <h2 className="text-xl font-black uppercase tracking-widest">{order.restaurant?.name}</h2>
              <p className="text-xs text-gray-500 mt-1">{order.restaurant?.address || order.restaurant?.full_address || 'Alamat tidak tersedia'}</p>
              <div className="mt-4 border-t border-dashed border-gray-300 pt-4 text-xs">
                <p>No: {order.order_number}</p>
                <p>Tgl: {formatDate(order.created_at)}</p>
                <p>Pemesan: {order.recipient_name}</p>
              </div>
            </div>

            <div className="border-t-2 border-dashed border-gray-300 my-4" />

            <div className="space-y-3">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex justify-between items-start text-xs">
                  <div className="flex-1 pr-2">
                    <p className="font-bold">{item.food_name}</p>
                    <p className="text-gray-500">{item.quantity} x {formatRp(item.subtotal / item.quantity)}</p>
                  </div>
                  <p className="font-bold">{formatRp(item.subtotal)}</p>
                </div>
              ))}
            </div>

            <div className="border-t-2 border-dashed border-gray-300 my-4" />

            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatRp(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Ongkir</span>
                <span>{formatRp(order.delivery_fee)}</span>
              </div>
              <div className="flex justify-between">
                <span>Layanan</span>
                <span>{formatRp(order.service_fee)}</span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Diskon</span>
                  <span>-{formatRp(order.discount_amount)}</span>
                </div>
              )}
            </div>

            <div className="border-t-2 border-dashed border-gray-300 my-4" />

            <div className="flex justify-between items-center text-sm font-black">
              <span>TOTAL</span>
              <span>{formatRp(order.total_amount)}</span>
            </div>

            <div className="flex justify-between items-center text-xs mt-2 text-gray-500">
              <span>Metode</span>
              <span className="uppercase">{order.payment_method}</span>
            </div>

            <div className="border-t-2 border-dashed border-gray-300 my-4" />

            <div className="text-center text-xs space-y-1">
              <p className="font-bold uppercase">LUNAS</p>
              <p>Terima kasih atas pesanan Anda!</p>
              <p className="text-[10px] text-gray-400 mt-2">Powered by CariMakan</p>
            </div>
          </div>
        </motion.div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-receipt, #printable-receipt * {
            visibility: visible;
          }
          #printable-receipt {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}} />
    </AnimatePresence>
  )
}

export default ReceiptModal
