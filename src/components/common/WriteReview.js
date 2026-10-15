import { Star, UploadCloud } from 'lucide-react';
import { useState } from 'react';

export default function WriteReview() {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  return (
    <div className="bg-white dark:bg-[#14223A] rounded-2xl shadow-lg border border-slate-100 dark:border-white/5 p-6 max-w-[600px] w-full">
      <h3 className="text-xl font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-6">Write a Review</h3>

      <div className="mb-6">
        <label className="block text-xs font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-2">Your Rating</label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star)}
              className="focus:outline-none"
            >
              <Star 
                className={`size-6 ${star <= (hoverRating || rating) ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`} 
              />
            </button>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-xs font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-2">Review Title</label>
        <input 
          type="text" 
          placeholder="Excellent Experience" 
          className="w-full px-4 py-3 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00] placeholder-slate-400 text-[#1D293D] dark:text-[#F5F7F6]"
        />
      </div>

      <div className="mb-6">
        <label className="block text-xs font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-2">Your Review</label>
        <textarea 
          rows="4"
          placeholder="Share your experience with this vendor/agent/builder" 
          className="w-full px-4 py-3 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00] placeholder-slate-400 resize-none text-[#1D293D] dark:text-[#F5F7F6]"
        ></textarea>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-xs font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-2">Name</label>
          <input 
            type="text" 
            placeholder="Enter Name" 
            className="w-full px-4 py-3 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00] placeholder-slate-400 text-[#1D293D] dark:text-[#F5F7F6]"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-2">Email</label>
          <input 
            type="email" 
            placeholder="Enter Email" 
            className="w-full px-4 py-3 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00] placeholder-slate-400 text-[#1D293D] dark:text-[#F5F7F6]"
          />
        </div>
      </div>

      <div className="mb-8">
        <div className="w-full py-8 border-2 border-dashed border-slate-200 dark:border-white/5 rounded-xl flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 dark:bg-[#14223A]/50 hover:border-[#0E9B00]/30 transition-colors cursor-pointer">
          <UploadCloud size={24} className="mb-2" />
          <span className="text-xs font-bold text-[#626A78] dark:text-[#B4BFBA]">Upload Photos (Optional)</span>
        </div>
      </div>

      <button className="w-full py-3.5 bg-white dark:bg-[#14223A] border-2 border-[#0E9B00] text-[#0E9B00] font-bold text-sm rounded-xl hover:bg-[#0E9B00] hover:text-white transition-colors">
        Submit Review
      </button>
    </div>
  );
}
