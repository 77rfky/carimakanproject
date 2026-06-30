import { useState, useCallback, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Search, ArrowRight, Star, Flame, Zap,
  TrendingUp, Clock, Award, BarChart2, Utensils
} from 'lucide-react'
import { useCategories, usePopularFoods, useFlashSales, useFoods } from '../../hooks/useFood'
import { useCart } from '../../hooks/useCart'
import FoodCard from '../../components/common/FoodCard'
import { FoodCardSkeleton } from '../../components/common/Skeleton'
import { Hero3D } from '../../components/common/Hero3D'

// ─── Countdown ───────────────────────────────────────────────────────────────
const Countdown = ({ endDate }) => {
  const [t, setT] = useState({ h: '00', m: '00', s: '00' })
  useEffect(() => {
    const calc = () => {
      const diff = new Date(endDate) - Date.now()
      if (diff <= 0) return setT({ h: '00', m: '00', s: '00' })
      setT({
        h: String(Math.floor(diff / 3600000)).padStart(2, '0'),
        m: String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0'),
        s: String(Math.floor((diff % 60000) / 1000)).padStart(2, '0'),
      })
    }
    calc(); const id = setInterval(calc, 1000); return () => clearInterval(id)
  }, [endDate])
  const Box = ({ v }) => (
    <span className="font-mono text-xs font-bold px-2 py-1 rounded-md tabular-nums"
      style={{ background: 'rgba(0,0,0,0.3)', color: 'white', backdropFilter: 'blur(8px)' }}>
      {v}
    </span>
  )
  return (
    <div className="flex items-center gap-1">
      <Box v={t.h} /><span className="text-white/50 text-xs font-bold">:</span>
      <Box v={t.m} /><span className="text-white/50 text-xs font-bold">:</span>
      <Box v={t.s} />
    </div>
  )
}

// ─── Section Header ───────────────────────────────────────────────────────────
const SectionHeader = ({ icon: Icon, title, subtitle, linkTo, accent = false }) => (
  <motion.div
    initial={{ opacity: 0, x: -20 }}
    whileInView={{ opacity: 1, x: 0 }}
    viewport={{ once: true, margin: '-60px' }}
    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    className="flex items-end justify-between mb-5"
  >
    <div>
      <div className="flex items-center gap-2 mb-0.5">
        <Icon className={`w-4.5 h-4.5 ${accent ? 'text-orange-400' : 'text-violet-400'}`} />
        <h2 className="text-[17px] font-bold text-white tracking-tight">{title}</h2>
      </div>
      {subtitle && <p className="text-sm text-gray-400 pl-6">{subtitle}</p>}
    </div>
    {linkTo && (
      <motion.div whileHover={{ x: 3 }}>
        <Link to={linkTo} className="flex items-center gap-1.5 text-sm font-semibold text-violet-400 hover:text-violet-300 transition-colors">
          Lihat semua <ArrowRight className="w-4 h-4" />
        </Link>
      </motion.div>
    )}
  </motion.div>
)

// ─── Category Grid ────────────────────────────────────────────────────────────
const CategoryGrid = ({ categories }) => {
  const navigate = useNavigate()

  return (
    <motion.section
      className="mb-8"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <SectionHeader icon={BarChart2} title="Kategori" subtitle="Temukan menu berdasarkan jenis makanan" />
      <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-10 gap-2">
        {/* All */}
        <motion.button
          whileHover={{ y: -3, scale: 1.04 }} whileTap={{ scale: 0.93 }}
          onClick={() => navigate('/search')}
          className="flex flex-col items-center gap-2 p-3 rounded-xl transition-all"
          style={{ background: 'rgba(124,58,237,0.12)', border: '1.5px solid rgba(124,58,237,0.35)', backdropFilter: 'blur(10px)' }}
        >
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-violet-600">
            <Utensils className="w-4 h-4 text-white" />
          </div>
          <span className="text-[11px] font-semibold leading-none text-violet-700">Semua</span>
        </motion.button>

        {categories?.slice(0, 9).map((cat, i) => (
          <motion.button
            key={cat.id}
            whileHover={{ y: -3, scale: 1.04 }} whileTap={{ scale: 0.93 }}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.06, duration: 0.35 }}
            onClick={() => navigate(`/search?category_id=${cat.id}`)}
            className="flex flex-col items-center gap-2 p-3 rounded-xl transition-all"
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(12px)' }}
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.1)' }}>
              <Utensils className="w-4 h-4 text-white" />
            </div>
            <span className="text-[11px] font-semibold leading-none text-center text-white">{cat.name}</span>
          </motion.button>
        ))}
      </div>
    </motion.section>
  )
}

