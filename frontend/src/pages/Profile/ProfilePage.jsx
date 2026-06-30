import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { User, MapPin, ClipboardList, Heart, Bell, LogOut, ChevronRight, Shield, Store, Settings } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'

const MenuItem = ({ icon: Icon, label, to, onClick, badge, danger = false }) => {
  const content = (
    <div className={`flex items-center gap-3.5 px-4 py-3.5 transition-all rounded-xl group cursor-pointer ${danger ? 'hover:bg-red-50' : 'hover:bg-gray-50'}`}>
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${danger ? 'bg-red-50' : 'bg-gray-100 group-hover:bg-violet-100'}`}>
        <Icon className={`w-4 h-4 ${danger ? 'text-red-500' : 'text-gray-500 group-hover:text-violet-600'} transition-colors`} />
      </div>
      <span className={`flex-1 text-sm font-semibold ${danger ? 'text-red-500' : 'text-gray-700'}`}>{label}</span>
      {badge && <span className="bg-violet-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{badge}</span>}
      <ChevronRight className={`w-4 h-4 ${danger ? 'text-red-300' : 'text-gray-300 group-hover:text-violet-400'} group-hover:translate-x-0.5 transition-all`} />
    </div>
  )
  if (onClick) return <div onClick={onClick} className="rounded-xl overflow-hidden">{content}</div>
  return <Link to={to} className="block rounded-xl overflow-hidden">{content}</Link>
}

const ProfilePage = () => {
  const { user, isLoadingUser, logout } = useAuth()

  if (isLoadingUser) return (
    <div className="flex items-center justify-center py-24">
      <div className="w-8 h-8 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
    </div>
  )

  if (!user) return (
    <div className="max-w-sm mx-auto py-16 text-center">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
        <div className="w-20 h-20 bg-gray-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
          <User className="w-10 h-10 text-gray-300" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Belum masuk</h2>
        <p className="text-gray-400 text-sm mb-8">Masuk untuk melihat profil, riwayat pesanan, dan favorit kamu</p>
        <div className="flex flex-col gap-3">
          <Link to="/login" className="bg-violet-600 text-white font-bold py-3 rounded-xl text-sm hover:bg-violet-700 transition-colors shadow-lg shadow-violet-500/25 block">
            Masuk ke Akun
          </Link>
          <Link to="/register" className="bg-gray-100 text-gray-700 font-bold py-3 rounded-xl text-sm hover:bg-gray-200 transition-colors block">
            Daftar Akun Baru
          </Link>
        </div>
      </motion.div>
    </div>
  )

  const roleColors = {
    admin: 'bg-red-50 text-red-600 border-red-200',
    owner: 'bg-orange-50 text-orange-600 border-orange-200',
    driver: 'bg-blue-50 text-blue-600 border-blue-200',
    user: 'bg-violet-50 text-violet-600 border-violet-200',
  }
  const roleLabels = { admin: 'Administrator', owner: 'Pemilik Restoran', driver: 'Kurir', user: 'Pelanggan' }
  const role = user.role?.name || 'user'

  return (
    <div className="max-w-2xl">
      {/* Header */}
      <h1 className="text-2xl font-black text-gray-900 tracking-tight mb-6">Akun Saya</h1>

      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl border border-gray-100 p-5" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white text-xl font-black shadow">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              {user.is_verified && (
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center border-2 border-white">
                  <Shield className="w-2.5 h-2.5 text-white" />
                </div>
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-0.5">
                <h2 className="font-bold text-gray-900">{user.name}</h2>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${roleColors[role]}`}>{roleLabels[role]}</span>
              </div>
              <p className="text-sm text-gray-400">{user.email}</p>
            </div>
            <Link to="/profile/edit" className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-violet-50 hover:text-violet-600 transition-all">
              <Settings className="w-4 h-4" />
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-gray-50">
            {[
              { label: 'Pesanan', value: user.total_orders || 0 },
              { label: 'Favorit', value: user.total_favorites || 0 },
              { label: 'Ulasan', value: user.total_reviews || 0 },
            ].map(({ label, value }) => (
              <div key={label} className="text-center p-2 rounded-xl bg-gray-50">
                <p className="text-lg font-black text-gray-900">{value}</p>
                <p className="text-[11px] text-gray-400 font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Menu */}
        <div className="bg-white rounded-2xl border border-gray-100 p-2" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <MenuItem icon={MapPin} label="Alamat Tersimpan" to="/profile/addresses" />
          <MenuItem icon={ClipboardList} label="Riwayat Pesanan" to="/orders" />
          <MenuItem icon={Heart} label="Favorit Saya" to="/profile/favorites" />
          <MenuItem icon={Bell} label="Notifikasi" to="/profile/notifications" badge={3} />
          {role === 'owner' && <MenuItem icon={Store} label="Dashboard Restoran" to="/restaurant/dashboard" />}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 p-2" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <MenuItem icon={LogOut} label="Keluar dari Akun" danger onClick={() => logout()} />
        </div>

        <p className="text-center text-xs text-gray-300 py-2 font-medium">CariMakan v1.0 · Semua hak dilindungi</p>
      </motion.div>
    </div>
  )
}

export default ProfilePage
