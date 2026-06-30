import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, User, Phone, CheckCircle, ArrowRight } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import Button from '../../components/common/Button'
import toast from 'react-hot-toast'

const schema = z.object({
  name: z.string().min(3, 'Nama minimal 3 karakter'),
  email: z.string().email('Format email tidak valid'),
  phone: z.string().min(10, 'Nomor telepon tidak valid'),
  password: z.string().min(8, 'Password minimal 8 karakter'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Password tidak cocok',
  path: ['confirmPassword'],
})

const Field = ({ label, error, icon: Icon, children }) => (
  <div>
    <label className="block text-sm font-semibold text-gray-700 mb-1.5">{label}</label>
    <div className="relative">
      {Icon && <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />}
      {children}
    </div>
    {error && <p className="text-red-500 text-xs mt-1">{error.message}</p>}
  </div>
)

const RegisterPage = () => {
  const { register: authRegister, isRegistering, registerError } = useAuth()
  const navigate = useNavigate()
  const [showPw, setShowPw] = useState(false)
  const [showCPw, setShowCPw] = useState(false)
  const [success, setSuccess] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  const inputClass = (err) =>
    `w-full pl-10 pr-4 py-3 rounded-xl text-sm text-gray-900 placeholder-gray-400 border-2 outline-none transition-all ${err ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50 focus:border-violet-500 focus:bg-white'}`

  const onSubmit = (data) => {
    authRegister({ name: data.name, email: data.email, phone: data.phone, password: data.password }, {
      onSuccess: () => {
        setSuccess(true)
        toast.success('Akun berhasil dibuat!')
        setTimeout(() => navigate('/login'), 2000)
      },
    })
  }

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-violet-600 via-indigo-700 to-violet-900 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
        <div className="absolute top-1/3 -left-24 w-96 h-96 bg-violet-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-0 w-64 h-64 bg-indigo-300/20 rounded-full blur-3xl" />

        <motion.div
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0, 0, 0.2, 1] }}
          className="relative z-10 text-white max-w-sm px-8"
        >
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="w-9 h-9 bg-white/15 rounded-xl flex items-center justify-center border border-white/20">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" /></svg>
            </div>
            <span className="text-lg font-bold">CariMakan</span>
          </Link>
          <h2 className="text-3xl font-black mb-3 tracking-tight">Bergabung bersama kami</h2>
          <p className="text-indigo-200 text-sm leading-relaxed mb-8">
            Daftar sekarang dan nikmati kemudahan memesan makanan dari restoran terbaik di sekitarmu.
          </p>
          {[
            'Akses ke 500+ menu pilihan',
            'Notifikasi status pesanan real-time',
            'Promo dan diskon eksklusif member',
            'Riwayat pesanan tersimpan otomatis',
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 mb-3">
              <div className="w-5 h-5 bg-green-400/20 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-3 h-3 text-green-300" />
              </div>
              <p className="text-sm text-indigo-200">{item}</p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0, 0, 0.2, 1] }}
          className="w-full max-w-sm"
        >
          {/* Mobile logo */}
          <Link to="/" className="lg:hidden flex items-center gap-2 mb-6">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" /></svg>
            </div>
            <span className="text-[17px] font-bold text-gray-900">CariMakan</span>
          </Link>

          {success ? (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-8">
              <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="font-bold text-gray-900 text-xl mb-1">Akun berhasil dibuat!</h3>
              <p className="text-gray-400 text-sm">Mengalihkan ke halaman masuk...</p>
            </motion.div>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="text-2xl font-black text-gray-900 mb-1 tracking-tight">Buat akun baru</h1>
                <p className="text-gray-400 text-sm">Isi informasi di bawah untuk mendaftar</p>
              </div>

              {registerError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl px-4 py-3 mb-4">
                  {registerError.response?.data?.message || 'Pendaftaran gagal. Coba lagi.'}
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Field label="Nama Lengkap" error={errors.name} icon={User}>
                  <input {...register('name')} className={inputClass(errors.name)} placeholder="Nama lengkap kamu" />
                </Field>
                <Field label="Email" error={errors.email} icon={Mail}>
                  <input {...register('email')} type="email" className={inputClass(errors.email)} placeholder="nama@email.com" />
                </Field>
                <Field label="Nomor Telepon" error={errors.phone} icon={Phone}>
                  <input {...register('phone')} type="tel" className={inputClass(errors.phone)} placeholder="08xxxxxxxxxx" />
                </Field>
                <Field label="Password" error={errors.password} icon={Lock}>
                  <input {...register('password')} type={showPw ? 'text' : 'password'} className={`${inputClass(errors.password)} pr-11`} placeholder="Min. 8 karakter" />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </Field>
                <Field label="Konfirmasi Password" error={errors.confirmPassword} icon={Lock}>
                  <input {...register('confirmPassword')} type={showCPw ? 'text' : 'password'} className={`${inputClass(errors.confirmPassword)} pr-11`} placeholder="Ulangi password" />
                  <button type="button" onClick={() => setShowCPw(!showCPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showCPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </Field>

                <p className="text-[11px] text-gray-400">
                  Dengan mendaftar, kamu menyetujui{' '}
                  <Link to="/terms" className="text-violet-600 font-semibold hover:underline">Syarat & Ketentuan</Link>
                  {' '}dan{' '}
                  <Link to="/privacy" className="text-violet-600 font-semibold hover:underline">Kebijakan Privasi</Link>
                  {' '}kami.
                </p>

                <Button type="submit" isLoading={isRegistering} fullWidth
                  className="rounded-xl py-3 bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm border-0 shadow-lg shadow-violet-500/25 flex items-center justify-center gap-2 mt-2"
                >
                  Buat Akun <ArrowRight className="w-4 h-4" />
                </Button>
              </form>

              <p className="text-center text-sm text-gray-500 mt-5">
                Sudah punya akun?{' '}
                <Link to="/login" className="font-bold text-violet-600 hover:text-violet-700">Masuk di sini</Link>
              </p>
            </>
          )}
        </motion.div>
      </div>
    </div>
  )
}

export default RegisterPage
