import { motion } from 'framer-motion'
import { Star, MessageSquare, Search, Filter } from 'lucide-react'

const THEME = { primary: '#059669', light: '#d1fae5', bg: '#f0fdf4', text: '#065f46' }

const mockReviews = [
  { id: 1, user: 'Budi Santoso', rating: 5, date: '30 Jun 2026', food: 'Nasi Goreng Spesial', comment: 'Rasa mantap, porsi kuli! Recommended banget buat makan siang.' },
  { id: 2, user: 'Dewi Pratiwi', rating: 4, date: '29 Jun 2026', food: 'Mie Ayam Pangsit', comment: 'Enak sih, tapi sambalnya kurang nendang hari ini. Tolong ditingkatkan ya.' },
  { id: 3, user: 'Ahmad M.', rating: 5, date: '28 Jun 2026', food: 'Es Teh Manis', comment: 'Seger parah, manisnya pas!' },
  { id: 4, user: 'Siti N.', rating: 3, date: '27 Jun 2026', food: 'Ayam Bakar Madu', comment: 'Ayamnya agak keras sedikit, mungkin overcooked. Bumbunya enak.' },
]

const RestoReviewsPage = () => {
  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Star className="text-emerald-600" />
            Ulasan Pelanggan
          </h1>
          <p className="text-sm text-gray-500 mt-1">Dengarkan apa kata pelanggan tentang hidangan Anda.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari ulasan..."
              className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-emerald-500 transition-colors w-48 focus:w-64"
            />
          </div>
          <button className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-xl transition-colors shadow-sm">
            <Filter className="w-4 h-4" /> Filter
          </button>
        </motion.div>
      </div>

      {/* Stats Summary */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-8 flex flex-col md:flex-row items-center gap-8 lg:gap-16">
        <div className="flex flex-col items-center text-center">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-2">Total Rating</p>
          <div className="flex items-center gap-3">
            <span className="text-5xl font-black text-gray-900 tracking-tighter">4.6</span>
            <div className="flex flex-col items-start gap-1">
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-5 h-5 fill-current" />)}
              </div>
              <span className="text-xs font-semibold text-gray-400">Dari 1.284 ulasan</span>
            </div>
          </div>
        </div>

        <div className="flex-1 w-full space-y-2">
          {[
            { stars: 5, pct: 75, color: 'bg-emerald-500' },
            { stars: 4, pct: 15, color: 'bg-emerald-400' },
            { stars: 3, pct: 5, color: 'bg-amber-400' },
            { stars: 2, pct: 3, color: 'bg-orange-400' },
            { stars: 1, pct: 2, color: 'bg-red-500' },
          ].map(row => (
            <div key={row.stars} className="flex items-center gap-3 text-sm">
              <span className="font-bold text-gray-600 w-4">{row.stars}</span>
              <Star className="w-3.5 h-3.5 text-gray-300 fill-current" />
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${row.pct}%` }} transition={{ duration: 1 }} className={`h-full ${row.color} rounded-full`} />
              </div>
              <span className="w-8 text-right text-xs font-semibold text-gray-400">{row.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-4">
        {mockReviews.map((review, i) => (
          <motion.div
            key={review.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-5"
          >
            <div className="flex-shrink-0 w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-black text-lg">
              {review.user.charAt(0)}
            </div>
            
            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <h3 className="font-bold text-gray-900">{review.user}</h3>
                <span className="text-xs font-semibold text-gray-400">{review.date}</span>
              </div>
              
              <div className="flex items-center gap-3 mb-3">
                <div className="flex text-amber-400 gap-0.5">
                  {[1, 2, 3, 4, 5].map(s => (
                    <Star key={s} className={`w-3.5 h-3.5 ${s <= review.rating ? 'fill-current' : 'text-gray-200 fill-gray-100'}`} />
                  ))}
                </div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                  {review.food}
                </span>
              </div>

              {review.comment && (
                <div className="bg-gray-50/70 p-3.5 rounded-xl border border-gray-100">
                  <p className="text-sm text-gray-600 leading-relaxed flex gap-2">
                    <MessageSquare className="w-4 h-4 text-gray-300 mt-0.5 flex-shrink-0" />
                    {review.comment}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default RestoReviewsPage
