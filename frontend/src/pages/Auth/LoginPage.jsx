import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, ArrowRight, Shield } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import Button from '../../components/common/Button'

const schema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
})

const LoginPage = () => {
  const { login, isLoggingIn, loginError } = useAuth()
  const [showPw, setShowPw] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Left Panel - decorative */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-violet-600 via-indigo-700 to-violet-900 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
        <div className="absolute top-1/4 -left-20 w-80 h-80 bg-violet-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 -right-20 w-64 h-64 bg-indigo-300/20 rounded-full blur-3xl" />

        <motion.div
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0, 0, 0.2, 1] }}
          className="relative z-10 text-white max-w-sm px-8"
        >
          <div className="w-12 h-12 bg-white/15 rounded-2xl flex items-center justify-center mb-6 border border-white/20">
            <svg viewBox="0 0 24 24" className="w-7 h-7 text-white fill-current"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" /></svg>
          </div>
          <h1 className="text-3xl font-black mb-3 tracking-tight">CariMakan</h1>
          <p className="text-indigo-200 text-base leading-relaxed mb-8">
            Platform pemesanan makanan online. Ratusan restoran, ribuan menu, pengiriman cepat ke lokasi kamu.
          </p>

          {[
            { icon: Shield, text: 'Transaksi aman & terenkripsi' },
            { icon: ArrowRight, text: 'Estimasi pengiriman akurat real-time' },
            { icon: ArrowRight, text: 'Layanan pelanggan 24 jam' },
          ].map(({ icon: Icon, text }, i) => (
            <div key={i} className="flex items-center gap-3 mb-3">
              <div className="w-6 h-6 bg-white/15 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon className="w-3.5 h-3.5 text-white" />
              </div>
              <p className="text-sm text-indigo-200">{text}</p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Right Panel - form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0, 0, 0.2, 1] }}
          className="w-full max-w-sm"
        >
          {/* Mobile logo */}
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" /></svg>
            </div>
            <span className="text-[17px] font-bold text-gray-900">CariMakan</span>
          </Link>

          <div className="mb-8">
            <h2 className="text-2xl font-black text-gray-900 mb-1 tracking-tight">Selamat datang kembali</h2>
            <p className="text-gray-500 text-sm">Masuk untuk melanjutkan pesananmu</p>
          </div>

          {/* Error */}
          {loginError && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-5"
            >
              {loginError.response?.data?.message || 'Email atau password salah. Coba lagi.'}
            </motion.div>
          )}

          <form onSubmit={handleSubmit((d) => login(d))} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  {...register('email')}
                  type="email"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl text-sm text-gray-900 placeholder-gray-400 border-2 outline-none transition-all ${errors.email ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-violet-500 focus:bg-white bg-gray-50'}`}
                  placeholder="nama@email.com"
                />
              </div>
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-gray-700">Password</label>
                <Link to="/forgot-password" className="text-xs font-semibold text-violet-600 hover:text-violet-700">Lupa password?</Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  {...register('password')}
                  type={showPw ? 'text' : 'password'}
                  className={`w-full pl-10 pr-11 py-3 rounded-xl text-sm text-gray-900 placeholder-gray-400 border-2 outline-none transition-all ${errors.password ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-violet-500 focus:bg-white bg-gray-50'}`}
                  placeholder="Masukkan password"
                />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <Button type="submit" variant="primary" fullWidth isLoading={isLoggingIn} className="rounded-xl py-3 text-sm font-bold mt-2 bg-violet-600 hover:bg-violet-700 border-0 shadow-lg shadow-violet-500/25">
              Masuk ke Akun
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Belum punya akun?{' '}
            <Link to="/register" className="font-bold text-violet-600 hover:text-violet-700">Daftar gratis</Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}

export default LoginPage
