'use client';
import { Star, UploadCloud } from 'lucide-react';
import { useState } from 'react';
import { createReviewSchema } from '@/validation/review.schema';
import { validatePayload } from '@/validation/validate';

export default function ReviewForm({ onSubmit }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const [formData, setFormData] = useState({
    title: '',
    review: '',
    name: '',
    email: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      rating,
      title: formData.title,
      comment: formData.review,
      reviewerName: formData.name,
      reviewerEmail: formData.email,
    };

    const validation = validatePayload(createReviewSchema, payload);
    if (!validation.success) return;

    if (onSubmit) {
      onSubmit({ ...formData, rating });
    }
  };

  return (
    <div className="bg-white dark:bg-[#14223A] rounded-xl shadow-lg border border-slate-100 dark:border-white/5 p-6 max-w-2xl mx-auto">
      <h3 className="text-xl font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-6">Write a Review</h3>

      <form onSubmit={handleSubmit} className="space-y-5">

        {/* Rating */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-2">Your Rating</label>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                className="focus:outline-none transition-colors"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
              >
                <Star 
                  size={28} 
                  className={`${(hoverRating || rating) >= star ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'}`} 
                />
              </button>
            ))}
          </div>
        </div>

        {/* Review Title */}
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Review Title</label>
          <input
            type="text"
            id="title"
            name="title"
            placeholder="Excellent Experience"
            value={formData.title}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] rounded-lg text-sm text-[#1D293D] dark:text-[#F5F7F6] focus:outline-none focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00]"
            required
          />
        </div>

        {/* Review Body */}
        <div>
          <label htmlFor="review" className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Your Review</label>
          <textarea
            id="review"
            name="review"
            rows="4"
            placeholder="Share your experience with this vendor/agent/builder"
            value={formData.review}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] rounded-lg text-sm text-[#1D293D] dark:text-[#F5F7F6] focus:outline-none focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00] resize-none"
            required
          ></textarea>
        </div>

        {/* Name and Email */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Name</label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="Enter Name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] rounded-lg text-sm text-[#1D293D] dark:text-[#F5F7F6] focus:outline-none focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00]"
              required
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Email</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Enter Email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] rounded-lg text-sm text-[#1D293D] dark:text-[#F5F7F6] focus:outline-none focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00]"
              required
            />
          </div>
        </div>

        {/* Upload Photos */}
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Upload Photos (Optional)</label>
          <div className="border-2 border-dashed border-slate-200 dark:border-white/5 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-50 dark:bg-[#14223A]/50 transition-colors">
            <UploadCloud size={32} className="text-slate-400 mb-2" />
            <p className="text-sm text-slate-500 dark:text-[#B4BFBA]"><span className="text-[#0E9B00] font-medium">Click to upload</span> or drag and drop</p>
            <p className="text-xs text-slate-400 mt-1">SVG, PNG, JPG or GIF (max. 800x400px)</p>
            <input type="file" className="hidden" multiple accept="image/*" />
          </div>
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button 
            type="submit"
            className="w-full bg-white dark:bg-[#14223A] border-2 border-[#0E9B00] text-[#0E9B00] hover:bg-[#0E9B00] hover:text-white py-3 rounded-lg text-sm font-bold uppercase tracking-wide transition-colors"
          >
            Submit Review
          </button>
        </div>

      </form>
    </div>
  );
}
