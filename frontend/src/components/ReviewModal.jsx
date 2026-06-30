import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Star, Loader2 } from 'lucide-react'
import api from '../services/api'
import { toast } from 'react-hot-toast'

const ReviewModal = ({ isOpen, onClose, item, orderId, onSuccess }) => {
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isOpen || !item) return null

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (rating === 0) {
      toast.error('Silakan pilih rating bintang terlebih dahulu')
      return
    }

    try {
      setIsSubmitting(true)
      await api.post('/reviews', {
        food_id: item.food_id,
        order_id: orderId,
        order_item_id: item.id,
        rating,
        comment
      })
      toast.success('Ulasan berhasil dikirim!')
      if (onSuccess) onSuccess(item.id)
      handleClose()
    } catch (err) {
      // If duplicate or other error
      toast.error(err.response?.data?.message || 'Gagal mengirim ulasan')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    setRating(0)
    setHoverRating(0)
    setComment('')
    onClose()
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 sm:p-0">
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={handleClose}
          className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, y: 100, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 100, scale: 0.95 }}
          className="relative w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h3 className="font-bold text-gray-900 text-lg">Beri Ulasan</h3>
            <button onClick={handleClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Item Info */}
            <div className="flex items-center gap-4 p-4 bg-violet-50/50 rounded-2xl border border-violet-100/50">
              <div className="w-14 h-14 bg-gray-200 rounded-xl overflow-hidden flex-shrink-0">
                {item.food_image ? (
                  <img src={item.food_image.startsWith('http') ? item.food_image : `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/uploads/${item.food_image}`} alt={item.food_name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gray-100" />
                )}
              </div>
              <div>
                <p className="font-bold text-gray-900 leading-tight">{item.food_name}</p>
                <p className="text-sm text-gray-500 mt-0.5">Bagaimana rasa makanannya?</p>
              </div>
            </div>

            {/* Stars */}
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(star)}
                  className="p-1 focus:outline-none transform transition-transform hover:scale-110"
                >
                  <Star 
                    className={`w-10 h-10 transition-colors ${star <= (hoverRating || rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-100 text-gray-200'}`} 
                  />
                </button>
              ))}
            </div>

            {/* Comment */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Ceritakan pengalamanmu (Opsional)</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Apakah makanannya enak? Bagaimana porsinya?"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:bg-white focus:border-violet-400 outline-none transition-all resize-none min-h-[100px]"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting || rating === 0}
              className="w-full py-3.5 bg-violet-600 hover:bg-violet-700 text-white font-bold rounded-xl text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-violet-500/20"
            >
              {isSubmitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Mengirim...</>
              ) : (
                'Kirim Ulasan'
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

export default ReviewModal
