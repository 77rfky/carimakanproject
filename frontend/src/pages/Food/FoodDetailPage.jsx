import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Star, ShoppingBag, Plus, Minus, Heart, Store, Clock, TrendingUp, Package, ChevronRight } from 'lucide-react'
import { useFoodDetail } from '../../hooks/useFood'
import { useCart } from '../../hooks/useCart'
import Button from '../../components/common/Button'

const FoodDetailPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')
  const [isFav, setIsFav] = useState(false)
  const [imgErr, setImgErr] = useState(false)

  const { data: food, isPending } = useFoodDetail(id)
  const { addToCart, isAddingToCart } = useCart()

  const fmt = (n) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(n)
  const price = food?.promo_price || food?.price || 0
  const discount = food?.promo_price ? Math.round(((food.price - food.promo_price) / food.price) * 100) : 0

  const imgSrc = food?.image
    ? (food.image.startsWith('http') ? food.image : `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/uploads/${food.image}`)
    : null

  const handleAdd = () => {
    addToCart({ food_id: food.id, quantity: qty, notes: note })
    navigate(-1)
  }

  if (isPending) return (
    <div className="max-w-4xl mx-auto animate-pulse">
      <div className="h-80 bg-gray-100 rounded-3xl mb-6" />
      <div className="h-8 bg-gray-100 rounded-xl w-1/2 mb-3" />
      <div className="h-4 bg-gray-100 rounded w-1/3" />
    </div>
  )

  if (!food) return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
        <Package className="w-8 h-8 text-gray-300" />
      </div>
      <p className="font-bold text-gray-700 text-lg mb-2">Menu tidak ditemukan</p>
      <Link to="/" className="text-violet-600 text-sm font-semibold hover:underline">Kembali ke Beranda</Link>
    </div>
  )

  return (
    <div className="max-w-4xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-5">
        <Link to="/" className="hover:text-violet-600 transition-colors">Beranda</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        {food.restaurant && (
          <>
            <Link to={`/restaurant/${food.restaurant.id}`} className="hover:text-violet-600 transition-colors">{food.restaurant.name}</Link>
            <ChevronRight className="w-3.5 h-3.5" />
          </>
        )}
        <span className="text-gray-700 font-medium">{food.name}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8">
        {/* Left — Image + Info */}
        <div>
          {/* Image */}
          <div className="relative w-full aspect-[16/9] bg-gray-100 rounded-2xl overflow-hidden mb-6 group">
            {imgSrc && !imgErr ? (
              <img
                src={imgSrc} alt={food.name}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                onError={() => setImgErr(true)}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-violet-50 to-indigo-100 flex flex-col items-center justify-center">
                <Package className="w-16 h-16 text-violet-200 mb-2" />
                <p className="text-violet-300 text-sm font-medium">{food.name}</p>
              </div>
            )}

            {/* Back button */}
            <button onClick={() => navigate(-1)}
              className="absolute top-4 left-4 w-9 h-9 bg-white/90 backdrop-blur rounded-xl flex items-center justify-center text-gray-700 hover:bg-white transition-all shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            {/* Fav button */}
            <button onClick={() => setIsFav(!isFav)}
              className="absolute top-4 right-4 w-9 h-9 bg-white/90 backdrop-blur rounded-xl flex items-center justify-center transition-all shadow-sm hover:bg-white"
            >
              <Heart className={`w-4 h-4 transition-colors ${isFav ? 'fill-red-500 text-red-500' : 'text-gray-500'}`} />
            </button>

            {/* Discount badge */}
            {food.promo_price && (
              <div className="absolute bottom-4 left-4 bg-red-500 text-white text-xs font-black px-3 py-1 rounded-lg shadow">
                Hemat {discount}% · {fmt(food.price - food.promo_price)}
              </div>
            )}
          </div>

          {/* Title + Meta */}
          <div className="mb-5">
            <div className="flex items-start justify-between gap-4 mb-2">
              <h1 className="text-2xl font-black text-gray-900 tracking-tight leading-tight">{food.name}</h1>
              {food.is_featured && (
                <div className="flex items-center gap-1.5 bg-orange-50 text-orange-600 text-xs font-bold px-2.5 py-1 rounded-lg flex-shrink-0 border border-orange-100">
                  <TrendingUp className="w-3.5 h-3.5" /> Populer
                </div>
              )}
            </div>

            {/* Stats row */}
            <div className="flex items-center gap-4">
              {food.rating_average > 0 && (
                <div className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-bold text-gray-900">{Number(food.rating_average).toFixed(1)}</span>
                  <span className="text-sm text-gray-400">({food.total_reviews} ulasan)</span>
                </div>
              )}
              {food.total_sold > 0 && (
                <div className="flex items-center gap-1.5 text-sm text-gray-400">
                  <ShoppingBag className="w-4 h-4" />
                  {food.total_sold.toLocaleString('id-ID')} terjual
                </div>
              )}
              {!food.is_available && (
                <span className="bg-red-50 text-red-500 text-xs font-bold px-2.5 py-1 rounded-lg border border-red-100">Stok Habis</span>
              )}
            </div>
          </div>

          {/* Restaurant card */}
          {food.restaurant && (
            <Link to={`/restaurant/${food.restaurant.id}`}
              className="flex items-center gap-3.5 p-4 bg-white rounded-2xl border border-gray-100 hover:border-violet-200 hover:shadow-sm transition-all mb-5"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}
            >
              <div className="w-10 h-10 bg-violet-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <Store className="w-5 h-5 text-violet-600" />
              </div>
              <div className="flex-1">
                <p className="text-[11px] text-gray-400 font-medium">Dari restoran</p>
                <p className="text-sm font-bold text-gray-900">{food.restaurant.name}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-300" />
            </Link>
          )}

          {/* Description */}
          {food.description && (
            <div className="mb-5">
              <h2 className="text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Deskripsi</h2>
              <p className="text-sm text-gray-500 leading-relaxed whitespace-pre-line">{food.description}</p>
            </div>
          )}

          {/* Ingredients */}
          {food.ingredients && (
            <div className="mb-5">
              <h2 className="text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Komposisi Bahan</h2>
              <div className="bg-white rounded-xl border border-gray-100 p-4">
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                  {(() => {
                    try {
                      const ings = JSON.parse(food.ingredients);
                      return ings.map((ing, idx) => (
                        <li key={idx} className="flex items-center justify-between text-sm py-1.5 border-b border-gray-50 last:border-0">
                          <span className="font-medium text-gray-700">{ing.name}</span>
                          <span className="text-gray-400 text-xs text-right ml-2">{ing.measure}</span>
                        </li>
                      ));
                    } catch (e) {
                      return <li className="text-sm text-gray-500">Data bahan tidak tersedia</li>;
                    }
                  })()}
                </ul>
              </div>
            </div>
          )}

          {/* Recipe Video */}
          {food.recipe_video && (
            <div className="mb-6">
              <h2 className="text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Video Tutorial Resep</h2>
              <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-sm bg-gray-100 border border-gray-200">
                <iframe
                  src={food.recipe_video}
                  className="absolute top-0 left-0 w-full h-full"
                  title="Recipe Video"
                  allowFullScreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                />
              </div>
            </div>
          )}

          {/* Reviews */}
          {food.reviews && food.reviews.length > 0 && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Ulasan Pembeli</h2>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-full border border-amber-100">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="text-sm font-bold text-amber-700">{food.rating_average}</span>
                  <span className="text-xs text-amber-600/80">({food.total_reviews})</span>
                </div>
              </div>
              <div className="space-y-3">
                {food.reviews.map(review => (
                  <div key={review.id} className="bg-white border border-gray-100 rounded-2xl p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center text-violet-600 font-bold text-xs uppercase">
                          {review.user?.name?.charAt(0) || '?'}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900 leading-none">{review.user?.name || 'Anonim'}</p>
                          <p className="text-xs text-gray-400 mt-1">{new Date(review.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map(star => (
                          <Star key={star} className={`w-3.5 h-3.5 ${star <= review.rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-100 text-gray-200'}`} />
                        ))}
                      </div>
                    </div>
                    {review.comment && (
                      <p className="text-sm text-gray-600 mt-3 leading-relaxed bg-gray-50/50 p-3 rounded-xl">{review.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div>
            <h2 className="text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Catatan untuk Dapur</h2>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              className="w-full px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl text-sm resize-none outline-none focus:border-violet-400 focus:bg-white transition-all"
              placeholder="Contoh: tidak pakai bawang, level pedas 2, dll..."
            />
          </div>
        </div>

        {/* Right — Order Panel (sticky) */}
        <div>
          <div className="sticky top-24">
            <div className="bg-white rounded-2xl border border-gray-100 p-5" style={{ boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
              {/* Price */}
              <div className="mb-5">
                {food.promo_price ? (
                  <>
                    <p className="text-sm text-gray-400 line-through">{fmt(food.price)}</p>
                    <p className="text-3xl font-black text-gray-900 tracking-tight">{fmt(food.promo_price)}</p>
                  </>
                ) : (
                  <p className="text-3xl font-black text-gray-900 tracking-tight">{fmt(food.price)}</p>
                )}
                <p className="text-sm text-gray-400 mt-1">per porsi</p>
              </div>

              {/* Quantity */}
              <div className="mb-5">
                <p className="text-sm font-bold text-gray-700 mb-3">Jumlah</p>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setQty(Math.max(1, qty - 1))}
                    className="w-10 h-10 rounded-xl border-2 border-gray-200 flex items-center justify-center text-gray-600 hover:border-violet-400 hover:text-violet-600 transition-all"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-xl font-black text-gray-900 w-8 text-center">{qty}</span>
                  <button
                    onClick={() => setQty(qty + 1)}
                    disabled={!food.is_available}
                    className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center text-white hover:bg-violet-700 transition-colors disabled:opacity-40 disabled:pointer-events-none"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-between items-center py-3.5 border-t border-gray-100 mb-4">
                <span className="text-sm text-gray-500">Total</span>
                <span className="text-xl font-black text-violet-700">{fmt(price * qty)}</span>
              </div>

              {/* Add to Cart */}
              <Button
                onClick={handleAdd}
                isLoading={isAddingToCart}
                disabled={!food.is_available}
                className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl py-3.5 border-0 text-sm shadow-lg shadow-violet-500/20 disabled:opacity-50"
              >
                {food.is_available ? 'Tambahkan ke Keranjang' : 'Stok Habis'}
              </Button>

              {food.is_available && (
                <p className="text-center text-xs text-gray-400 mt-3 flex items-center justify-center gap-1">
                  <Clock className="w-3 h-3" /> Estimasi siap 15–25 menit
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FoodDetailPage
