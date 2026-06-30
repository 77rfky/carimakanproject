import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, Plus, Star, ShoppingBag } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from './Button'
import { useFavorites } from '../../hooks/useFavorites'
import { useAuth } from '../../hooks/useAuth'
import toast from 'react-hot-toast'

// ── Burst particles spawned at click position ──────────────────────────────
const COLORS = ['#a78bfa', '#f472b6', '#818cf8', '#34d399', '#fbbf24', '#60a5fa']
const GLOW_COLORS = [
  { ring: 'rgba(139,92,246,0.9)',  shadow: 'rgba(139,92,246,0.45)',  overlay: 'rgba(139,92,246,0.12)' },
  { ring: 'rgba(244,114,182,0.9)', shadow: 'rgba(244,114,182,0.45)', overlay: 'rgba(244,114,182,0.12)' },
  { ring: 'rgba(99,102,241,0.9)',  shadow: 'rgba(99,102,241,0.45)',  overlay: 'rgba(99,102,241,0.12)' },
  { ring: 'rgba(34,211,238,0.85)', shadow: 'rgba(34,211,238,0.4)',   overlay: 'rgba(34,211,238,0.1)'  },
]

const GLOW_PRESETS = [
  { border: 'rgba(139,92,246,0.85)',  shadow: '0 0 0 2.5px rgba(139,92,246,0.8), 0 0 32px 8px rgba(139,92,246,0.35)' },
  { border: 'rgba(244,114,182,0.85)', shadow: '0 0 0 2.5px rgba(244,114,182,0.8), 0 0 32px 8px rgba(244,114,182,0.35)' },
  { border: 'rgba(99,102,241,0.85)',  shadow: '0 0 0 2.5px rgba(99,102,241,0.8), 0 0 32px 8px rgba(99,102,241,0.35)'  },
  { border: 'rgba(34,211,238,0.8)',   shadow: '0 0 0 2.5px rgba(34,211,238,0.75), 0 0 32px 8px rgba(34,211,238,0.3)' },
  { border: 'rgba(251,191,36,0.8)',   shadow: '0 0 0 2.5px rgba(251,191,36,0.75), 0 0 32px 8px rgba(251,191,36,0.3)' },
]