// ─── Promo & Flash Sale ────────────────────────────────────────────────────────
const PromoSection = () => {
  const { data: flashSales } = useFlashSales()
  const { data: promoFoods } = useFoods({ has_promo: 'true', limit: 6 })
  const { addToCart } = useCart()

  const activeSale = flashSales?.[0]
  const flashSaleItems = activeSale?.items?.map(i => ({ ...i.food, promo_price: i.flash_price })) || []
  const regularPromoItems = promoFoods?.data || []
  const allPromos = [...flashSaleItems]
  regularPromoItems.forEach(food => { if (!allPromos.find(p => p.id === food.id)) allPromos.push(food) })
  const displayItems = allPromos.slice(0, 6)
  if (!displayItems.length) return null

  return (
    <motion.section
      className="mb-10"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex flex-col md:flex-row gap-6 mb-6">
        {/* Banner Card */}
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="md:w-1/3 flex-shrink-0 relative overflow-hidden rounded-3xl p-6 lg:p-8 flex flex-col justify-center items-start"
          style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 60%, #a21caf 100%)' }}
        >
          <div className="absolute -bottom-16 -right-16 w-64 h-64 rounded-full" style={{ background: 'rgba(255,255,255,0.07)', filter: 'blur(40px)' }} />
          <div className="relative z-10 w-full">
            <div className="inline-flex items-center gap-2 text-white text-xs font-bold px-3 py-1.5 rounded-xl mb-4"
              style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)' }}>
              <Zap className="w-4 h-4 text-yellow-300 fill-yellow-300" />
              FLASH SALE
            </div>
            <h2 className="text-3xl font-black text-white mb-2 leading-tight">Diskon s/d 50%</h2>
            <p className="text-indigo-100 text-sm mb-6">Penawaran terbatas hari ini</p>
            {activeSale && (
              <div className="mb-6 inline-block rounded-xl p-2"
                style={{ background: 'rgba(0,0,0,0.2)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                <Countdown endDate={activeSale.end_date} />
              </div>
            )}
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}>
              <Link to="/search?promo=true"
                className="inline-block w-full text-center text-white font-bold py-3 px-6 rounded-xl transition-all"
                style={{ background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.3)' }}>
                Lihat Promo
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Items */}
        <div className="md:w-2/3 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {displayItems.slice(0, 4).map((food, i) => (
            <motion.div key={food.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
              <FoodCard food={food} onAddToCart={(f) => { addToCart({ food_id: f.id, quantity: 1 }); return false }} />
            </motion.div>
          ))}
        </div>
      </div>
    </motion.section>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────
const HomePage = () => {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const { data: categories } = useCategories()
  const { data: popularData, isPending } = usePopularFoods(12)
  const { addToCart } = useCart()

  const handleSearch = (e) => {
    e.preventDefault()
    if (q.trim()) navigate(`/search?q=${encodeURIComponent(q)}`)
  }

  const popularSearches = ['Nasi Goreng', 'Ayam Bakar', 'Mie Ayam', 'Bakso', 'Es Kopi']

  return (
    <div>
      <Hero3D
        onSearch={handleSearch}
        q={q}
        setQ={setQ}
        popularSearches={popularSearches}
        navigate={navigate}
      />
      <PromoSection />
      <CategoryGrid categories={categories} />

      <motion.section
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <SectionHeader icon={Flame} title="Terpopuler Sekarang" subtitle="Menu paling banyak dipesan hari ini" linkTo="/search" accent />
        {isPending ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
            {Array.from({ length: 12 }).map((_, i) => <FoodCardSkeleton key={i} />)}
          </div>
        ) : !popularData?.length ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
              style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <Utensils className="w-8 h-8 text-white/50" />
            </div>
            <p className="text-white font-semibold text-lg">Belum ada menu tersedia</p>
            <p className="text-white/60 text-sm mt-1">Restoran sedang mempersiapkan menu terbaik</p>
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5"
            variants={{ visible: { transition: { staggerChildren: 0.06 } }, hidden: {} }}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
          >
            {popularData.map((food) => (
              <motion.div
                key={food.id}
                variants={{ hidden: { opacity: 0, y: 20, scale: 0.95 }, visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } } }}
              >
                <FoodCard food={food} onAddToCart={(f) => { addToCart({ food_id: f.id, quantity: 1 }); return false }} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </motion.section>
    </div>
  )
}

export default HomePage
