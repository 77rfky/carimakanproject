import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, Users, Download, Activity, DollarSign } from 'lucide-react'

const THEME = { primary: '#dc2626', light: '#fee2e2', bg: '#fff5f5', text: '#7f1d1d', border: '#fecaca' }

const AdminReportsPage = () => {
  const stats = [
    { label: 'Total Volume Transaksi', value: 'Rp 458.300.000', trend: '+18.2%' },
    { label: 'Komisi Platform (10%)', value: 'Rp 45.830.000', trend: '+18.2%' },
    { label: 'Pengguna Aktif', value: '1.248', trend: '+5.1%' },
  ]

  const weeklyRevenue = [12, 19, 15, 25, 22, 30, 28]
  const maxRev = Math.max(...weeklyRevenue)

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BarChart3 className="text-red-600" />
            Laporan Platform
          </h1>
          <p className="text-sm text-gray-500 mt-1">Pantau performa finansial dan metrik utama aplikasi.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl transition-colors shadow-sm">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </motion.div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden"
          >
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-red-50 rounded-full blur-xl opacity-50" />
            <p className="text-sm font-semibold text-gray-500 mb-1 relative z-10">{stat.label}</p>
            <div className="flex items-end justify-between relative z-10">
              <p className="text-2xl font-black text-gray-900">{stat.value}</p>
              <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-md">
                <TrendingUp className="w-3 h-3" /> {stat.trend}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Main Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-bold text-gray-900">Tren Pendapatan Harian</h2>
              <p className="text-xs text-gray-500 mt-1">Minggu ini (Juta Rupiah)</p>
            </div>
            <DollarSign className="text-gray-400 w-5 h-5" />
          </div>

          <div className="h-64 flex items-end justify-between gap-3 px-2">
            {weeklyRevenue.map((val, i) => {
              const height = (val / maxRev) * 100
              const isToday = i === weeklyRevenue.length - 1
              return (
                <div key={i} className="flex flex-col items-center flex-1 gap-2 group">
                  <div className="w-full relative flex items-end justify-center h-full rounded-t-lg bg-gray-50 group-hover:bg-gray-100 overflow-hidden">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${height}%` }}
                      transition={{ duration: 1, delay: 0.5 + (i * 0.1) }}
                      className={`w-full rounded-t-md transition-colors ${isToday ? 'bg-red-500' : 'bg-red-200 group-hover:bg-red-300'}`}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">
                    {['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mn'][i]}
                  </span>
                </div>
              )
            })}
          </div>
        </motion.div>

        {/* System Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-500" />
              Aktivitas Sistem
            </h2>
          </div>
          
          <div className="space-y-5">
            {[
              { time: '10:42', text: 'Pendaftaran Restoran baru: "Sate Khas Senayan"', status: 'pending' },
              { time: '10:15', text: 'Pencairan dana sebesar Rp 2.500.000 ke rekening BCA.', status: 'success' },
              { time: '09:30', text: 'Lonjakan trafik pengguna mencapai 5.000 user/menit.', status: 'warning' },
              { time: '08:00', text: 'Backup database harian berhasil.', status: 'success' },
            ].map((log, i) => (
              <div key={i} className="flex gap-4">
                <span className="text-xs font-bold text-gray-400 w-10 shrink-0 mt-0.5">{log.time}</span>
                <div className="relative pb-5">
                  <div className={`absolute left-[-16px] top-1.5 w-2 h-2 rounded-full ${log.status === 'success' ? 'bg-emerald-500' : log.status === 'warning' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                  {i !== 3 && <div className="absolute left-[-13px] top-4 w-[2px] h-full bg-gray-100" />}
                  <p className="text-sm font-medium text-gray-700 leading-tight">{log.text}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default AdminReportsPage