const InnerFoodCard = ({ food, onAddToCart, className }) => {
  const { name, price, promo_price, restaurant, rating_average, total_sold, image, is_available, id } = food
  const { isFavorited, toggleFavorite } = useFavorites()
  const { isAuthenticated } = useAuth()

  const [pressed, setPressed]   = useState(false)
  const [glow, setGlow]         = useState(GLOW_COLORS[0])
  const [particles, setParticles] = useState([])

  const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n)
  const discount = promo_price ? Math.round(((price - promo_price) / price) * 100) : 0

  const imgSrc = image
    ? (image.startsWith('http') ? image : `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/uploads/${image}`)
    : null

  // ── press / release ─────────────────────────────────────────────────────
  const handlePointerDown = useCallback((e) => {
    // pick a random glow colour each press
    const g = GLOW_COLORS[Math.floor(Math.random() * GLOW_COLORS.length)]
    setGlow(g)
    setPressed(true)

    // spawn burst particles at cursor position relative to card
    const rect = e.currentTarget.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    const burst = Array.from({ length: 10 }, (_, i) => ({
      id: Date.now() + i,
      x: px,
      y: py,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      dx: (Math.random() - 0.5) * 90,
      dy: (Math.random() - 0.5) * 90,
    }))
    setParticles(prev => [...prev, ...burst])
    setTimeout(() => setParticles(prev => prev.filter(p => !burst.find(b => b.id === p.id))), 700)
  }, [])

  const handlePointerUp   = useCallback(() => { setTimeout(() => setPressed(false), 350) }, [])
  const handlePointerLeave = useCallback(() => { setPressed(false) }, [])

  // ── favorite ─────────────────────────────────────────────────────────────
  const handleToggleFavorite = (e) => {
    e.preventDefault(); e.stopPropagation()
    if (!isAuthenticated) return toast.error('Silakan masuk untuk menambahkan favorit')
    toggleFavorite(id)
  }

  const isFav = isFavorited(id)

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      className={cn(
        'rounded-2xl overflow-hidden flex flex-col h-full relative select-none',
        !is_available && 'opacity-60',
        className
      )}
      style={{
        background: 'rgba(255,255,255,0.06)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        border: '1px solid rgba(255,255,255,0.1)',
      }}
    >
      {/* ── burst particles ─────────────────────────────────────────────── */}
      {particles.map(p => (
        <motion.span
          key={p.id}
          initial={{ opacity: 1, scale: 0.4, x: p.x - 3, y: p.y - 3 }}
          animate={{ opacity: 0, scale: 1.2, x: p.x - 3 + p.dx, y: p.y - 3 + p.dy }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            width: 7, height: 7,
            borderRadius: '50%',
            background: p.color,
            pointerEvents: 'none',
            zIndex: 30,
            boxShadow: `0 0 6px 2px ${p.color}`,
          }}
        />
      ))}

      {/* ── inner radial glow overlay ────────────────────────────────────── */}
      <AnimatePresence>
        {pressed && (
          <motion.div
            key="glow-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'absolute', inset: 0,
              background: `radial-gradient(circle at 50% 40%, ${glow.overlay} 0%, transparent 75%)`,
              pointerEvents: 'none',
              zIndex: 4,
              borderRadius: 'inherit',
            }}
          />
        )}
      </AnimatePresence>

      {/* ── image ───────────────────────────────────────────────────────── */}
      <div className="relative aspect-[5/4] w-full overflow-hidden group" style={{ background: '#1e1b4b' }}>
        {imgSrc ? (
          <img
            src={imgSrc} alt={name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
            onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling?.style && (e.target.nextSibling.style.display = 'flex') }}
          />
        ) : null}

        {/* fallback */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center"
          style={{ display: imgSrc ? 'none' : 'flex', background: 'rgba(99,102,241,0.15)' }}
        >
          <ShoppingBag className="w-8 h-8 text-violet-300 mb-1" />
          <p className="text-violet-300 text-[10px] font-medium text-center px-2 leading-tight">{name}</p>
        </div>

        {/* unavailable */}
        {!is_available && (
          <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
            <span className="text-white font-bold text-xs bg-black/60 px-3 py-1.5 rounded-lg">Stok Habis</span>
          </div>
        )}

        {/* discount */}
        {promo_price && is_available && (
          <div className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-md shadow-md shadow-red-500/40">
            -{discount}%
          </div>
        )}

        {/* favourite */}
        <motion.button
          whileTap={{ scale: 0.75 }}
          onClick={handleToggleFavorite}
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center z-10 transition-colors"
          style={{ background: 'rgba(0,0,0,0.35)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)' }}
        >
          <Heart className={cn('w-3.5 h-3.5', isFav ? 'fill-red-400 text-red-400' : 'text-white/70')} />
        </motion.button>

        {/* bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-10 pointer-events-none"
          style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.4), transparent)' }} />
      </div>

      {/* ── info ────────────────────────────────────────────────────────── */}
      <div className="p-3 flex flex-col flex-grow">
        <h3 className="font-semibold text-white text-sm leading-snug line-clamp-2 mb-1">{name}</h3>
        <p className="text-[11px] text-gray-400 mb-2 line-clamp-1 font-medium">{restaurant?.name}</p>

        {(rating_average > 0 || total_sold > 0) && (
          <div className="flex items-center gap-1.5 mb-2.5">
            {rating_average > 0 && (
              <div className="flex items-center gap-0.5">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                <span className="text-[11px] font-semibold text-gray-200">{Number(rating_average).toFixed(1)}</span>
              </div>
            )}
            {total_sold > 0 && (
              <>
                {rating_average > 0 && <span className="text-gray-500 text-xs">·</span>}
                <span className="text-[11px] text-gray-400">
                  {total_sold >= 1000 ? `${(total_sold / 1000).toFixed(0)}rb+` : total_sold} terjual
                </span>
              </>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2">
          <div className="min-w-0">
            {promo_price ? (
              <>
                <p className="text-[10px] text-gray-500 line-through leading-none mb-0.5">{fmt(price)}</p>
                <p className="text-sm font-black text-red-400 leading-none">{fmt(promo_price)}</p>
              </>
            ) : (
              <p className="text-sm font-black text-white leading-none">{fmt(price)}</p>
            )}
          </div>

          <motion.button
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.82, rotate: 8 }}
            onPointerDown={(e) => e.stopPropagation()}
            disabled={!is_available}
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onAddToCart?.(food) }}
            className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center disabled:opacity-40 disabled:pointer-events-none z-10"
            style={{
              background: 'linear-gradient(135deg, #7c3aed, #6366f1)',
              boxShadow: '0 4px 14px rgba(124,58,237,0.5)',
            }}
          >
            <Plus className="w-4 h-4 text-white" />
          </motion.button>
        </div>
      </div>
    </div>
  )
}

const FoodCard = ({ food, onAddToCart, className, noLink = false }) => {
  const navigate = useNavigate()
  const [pressed, setPressed] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [glow, setGlow] = useState(GLOW_PRESETS[0])

  const down = useCallback(() => {
    setGlow(GLOW_PRESETS[Math.floor(Math.random() * GLOW_PRESETS.length)])
    setPressed(true)
  }, [])
  const up = useCallback(() => setTimeout(() => setPressed(false), 380), [])

  const content = <InnerFoodCard food={food} onAddToCart={onAddToCart} className={className} />

  return (
    <motion.div
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.97 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onPointerDown={down}
      onPointerUp={up}
      onPointerLeave={up}
      onClick={(e) => {
        // Prevent immediate navigation so the click animation can play!
        if (!noLink) {
          setTimeout(() => navigate(`/food/${food.id}`), 350)
        }
      }}
      style={{
        borderRadius: 16,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: pressed ? glow.shadow : (hovered ? glow.shadow : '0 4px 24px rgba(0,0,0,0.3)'),
        outline: pressed ? `2.5px solid ${glow.border}` : (hovered ? `1px solid ${glow.border}` : '1px solid transparent'),
        outlineOffset: 0,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        cursor: 'pointer'
      }}
    >
      {content}
    </motion.div>
  )
}

export default FoodCard
