import React from 'react';
import { FiX, FiStar, FiEdit2, FiTrash2, FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export function BuilderReviewModal({ show, onClose, onSubmit, reviewForm, setReviewForm, submitting, editingId, projects }) {
  if (!show) return null;
  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-[var(--rt-bg-card)] rounded-[24px] w-full max-w-md p-8 relative shadow-2xl">
        <button onClick={onClose} className="absolute top-6 right-6 text-slate-400 hover:text-[#1D293D] dark:text-[var(--rt-text-primary)]" disabled={submitting}><FiX size={24} /></button>
        <h3 className="text-2xl font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-2">{editingId ? 'Edit Review' : 'Add a Review'}</h3>
        <p className="text-[#626A78] dark:text-[var(--rt-text-secondary)] text-sm mb-6">Share your experience with this builder to help others.</p>
        <form onSubmit={onSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-2">Rating</label>
            <div className="flex gap-2">
              {[1,2,3,4,5].map(star => (
                <FiStar
                  key={star} size={24}
                  className={`cursor-pointer transition-colors ${reviewForm.rating >= star ? 'text-[#F1B105] fill-[#F1B105]' : 'text-slate-300 hover:text-[#F1B105]'}`}
                  onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                />
              ))}
            </div>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-2">Project Name <span className="text-red-500">*</span></label>
            <select className="w-full border border-slate-200 rounded-[12px] p-3 text-sm focus:outline-none focus:border-[#0E9B00] appearance-none bg-white"
              value={reviewForm.project} onChange={e => setReviewForm({ ...reviewForm, project: e.target.value })} required>
              <option value="" disabled>Select a project</option>
              {projects?.map(p => <option key={p._id || p.id} value={p.name}>{p.name}</option>)}
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="mb-4">
            <label className="block text-sm font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-2">Completed Date <span className="text-red-500">*</span></label>
            <div className="flex gap-3">
              <select className="flex-1 border border-slate-200 rounded-[12px] p-3 text-sm focus:outline-none focus:border-[#0E9B00] appearance-none bg-white"
                value={reviewForm.completedMonth} onChange={e => setReviewForm({ ...reviewForm, completedMonth: e.target.value })} required>
                <option value="" disabled>Month</option>
                {months.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <select className="w-[120px] border border-slate-200 rounded-[12px] p-3 text-sm focus:outline-none focus:border-[#0E9B00] appearance-none bg-white"
                value={reviewForm.completedYear} onChange={e => setReviewForm({ ...reviewForm, completedYear: e.target.value })} required>
                <option value="" disabled>Year</option>
                {Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i).map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div className="mb-6">
            <label className="block text-sm font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-2">Your Review <span className="text-red-500">*</span></label>
            <textarea className="w-full border border-slate-200 rounded-[12px] p-4 text-sm focus:outline-none focus:border-[#0E9B00] min-h-[120px]"
              placeholder="e.g. Great experience buying a home..." value={reviewForm.comment}
              onChange={e => setReviewForm({ ...reviewForm, comment: e.target.value })} required />
          </div>
          <button type="submit" disabled={submitting} className="w-full bg-[#0E9B00] text-white font-bold py-3 rounded-full hover:bg-[#0c8500] transition-colors disabled:opacity-50">
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
        </form>
      </div>
    </div>
  );
}

export function BuilderQAModal({ show, onClose, onSubmit, qaForm, setQaForm, submitting }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-[var(--rt-bg-card)] rounded-[24px] w-full max-w-md p-8 relative shadow-2xl">
        <button onClick={onClose} className="absolute top-6 right-6 text-slate-400 hover:text-[#1D293D] dark:text-[var(--rt-text-primary)]"><FiX size={24} /></button>
        <h3 className="text-2xl font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-2">Ask a Question</h3>
        <p className="text-[#626A78] dark:text-[var(--rt-text-secondary)] text-sm mb-6">The builder or an authorized agent will reply to your question publicly.</p>
        <form onSubmit={onSubmit}>
          <div className="mb-6">
            <label className="block text-sm font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-2">Your Question</label>
            <textarea className="w-full border border-slate-200 rounded-[12px] p-4 text-sm focus:outline-none focus:border-[#0E9B00] min-h-[120px]"
              placeholder="e.g. Do you offer customization options for the interiors?" value={qaForm.question}
              onChange={e => setQaForm({ ...qaForm, question: e.target.value })} required />
          </div>
          <button type="submit" disabled={submitting} className="w-full bg-[#0E9B00] text-white font-bold py-3 rounded-full hover:bg-[#0c8500] transition-colors disabled:opacity-50">
            {submitting ? 'Submitting...' : 'Submit Question'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function BuilderReviews({ reviews, user, onAddReview, onEdit, onDelete }) {
  return (
    <div>
      <div className="flex justify-between items-end mb-6">
        <h2 className="text-2xl font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)]">Customer Reviews</h2>
        <div className="flex items-center gap-4">
          <button onClick={onAddReview} className="text-sm font-bold bg-[#0E9B00] text-white px-4 py-2 rounded-full hover:bg-[#0c8500] transition-colors">Add Review</button>
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="col-span-3 text-center py-12 bg-slate-50 dark:bg-[var(--rt-bg-card)] rounded-[16px] border border-dashed border-slate-300 dark:border-white/5">
          <p className="text-[#626A78] dark:text-[var(--rt-text-secondary)] mb-4">No reviews yet for this builder.</p>
          <button onClick={onAddReview} className="text-sm font-bold bg-[#1D293D] dark:bg-[var(--rt-text-primary)] text-white dark:text-[#1D293D] px-6 py-2 rounded-full hover:bg-slate-800 transition-colors">Be the first to review</button>
        </div>
      ) : (
        <div className="flex items-center relative">
          <button className="absolute -left-4 md:-left-6 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-200 shadow-sm flex items-center justify-center text-slate-500 hover:text-white hover:bg-[#0E9B00] z-10 transition-colors">
            <FiChevronLeft />
          </button>
          <div className="flex gap-[12px] overflow-x-auto scrollbar-hide py-4 w-full snap-x snap-mandatory px-1 md:px-0">
            {reviews.map((review, i) => (
              <div key={i} className="shrink-0 border border-[#E6E9ED] dark:border-white/5 rounded-[20px] p-[20px] bg-white dark:bg-[var(--rt-bg-input)] snap-center flex flex-col justify-between" style={{ width: '394px', maxWidth: '394px', minWidth: '394px', height: '296px' }}>
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-[#1D293D] dark:bg-[var(--rt-text-primary)] text-white dark:text-[#1D293D] flex items-center justify-center font-bold text-lg shrink-0">
                        {review.user?.name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <p className="font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] text-[16px] leading-tight mb-1">{review.user?.name || 'User'}</p>
                        <p className="text-[14px] text-[#626A78] dark:text-[var(--rt-text-secondary)] leading-tight">{review.user?.city || review.user?.locality || 'Hyderabad'}</p>
                      </div>
                    </div>
                    {user && user._id === review.user?._id && (
                      <div className="flex gap-2 text-slate-400">
                        <button onClick={() => onEdit(review)} className="hover:text-[#0E9B00] transition-colors" title="Edit Review"><FiEdit2 size={15} /></button>
                        <button onClick={() => onDelete(review._id)} className="hover:text-red-500 transition-colors" title="Delete Review"><FiTrash2 size={15} /></button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] text-[14px]">{review.rating?.toFixed(1) || '5.0'}</span>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, idx) => (
                        <FiStar key={idx} className={idx < (review.rating || 5) ? 'fill-[#F1B105] text-[#F1B105]' : 'text-slate-300'} size={16} />
                      ))}
                    </div>
                  </div>
                  <p className="text-[#4B566B] dark:text-[var(--rt-text-secondary)] leading-relaxed mb-4 line-clamp-4 text-[14px]">{review.comment || 'Great experience.'}</p>
                </div>
                <div className="flex flex-col gap-1 text-[13px]">
                  <span><span className="font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)]">Project:</span> <span className="text-[#626A78] dark:text-[var(--rt-text-secondary)]">{review.project || 'N/A'}</span></span>
                  <span><span className="font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)]">Completed:</span> <span className="text-[#626A78] dark:text-[var(--rt-text-secondary)]">{review.completedDate || 'N/A'}</span></span>
                </div>
              </div>
            ))}
          </div>
          <button className="absolute -right-4 md:-right-6 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#0E9B00] text-white shadow-sm flex items-center justify-center hover:bg-[#0F7715] z-10 transition-colors">
            <FiChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}
