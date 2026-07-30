import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Star, Quote, ShieldCheck } from 'lucide-react';
import { CUSTOMER_REVIEWS } from '../../data/mockVehicles';

export interface ReviewCarouselProps {
  reviews?: typeof CUSTOMER_REVIEWS;
  className?: string;
}

export const ReviewCarousel: React.FC<ReviewCarouselProps> = ({
  reviews = CUSTOMER_REVIEWS,
  className = '',
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % reviews.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  const current = reviews[currentIndex];

  return (
    <div className={`bg-slate-900 text-white rounded-3xl p-8 md:p-12 relative overflow-hidden border border-slate-800 shadow-2xl ${className}`}>
      {/* Background Decorative Graphic */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-3xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-amber-400 text-xs font-bold">
          <Quote className="w-3.5 h-3.5" />
          <span>VERIFIED CLIENT REVIEWS</span>
        </div>

        {/* Testimonial Quote */}
        <div className="min-h-[140px] flex flex-col justify-center">
          <p className="text-base md:text-xl font-medium text-slate-100 leading-relaxed italic">
            "{current.comment}"
          </p>
        </div>

        {/* Rating Stars */}
        <div className="flex items-center justify-center gap-1">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
          ))}
        </div>

        {/* Customer Detail */}
        <div className="flex items-center justify-center gap-3 pt-2">
          <img
            src={current.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
            alt={current.author}
            className="w-12 h-12 rounded-full object-cover ring-2 ring-blue-500"
          />
          <div className="text-left">
            <div className="flex items-center gap-1.5">
              <h4 className="text-sm font-bold text-white">{current.author}</h4>
              <span className="inline-flex items-center gap-0.5 text-[10px] bg-emerald-500/20 text-emerald-400 font-bold px-1.5 py-0.5 rounded border border-emerald-500/30">
                <ShieldCheck className="w-3 h-3" /> Verified
              </span>
            </div>
            <p className="text-xs text-slate-400">{current.role}</p>
            <p className="text-[11px] text-blue-400 font-medium">Rented: {current.vehicleTitle}</p>
          </div>
        </div>

        {/* Controls & Indicator Dots */}
        <div className="flex items-center justify-between pt-6 border-t border-slate-800">
          <div className="flex gap-1.5">
            {reviews.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                  currentIndex === idx ? 'bg-blue-500 w-8' : 'bg-slate-700 hover:bg-slate-500'
                }`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer border border-slate-700"
              aria-label="Previous review"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNext}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer border border-slate-700"
              aria-label="Next review"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
