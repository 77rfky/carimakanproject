import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Tag, Zap, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFlashSales } from '../../hooks/useFood';

const PromoWidget = () => {
  const { data: flashSales } = useFlashSales();
  const [timeLeft, setTimeLeft] = useState('');
  
  // Cari flash sale yang sedang aktif dan belum kedaluwarsa
  const activeSale = flashSales?.find(fs => {
    return fs.status === 'active' && new Date(fs.end_time) > new Date();
  });

  useEffect(() => {
    if (!activeSale) return;

    const calculateTimeLeft = () => {
      const difference = new Date(activeSale.end_time) - new Date();
      if (difference > 0) {
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);
        setTimeLeft(
          `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
        );
      } else {
        setTimeLeft('');
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [activeSale]);

  if (activeSale && timeLeft) {
    return (
      <Link 
        to="/search?promo=true" 
        className="relative group flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all overflow-hidden bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-md shadow-violet-500/20 hover:shadow-lg hover:shadow-violet-500/30 hover:scale-[1.02]"
      >
        {/* Animated background glow */}
        <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out" />
        
        <Zap className="w-4 h-4 text-yellow-300 fill-yellow-300 animate-pulse" />
        
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-white/90 uppercase tracking-wide leading-none mb-0.5">
            Flash Sale
          </span>
          <div className="flex items-center gap-1 text-white font-mono text-xs font-bold leading-none">
            <Clock className="w-3 h-3 text-violet-200" />
            {timeLeft}
          </div>
        </div>
      </Link>
    );
  }

  // Fallback to normal Promo button if no flash sale is active
  return (
    <Link 
      to="/search?promo=true" 
      className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-gray-600 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-all"
    >
      <Tag className="w-3.5 h-3.5" />
      Promo
    </Link>
  );
};

export default PromoWidget;
