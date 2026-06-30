import { useState, useEffect } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, SlidersHorizontal, X, ArrowLeft, ChevronDown, MapPin, Tag } from 'lucide-react'
import { useFoods, useCategories } from '../../hooks/useFood'
import { useCart } from '../../hooks/useCart'
import FoodCard from '../../components/common/FoodCard'
import { FoodCardSkeleton } from '../../components/common/Skeleton'

const sortOptions = [
  { value: 'popular', label: 'Terpopuler' },
  { value: 'rating', label: 'Rating Tertinggi' },
  { value: 'price_asc', label: 'Harga Terendah' },
  { value: 'price_desc', label: 'Harga Tertinggi' },
  { value: 'newest', label: 'Terbaru' },
]

const SearchPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const params = new URLSearchParams(location.search)
  const [query, setQuery] = useState(params.get('q') || '')
  const [activeQuery, setActiveQuery] = useState(params.get('q') || '')
  const [isPromo, setIsPromo] = useState(params.get('promo') === 'true')
  
  useEffect(() => {
    setIsPromo(params.get('promo') === 'true')
  }, [location.search])

  const [selectedCat, setSelectedCat] = useState(null)
  const [sortBy, setSortBy] = useState('popular')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [showFilter, setShowFilter] = useState(false)

  const { data: categories } = useCategories()
  const { addToCart } = useCart()
  const { data, isPending } = useFoods({
    search: activeQuery || undefined,
    category_id: selectedCat || undefined,
    sort: sortBy,
    min_price: minPrice || undefined,
    max_price: maxPrice || undefined,
    has_promo: isPromo ? 'true' : undefined,
    limit: 24,
  })
  const foods = data?.data || []

  const handleSearch = (e) => {
    e.preventDefault()
    setActiveQuery(query)
    navigate(`/search?q=${encodeURIComponent(query)}`, { replace: true })
  }

  const activeFilters = [selectedCat, sortBy !== 'popular', minPrice, maxPrice].filter(Boolean).length

  return (
    <div>
      {/* Search Header */}
      <div className="flex items-center gap-3 mb-5">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors flex-shrink-0">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text" value={query} onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-gray-200 rounded-xl text-sm outline-none focus:border-violet-500 transition-all"
            placeholder="Cari makanan atau restoran..."
          />
          {query && (
            <button type="button" onClick={() => { setQuery(''); setActiveQuery('') }} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
            </button>
          )}
        </form>
        <button
          onClick={() => setShowFilter(!showFilter)}
          className={`relative w-9 h-9 rounded-xl border-2 flex items-center justify-center transition-all flex-shrink-0 ${showFilter ? 'bg-violet-600 border-violet-600 text-white' : 'bg-white border-gray-200 text-gray-600 hover:border-violet-300'}`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          {activeFilters > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-violet-600 rounded-full text-white text-[9px] font-bold flex items-center justify-center">
              {activeFilters}
            </span>
          )}
        </button>
      </div>

      {/* Filter Panel */}
      <AnimatePresence>
        {showFilter && (
          <motion.div
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden mb-5"
          >
            <div className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Sort */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">Urutkan</label>
                  <div className="flex flex-wrap gap-1.5">
                    {sortOptions.map((o) => (
                      <button key={o.value} onClick={() => setSortBy(o.value)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${sortBy === o.value ? 'bg-violet-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Price */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">Rentang Harga (Rp)</label>
                  <div className="flex gap-2 items-center">
                    <input type="number" value={minPrice} onChange={(e) => setMinPrice(e.target.value)}
                      className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs outline-none focus:border-violet-400 transition-all"
                      placeholder="Min" />
                    <span className="text-gray-300 font-bold">–</span>
                    <input type="number" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}
                      className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-xs outline-none focus:border-violet-400 transition-all"
                      placeholder="Max" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 mb-5 scrollbar-hide">
        <button onClick={() => setSelectedCat(null)}
          className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all border-2 ${!selectedCat ? 'bg-violet-600 border-violet-600 text-white shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:border-violet-300'}`}>
          Semua
        </button>

        <button 
          onClick={() => {
            const newPromo = !isPromo;
            setIsPromo(newPromo);
            if (newPromo) {
              params.set('promo', 'true');
            } else {
              params.delete('promo');
            }
            navigate(`/search?${params.toString()}`, { replace: true });
          }}
          className={`flex flex-shrink-0 items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all border-2 ${isPromo ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 border-transparent text-white shadow-md' : 'bg-white border-gray-200 text-gray-600 hover:border-violet-300'}`}
        >
          <Tag className="w-4 h-4" />
          Promo Diskon
        </button>

        {categories?.map((cat) => (
          <button key={cat.id} onClick={() => setSelectedCat(cat.id === selectedCat ? null : cat.id)}
            className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all border-2 ${selectedCat === cat.id ? 'bg-violet-600 border-violet-600 text-white shadow-sm' : 'bg-white border-gray-200 text-gray-600 hover:border-violet-300'}`}>
            {cat.name}
          </button>
        ))}
      </div>

      {!isPending && (
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-300">
            {activeQuery
              ? <><span className="font-bold text-white">{foods.length}</span> hasil untuk "<span className="font-semibold text-violet-400">{activeQuery}</span>"</>
              : <><span className="font-bold text-white">{foods.length}</span> menu tersedia</>}
            <span className="ml-2 px-2 py-0.5 bg-green-900/30 text-green-400 rounded-md text-[10px] font-bold inline-flex items-center gap-1"><MapPin size={10} />Bandar Lampung</span>
          </p>
        </div>
      )}

      {/* Grid */}
      {isPending ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
          {Array.from({ length: 12 }).map((_, i) => <FoodCardSkeleton key={i} />)}
        </div>
      ) : foods.length > 0 ? (
        <motion.div
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5"
          variants={{ visible: { transition: { staggerChildren: 0.04 } }, hidden: {} }}
          initial="hidden" animate="visible"
        >
          {foods.map((food) => (
            <motion.div key={food.id} variants={{ hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0, transition: { duration: 0.25 } } }}>
              <FoodCard food={food} onAddToCart={(f) => { addToCart({ food_id: f.id, quantity: 1 }); return false }} />
            </motion.div>
          ))}
        </motion.div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-4">
            <Search className="w-7 h-7 text-gray-300" />
          </div>
          <p className="text-white font-bold text-lg mb-1">
            {activeQuery ? `Tidak ada hasil untuk "${activeQuery}"` : 'Mulai pencarian'}
          </p>
          <p className="text-gray-300 text-sm">
            {activeQuery ? 'Coba kata kunci lain atau ubah filter' : 'Ketik nama makanan atau restoran di atas'}
          </p>
        </div>
      )}
    </div>
  )
}

export default SearchPage
