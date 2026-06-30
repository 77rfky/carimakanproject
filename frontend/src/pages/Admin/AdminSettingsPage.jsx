import { motion } from 'framer-motion'
import { Settings, Save, Server, CreditCard, Shield, Bell } from 'lucide-react'

const THEME = { primary: '#dc2626', light: '#fee2e2', bg: '#fff5f5', text: '#7f1d1d' }

const AdminSettingsPage = () => {
  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Settings className="text-red-600" />
            Pengaturan Sistem
          </h1>
          <p className="text-sm text-gray-500 mt-1">Konfigurasi parameter global platform CariMakan.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <button className="flex items-center gap-2 px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl transition-colors shadow-lg shadow-red-500/20">
            <Save className="w-4 h-4" /> Simpan Perubahan
          </button>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar Tabs */}
        <div className="md:col-span-1 space-y-1">
          {[
            { id: 'general', label: 'Umum', icon: Server, active: true },
            { id: 'payment', label: 'Pembayaran', icon: CreditCard },
            { id: 'security', label: 'Keamanan', icon: Shield },
            { id: 'notif', label: 'Notifikasi', icon: Bell },
          ].map(tab => (
            <button
              key={tab.id}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-colors text-left ${tab.active ? 'bg-red-50 text-red-700' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}
            >
              <tab.icon className={`w-4 h-4 ${tab.active ? 'text-red-600' : 'text-gray-400'}`} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Form */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:col-span-3 space-y-6"
        >
          {/* General Box */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-5 pb-4 border-b border-gray-50">Pengaturan Umum</h2>
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Nama Platform</label>
                <input type="text" defaultValue="CariMakan" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:border-red-500 focus:bg-white outline-none transition-all" />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Biaya Layanan Pelanggan (Rp)</label>
                <input type="number" defaultValue="2000" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:border-red-500 focus:bg-white outline-none transition-all" />
                <p className="text-xs text-gray-400 mt-1">Biaya admin yang dibebankan kepada setiap pesanan pembeli.</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1.5">Komisi Restoran (%)</label>
                <input type="number" defaultValue="10" className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:border-red-500 focus:bg-white outline-none transition-all" />
                <p className="text-xs text-gray-400 mt-1">Persentase potongan dari setiap pendapatan restoran.</p>
              </div>
            </div>
          </div>

          {/* Feature Toggles */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 mb-5 pb-4 border-b border-gray-50">Fitur & Modul</h2>
            
            <div className="space-y-4">
              {[
                { label: 'Otomatis Verifikasi Restoran Baru', desc: 'Restoran tidak perlu menunggu approval admin untuk mulai berjualan.', active: false },
                { label: 'Mode Pemeliharaan (Maintenance)', desc: 'Tutup akses aplikasi untuk pelanggan selama perbaikan sistem.', active: false },
                { label: 'Izinkan Pembayaran Tunai (COD)', desc: 'Fitur pembayaran di tempat.', active: true },
              ].map((feature, i) => (
                <div key={i} className="flex items-start justify-between gap-4 p-4 rounded-xl border border-gray-100 bg-gray-50/50">
                  <div>
                    <p className="font-bold text-sm text-gray-900">{feature.label}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{feature.desc}</p>
                  </div>
                  <button className={`w-11 h-6 rounded-full relative transition-colors ${feature.active ? 'bg-red-500' : 'bg-gray-200'}`}>
                    <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${feature.active ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </motion.div>
      </div>
    </div>
  )
}

export default AdminSettingsPage
