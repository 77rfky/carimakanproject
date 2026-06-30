import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, ArrowLeft } from 'lucide-react'
import { useFavorites } from '../../hooks/useFavorites'
import { useCart } from '../../hooks/useCart'
import FoodCard from '../../components/common/FoodCard'

const FavoritesPage = () => {
  const navigate = useNavigate()
  const { favorites, isPending } = useFavorites()
  const { addToCart } = useCart()

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)}
          className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
          <Heart className="w-5 h-5 text-red-500 fill-red-500" />
        </div>
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Favorit Saya</h1>
          <p className="text-sm text-gray-400">Makanan yang kamu simpan</p>
        </div>
      </div>

      {isPending ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
        </div>
      ) : !favorites.length ? (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-5">
            <Heart className="w-8 h-8 text-gray-300" />
          </div>
          <p className="font-bold text-gray-700 text-lg mb-1">Belum ada favorit</p>
          <p className="text-gray-400 text-sm mb-6">Tandai makanan kesukaanmu agar mudah dicari</p>
          <Link to="/search" className="bg-violet-600 text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-violet-700 transition-colors">
            Cari Makanan
          </Link>
        </motion.div>
      ) : (
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5"
          variants={{ visible: { transition: { staggerChildren: 0.04 } }, hidden: {} }}
          initial="hidden" animate="visible"
        >
          {favorites.map((fav, i) => (
            <motion.div key={fav.id || fav.food?.id} variants={{ hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0, transition: { duration: 0.25 } } }}>
              <FoodCard food={fav.food} onAddToCart={(f) => { addToCart({ food_id: f.id, quantity: 1 }); return false }} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  )
}

export default FavoritesPage
