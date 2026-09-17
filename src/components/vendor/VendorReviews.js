import React from 'react';
import { FiStar, FiChevronLeft, FiChevronRight, FiX } from 'react-icons/fi';

export default function VendorReviews({ reviews, vendor, user, onWriteReview, onViewAll }) {
  const scrollRef = React.useRef(null);

  const scrollLeft = () => {
    if (scrollRef.current) scrollRef.current.scrollBy({ left: -320, behavior: 'smooth' });
  };

  const scrollRight = () => {
    if (scrollRef.current) scrollRef.current.scrollBy({ left: 320, behavior: 'smooth' });
  };

  return (
    <div className="w-full relative mb-8">
      <div className="flex justify-between items-end mb-6">
        <h2 className="text-xl font-bold text-[#1D293D] dark:text-white">Customer Reviews</h2>
        <div className="flex items-center gap-4">
          {reviews.length > 0 && (
            <button onClick={onViewAll} className="text-[13px] font-bold text-[#0E9B00] hover:underline">View All Reviews</button>
          )}
        </div>
      </div>

      {reviews.length > 0 ? (
        <div className="relative pb-4 group">
          <button onClick={scrollLeft} className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-center text-slate-400 hover:text-[#0E9B00] hover:border-[#0E9B00] z-10 -ml-3">
            <FiChevronLeft size={20} />
          </button>

          <div ref={scrollRef} className="flex gap-6 overflow-x-auto scrollbar-hide pb-2 snap-x px-4">
            {reviews.map((review, i) => (
              <div key={i} className="flex-1 min-w-[300px] snap-center border border-slate-200 dark:border-slate-800 rounded-2xl p-6 bg-white dark:bg-slate-900">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-sm">
                      {review.user?.name?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="font-bold text-[#1D293D] dark:text-white text-sm">{review.user?.name || 'User'}</p>
                      <p className="text-[10px] text-[#626A78] dark:text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 text-[#FF9900]">
                    {[...Array(5)].map((_, idx) => (
                      <FiStar key={idx} className={idx < review.rating ? 'fill-[#FF9900]' : 'text-slate-200 dark:text-slate-700'} size={14} />
                    ))}
                  </div>
                </div>
                <p className="text-[13px] text-[#4B566B] dark:text-slate-400 leading-relaxed line-clamp-3">"{review.comment}"</p>
              </div>
            ))}
          </div>

          <button onClick={scrollRight} className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0E9B00] text-white shadow-sm flex items-center justify-center hover:bg-[#0F7715] z-10 -mr-3">
            <FiChevronRight size={20} />
          </button>
        </div>
      ) : (
        <div className="text-center py-8 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 mb-6">
          <p className="text-sm text-slate-500 dark:text-slate-400">No reviews yet for this vendor.</p>
        </div>
      )}

      {user?.role !== 'admin' && (
        <div className="mt-6">
          <button onClick={onWriteReview} className="px-6 py-2.5 bg-white dark:bg-slate-900 border border-[#0E9B00] text-[#0E9B00] text-[13px] font-bold rounded-full hover:bg-[#ECFCE6] transition-colors">
            Write a Review
          </button>
        </div>
      )}
    </div>
  );
}

export function AllReviewsModal({ show, onClose, reviews, vendor }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl relative" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-slate-100 dark:border-slate-800/50 flex items-center justify-between shrink-0 sticky top-0 bg-white dark:bg-slate-900 z-10">
          <div>
            <h2 className="text-xl font-bold text-[#1D293D] dark:text-white">All Customer Reviews</h2>
            <div className="flex items-center gap-2 mt-1 text-sm">
              <span className="font-bold text-[#1D293D] dark:text-white">{vendor.rating?.toFixed(1) || '4.8'}</span>
              <div className="flex gap-0.5 text-yellow-400">
                {[...Array(5)].map((_, idx) => (
                  <FiStar key={idx} className={idx < Math.round(vendor.rating || 5) ? 'fill-yellow-400' : 'text-slate-300'} size={14} />
                ))}
              </div>
              <span className="text-[#626A78] dark:text-slate-400">({reviews.length} Reviews)</span>
            </div>
          </div>
          <button className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-slate-200 transition-colors" onClick={onClose}>
            <FiX size={20} />
          </button>
        </div>

        <div className="p-6 md:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-800/50 flex-1 space-y-4">
          {reviews.map((review, i) => (
            <div key={i} className="border border-slate-200 dark:border-slate-800 rounded-xl p-6 bg-white dark:bg-slate-900 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-lg">
                    {review.user?.name?.charAt(0) || review.author?.name?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <p className="font-bold text-[#1D293D] dark:text-white">{review.user?.name || review.author?.name || 'Anonymous User'}</p>
                    <p className="text-xs text-[#626A78] dark:text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex gap-1 text-yellow-400">
                  {[...Array(5)].map((_, idx) => (
                    <FiStar key={idx} className={idx < review.rating ? 'fill-yellow-400' : 'text-slate-300'} size={14} />
                  ))}
                </div>
              </div>
              {review.title && <h4 className="font-bold text-[#1D293D] dark:text-white mb-2">{review.title}</h4>}
              <p className="text-sm text-[#4B566B] dark:text-slate-400 leading-relaxed">"{review.comment}"</p>
              {(review.pros?.length > 0 || review.cons?.length > 0) && (
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/50 flex flex-wrap gap-2">
                  {review.pros?.map((pro, idx) => <span key={`pro-${idx}`} className="px-2 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-full border border-green-100">+ {pro}</span>)}
                  {review.cons?.map((con, idx) => <span key={`con-${idx}`} className="px-2 py-1 bg-red-50 text-red-700 text-xs font-medium rounded-full border border-red-100">- {con}</span>)}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
