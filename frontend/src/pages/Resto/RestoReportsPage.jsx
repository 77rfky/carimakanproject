import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, Calendar, Download, PieChart, Activity } from 'lucide-react'
import { useState } from 'react'

const THEME = { primary: '#059669', light: '#d1fae5', bg: '#f0fdf4', text: '#065f46' }

const RestoReportsPage = () => {
  const [period, setPeriod] = useState('Bulan Ini')

  const stats = [
    { label: 'Total Pendapatan', value: 'Rp 14.500.000', trend: '+12.5%' },
    { label: 'Pesanan Sukses', value: '342', trend: '+5.2%' },
    { label: 'Rata-rata Transaksi', value: 'Rp 42.300', trend: '+2.1%' },
  ]

  // Mock data for simple CSS charts
  const monthlyData = [40, 60, 45, 80, 50, 90, 75]
  const maxData = Math.max(...monthlyData)

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BarChart3 className="text-emerald-600" />
            Laporan Penjualan
          </h1>
          <p className="text-sm text-gray-500 mt-1">Pantau performa dan tren penjualan restoran Anda.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
          <div className="flex bg-white rounded-xl border border-gray-200 p-1">
            {['Minggu Ini', 'Bulan Ini', 'Tahun Ini'].map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-colors ${period === p ? 'bg-emerald-50 text-emerald-700' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {p}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl transition-colors shadow-sm">
            <Download className="w-4 h-4" /> Unduh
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
            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm"
          >
            <p className="text-sm font-semibold text-gray-500 mb-1">{stat.label}</p>
            <div className="flex items-end justify-between">
              <p className="text-2xl font-black text-gray-900">{stat.value}</p>
              <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                <TrendingUp className="w-3 h-3" /> {stat.trend}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-bold text-gray-900">Grafik Pendapatan</h2>
              <p className="text-xs text-gray-500 mt-1">Berdasarkan data harian minggu ini</p>
            </div>
            <Activity className="text-gray-400 w-5 h-5" />
          </div>

          <div className="h-64 flex items-end justify-between gap-2 px-2">
            {monthlyData.map((val, i) => {
              const height = (val / maxData) * 100
              const isToday = i === monthlyData.length - 1
              return (
                <div key={i} className="flex flex-col items-center flex-1 gap-2 group">
                  <div className="w-full relative flex items-end justify-center h-full rounded-t-lg bg-gray-50 group-hover:bg-gray-100 overflow-hidden">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${height}%` }}
                      transition={{ duration: 1, delay: 0.5 + (i * 0.1) }}
                      className={`w-full rounded-t-md transition-colors ${isToday ? 'bg-emerald-500' : 'bg-emerald-200 group-hover:bg-emerald-300'}`}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">
                    {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'][i]}
                  </span>
                </div>
              )
            })}
          </div>
        </motion.div>

        {/* Top Items */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-bold text-gray-900 flex items-center gap-2">
              <PieChart className="w-5 h-5 text-amber-500" />
              Menu Terlaris
            </h2>
          </div>
          
          <div className="space-y-4">
            {[
              { name: 'Nasi Goreng Spesial', sales: 145, color: 'bg-amber-400' },
              { name: 'Mie Ayam Pangsit', sales: 98, color: 'bg-emerald-400' },
              { name: 'Es Teh Manis', sales: 85, color: 'bg-blue-400' },
              { name: 'Ayam Bakar Madu', sales: 64, color: 'bg-violet-400' },
            ].map((item, i) => (
              <div key={i}>
                <div className="flex justify-between items-end mb-1.5">
                  <span className="text-sm font-semibold text-gray-700">{item.name}</span>
                  <span className="text-xs font-bold text-gray-500">{item.sales} porsi</span>
                </div>
                <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(item.sales / 145) * 100}%` }}
                    transition={{ duration: 1, delay: 0.8 + (i * 0.1) }}
                    className={`h-full ${item.color} rounded-full`}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default RestoReportsPage
