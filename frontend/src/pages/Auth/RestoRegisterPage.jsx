import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Lock, Eye, EyeOff, User, Phone, CheckCircle, ArrowRight, ArrowLeft, Store, MapPin, CreditCard, Image as ImageIcon, FileText } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import Button from '../../components/common/Button'
import toast from 'react-hot-toast'
import LocationPickerModal from '../../components/common/LocationPickerModal'

// --- Validation Schemas for each step ---
const step1Schema = z.object({
  ownerName: z.string().min(3, 'Nama minimal 3 karakter'),
  email: z.string().email('Format email tidak valid'),
  phone: z.string().min(10, 'Nomor telepon tidak valid'),
  password: z.string().min(8, 'Password minimal 8 karakter'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Password tidak cocok',
  path: ['confirmPassword'],
})

const step2Schema = z.object({
  restoName: z.string().min(3, 'Nama restoran minimal 3 karakter'),
  address: z.string().min(10, 'Alamat terlalu singkat'),
  city: z.string().min(3, 'Kota wajib diisi'),
})

const step3Schema = z.object({
  bankName: z.string().min(2, 'Nama bank wajib diisi'),
  bankAccount: z.string().min(5, 'Nomor rekening tidak valid'),
  accountName: z.string().min(3, 'Nama pemilik rekening wajib diisi'),
  // File uploads are typically handled separately or using a file input, 
  // but for frontend mock we just validate strings (or make them optional for now)
})

const schemas = [step1Schema, step2Schema, step3Schema]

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

const FileUploadField = ({ label, icon: Icon, description }) => {
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFileName(e.target.files[0].name);
    }
  };

  return (
    <label className="border-2 border-dashed border-gray-200 rounded-xl p-4 text-center hover:border-emerald-500 hover:bg-emerald-50 transition-colors cursor-pointer group block">
      <input type="file" className="hidden" onChange={handleFileChange} accept="image/*,.pdf" />
      <div className={`w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-2 transition-colors ${fileName ? 'bg-emerald-100' : 'bg-gray-100 group-hover:bg-emerald-100'}`}>
        {fileName ? <CheckCircle className="w-5 h-5 text-emerald-600" /> : <Icon className="w-5 h-5 text-gray-400 group-hover:text-emerald-600 transition-colors" />}
      </div>
      <p className={`text-sm font-semibold ${fileName ? 'text-emerald-700' : 'text-gray-700'}`}>{fileName ? 'File Terpilih' : label}</p>
      <p className="text-[11px] text-gray-400 mt-1 truncate px-2">{fileName || description}</p>
    </label>
  );
};

const RestoRegisterPage = () => {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [showPw, setShowPw] = useState(false)
  const [showCPw, setShowCPw] = useState(false)
  const [success, setSuccess] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({})
  const [isMapOpen, setIsMapOpen] = useState(false)

  const currentSchema = schemas[step]
  const { register, handleSubmit, formState: { errors }, trigger, setValue } = useForm({
    resolver: step < schemas.length ? zodResolver(currentSchema) : undefined,
    mode: 'onTouched'
  })

  const inputClass = (err) =>
    `w-full pl-10 pr-4 py-3 rounded-xl text-sm border-2 outline-none transition-all text-gray-900 placeholder-gray-400 ${err ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50 focus:border-violet-500 focus:bg-white'}`
  
  const inputNoIconClass = (err) =>
    `w-full px-4 py-3 rounded-xl text-sm border-2 outline-none transition-all text-gray-900 placeholder-gray-400 ${err ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50 focus:border-violet-500 focus:bg-white'}`

  const onNextStep = async (data) => {
    setFormData(prev => ({ ...prev, ...data }))
    if (step < schemas.length - 1) {
      setStep(s => s + 1)
    } else {
      // Final Submit
      setIsSubmitting(true)
      // Simulate API call
      setTimeout(() => {
        setIsSubmitting(false)
        setSuccess(true)
        toast.success('Pendaftaran restoran berhasil dikirim!')
        setTimeout(() => navigate('/login'), 3000)
      }, 1500)
    }
  }

  const handleNext = async (e) => {
    e.preventDefault();
    const isValid = await trigger(); // Trigger validation for current step
    if (isValid) {
      handleSubmit(onNextStep)();
    }
  }

  const stepsInfo = ['Akun', 'Restoran', 'Dokumen']

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-emerald-600 via-teal-700 to-emerald-900 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
        <div className="absolute top-1/3 -left-24 w-96 h-96 bg-emerald-400/20 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-0 w-64 h-64 bg-teal-300/20 rounded-full blur-3xl" />

        <motion.div
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0, 0, 0.2, 1] }}
          className="relative z-10 text-white max-w-sm px-8"
        >
          <Link to="/" className="flex items-center gap-2 mb-8">
            <div className="w-9 h-9 bg-white/15 rounded-xl flex items-center justify-center border border-white/20">
              <Store className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold">CariMakan Mitra</span>
          </Link>
          <h2 className="text-3xl font-black mb-3 tracking-tight">Kembangkan Bisnis Kuliner Anda</h2>
          <p className="text-emerald-100 text-sm leading-relaxed mb-8">
            Jangkau lebih banyak pelanggan dan kelola pesanan dengan mudah dalam satu aplikasi.
          </p>
          {[
            'Bebas biaya pendaftaran',
            'Sistem pencairan dana otomatis',
            'Dashboard analitik penjualan',
            'Dukungan promosi & diskon',
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3 mb-3">
              <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-3 h-3 text-white" />
              </div>
              <p className="text-sm text-emerald-100">{item}</p>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-10 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0, 0, 0.2, 1] }}
          className="w-full max-w-md"
        >
          {success ? (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-8">
              <div className="w-16 h-16 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-emerald-500" />
              </div>
              <h3 className="font-bold text-gray-900 text-xl mb-2">Pendaftaran Berhasil!</h3>
              <p className="text-gray-500 text-sm mb-6">
                Data Anda telah kami terima dan sedang dalam proses verifikasi. Kami akan menghubungi Anda melalui email dalam 1x24 jam.
              </p>
              <p className="text-gray-400 text-xs">Mengalihkan ke halaman masuk...</p>
            </motion.div>
          ) : (
            <>
              {/* Progress Stepper */}
              <div className="mb-8">
                <div className="flex justify-between relative mb-2">
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 -z-10 rounded-full" />
                  <div 
                    className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-emerald-500 -z-10 rounded-full transition-all duration-300" 
                    style={{ width: `${(step / (stepsInfo.length - 1)) * 100}%` }} 
                  />
                  {stepsInfo.map((label, idx) => (
                    <div key={idx} className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-4 border-white transition-colors duration-300 ${step >= idx ? 'bg-emerald-500 text-white' : 'bg-gray-200 text-gray-500'}`}>
                        {step > idx ? <CheckCircle className="w-4 h-4" /> : idx + 1}
                      </div>
                      <span className={`text-[10px] mt-1 font-semibold ${step >= idx ? 'text-emerald-600' : 'text-gray-400'}`}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h1 className="text-2xl font-black text-gray-900 mb-1 tracking-tight">Daftar Mitra Restoran</h1>
                <p className="text-gray-400 text-sm">Lengkapi data untuk memulai berjualan</p>
              </div>

              <form className="space-y-4">
                <AnimatePresence mode="wait">
                  {/* STEP 1: Akun Pemilik */}
                  {step === 0 && (
                    <motion.div key="step0" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                      <Field label="Nama Pemilik" error={errors.ownerName} icon={User}>
                        <input {...register('ownerName')} className={inputClass(errors.ownerName)} placeholder="Nama sesuai KTP" />
                      </Field>
                      <Field label="Email" error={errors.email} icon={Mail}>
                        <input {...register('email')} type="email" className={inputClass(errors.email)} placeholder="email@contoh.com" />
                      </Field>
                      <Field label="Nomor Telepon/WA" error={errors.phone} icon={Phone}>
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
                    </motion.div>
                  )}

                  {/* STEP 2: Data Restoran */}
                  {step === 1 && (
                    <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                      <Field label="Nama Restoran" error={errors.restoName} icon={Store}>
                        <input {...register('restoName')} className={inputClass(errors.restoName)} placeholder="Contoh: Nasi Goreng Gila" />
                      </Field>
                      <div className="grid grid-cols-2 gap-4">
                        <Field label="Kota" error={errors.city} icon={MapPin}>
                          <input {...register('city')} className={inputClass(errors.city)} placeholder="Contoh: Jakarta Selatan" />
                        </Field>
                        <Field label="Kodepos" error={errors.postalCode} icon={MapPin}>
                          <input {...register('postalCode')} className={inputClass(errors.postalCode)} placeholder="12345" />
                        </Field>
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="block text-sm font-semibold text-gray-700">Alamat Lengkap Restoran</label>
                          <button 
                            type="button" 
                            onClick={() => setIsMapOpen(true)}
                            className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 bg-emerald-50 px-2 py-1 rounded-md transition-colors"
                          >
                            <MapPin className="w-3 h-3" />
                            Gunakan GPS / Peta
                          </button>
                        </div>
                        <textarea {...register('address')} rows="3" className={inputNoIconClass(errors.address)} placeholder="Jalan, RT/RW, Patokan..." />
                        {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 3: Dokumen */}
                  {step === 2 && (
                    <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
                      <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 mb-4">
                        <p className="text-xs text-emerald-800 font-medium">Pastikan data bank dan dokumen valid untuk kelancaran pencairan dana hasil penjualan.</p>
                      </div>
                      
                      <div className="space-y-3">
                        <h3 className="text-sm font-bold text-gray-900 border-b pb-1">Informasi Bank</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <Field label="Nama Bank" error={errors.bankName} icon={CreditCard}>
                            <input {...register('bankName')} className={inputClass(errors.bankName)} placeholder="BCA / Mandiri / dll" />
                          </Field>
                          <Field label="No. Rekening" error={errors.bankAccount} icon={CreditCard}>
                            <input {...register('bankAccount')} className={inputClass(errors.bankAccount)} placeholder="1234567890" />
                          </Field>
                        </div>
                        <Field label="Nama Pemilik Rekening" error={errors.accountName} icon={User}>
                          <input {...register('accountName')} className={inputClass(errors.accountName)} placeholder="Sesuai buku tabungan" />
                        </Field>
                      </div>

                      <div className="space-y-3 mt-5">
                        <h3 className="text-sm font-bold text-gray-900 border-b pb-1">Upload Dokumen</h3>
                        <div className="grid grid-cols-2 gap-3">
                          <FileUploadField label="Foto KTP" icon={ImageIcon} description="Foto KTP pemilik jelas & terbaca" />
                          <FileUploadField label="Buku Tabungan" icon={FileText} description="Bagian depan buku tabungan" />
                        </div>
                        <FileUploadField label="Foto Depan Restoran" icon={Store} description="Tampak depan tempat usaha" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex gap-3 pt-6 mt-6 border-t border-gray-100">
                  {step > 0 && (
                    <Button type="button" onClick={() => setStep(s => s - 1)} variant="outline" className="px-5 py-3 rounded-xl flex-shrink-0">
                      <ArrowLeft className="w-5 h-5" />
                    </Button>
                  )}
                  <Button type="button" onClick={handleNext} isLoading={isSubmitting} fullWidth
                    className="rounded-xl py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm border-0 shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2"
                  >
                    {step === stepsInfo.length - 1 ? (
                      <>Kirim Pendaftaran <CheckCircle className="w-4 h-4" /></>
                    ) : (
                      <>Lanjut <ArrowRight className="w-4 h-4" /></>
                    )}
                  </Button>
                </div>
              </form>

              {step === 0 && (
                <p className="text-center text-sm text-gray-500 mt-5">
                  Sudah terdaftar sebagai mitra?{' '}
                  <Link to="/login" className="font-bold text-emerald-600 hover:text-emerald-700">Masuk</Link>
                </p>
              )}
            </>
          )}
        </motion.div>
      </div>

      <LocationPickerModal 
        isOpen={isMapOpen} 
        onClose={() => setIsMapOpen(false)} 
        onSelectLocation={(data) => {
          if (data.city) setValue('city', data.city, { shouldValidate: true });
          if (data.postalCode) setValue('postalCode', data.postalCode, { shouldValidate: true });
          if (data.address) setValue('address', data.address, { shouldValidate: true });
          toast.success('Alamat berhasil diambil dari peta!');
        }} 
      />
    </div>
  )
}

export default RestoRegisterPage
