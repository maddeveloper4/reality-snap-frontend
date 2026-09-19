import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import { reviewAPI, builderAPI, vendorAPI, agentAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiStar, FiTrash2, FiEdit2, FiAlertCircle, FiMessageSquare, FiSend, FiCornerDownRight } from 'react-icons/fi';
import WriteReviewModal from '@/components/reviews/WriteReviewModal';

export default function DashboardReviews() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // For buyers editing a review
  const [editReviewModal, setEditReviewModal] = useState({ isOpen: false, review: null });

  // For business replying to a review
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);

  const isBusiness = user?.role === 'vendor' || user?.role === 'builder' || user?.role === 'agent';
  const pageTitle = isBusiness ? 'Customer Reviews' : 'My Reviews';

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/auth/login');
    } else {
      fetchReviews();
    }
  }, [authLoading, user, router]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      let targetId = user._id;

      if (isBusiness) {
        if (user.role === 'builder') {
          const { data } = await builderAPI.getMyProfile();
          targetId = data.data?._id;
        } else if (user.role === 'vendor') {
          const { data } = await vendorAPI.getMyProfile();
          targetId = data.data?._id;
        } else if (user.role === 'agent') {
          const { data } = await agentAPI.getAll({ user: user._id });
          if (data.data && data.data.length > 0) {
            targetId = data.data[0]._id;
          }
        }
      }

      if (!targetId && isBusiness) {
         setReviews([]);
         return;
      }

      if (!isBusiness) {
        const { data } = await reviewAPI.getMyReviews();
        setReviews(data.data || []);
        setLoading(false);
        return;
      }
      
      const params = { targetType: user.role, targetId };
      const { data } = await reviewAPI.getAll(params);
      setReviews(data.data || []);
    } catch (err) {
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await reviewAPI.delete(id);
      toast.success('Review deleted');
      fetchReviews();
    } catch (err) {
      toast.error('Failed to delete review');
    }
  };

  const handleReply = async (e, reviewId) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    try {
      setSubmittingReply(true);
      await reviewAPI.reply(reviewId, { message: replyText });
      toast.success('Reply posted successfully!');
      setReplyText('');
      setReplyingTo(null);
      fetchReviews();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post reply');
    } finally {
      setSubmittingReply(false);
    }
  };

  // Calculate stats for businesses
  const averageRating = reviews.length > 0 
    ? (reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length).toFixed(1) 
    : 0;

  if (authLoading || loading) return <div className="min-h-screen bg-slate-50 dark:bg-[#14223A]/50 flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#14223A] flex flex-col">
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">
                
        <main className="flex-1 p-6 md:p-10 border-l border-slate-200 dark:border-white/5">
          <div className="max-w-5xl mx-auto">
            <div className="mb-8">
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-[#F5F7F6] mb-2">{pageTitle}</h1>
              <p className="text-slate-600 dark:text-[#B4BFBA]">
                {isBusiness ? 'Manage and monitor the feedback left by your customers.' : 'Manage all the reviews you have written on Realto.'}
              </p>
            </div>
            
            {isBusiness && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                <div className="bg-white dark:bg-[#14223A] rounded-2xl p-6 border border-slate-200 dark:border-white/5 shadow-sm flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-brand-50 flex items-center justify-center text-brand-600">
                    <FiStar size={24} className="fill-brand-600" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider">Average Rating</p>
                    <p className="text-2xl font-black text-slate-900 dark:text-[#F5F7F6]">{averageRating} <span className="text-sm font-medium text-slate-500 dark:text-[#B4BFBA]">/ 5.0</span></p>
                  </div>
                </div>
                <div className="bg-white dark:bg-[#14223A] rounded-2xl p-6 border border-slate-200 dark:border-white/5 shadow-sm flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                    <FiStar size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider">Total Reviews</p>
                    <p className="text-2xl font-black text-slate-900 dark:text-[#F5F7F6]">{reviews.length}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 p-10 text-center shadow-sm">
                  <FiAlertCircle size={40} className="mx-auto text-slate-300 mb-4" />
                  <p className="text-slate-500 dark:text-[#B4BFBA] font-medium">No reviews found.</p>
                </div>
              ) : (
                reviews.map(review => (
                  <div key={review._id} className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 p-6 shadow-sm flex flex-col md:flex-row gap-6">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold text-lg overflow-hidden shrink-0">
                            {review.user?.avatar ? (
                              <img src={review.user.avatar} alt="avatar" className="w-full h-full object-cover" />
                            ) : (
                              (review.user?.name?.[0] || review.reviewerName?.[0] || 'G').toUpperCase()
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900 dark:text-[#F5F7F6] text-sm flex items-center gap-2">
                              {review.user?.name || review.reviewerName || 'Guest User'}
                              {review.isVerifiedBuyer && (
                                <span className="bg-brand-50 text-brand-600 border border-brand-100 px-1.5 py-0.5 rounded text-[10px] font-bold uppercase">Verified Buyer</span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="flex items-center">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <FiStar 
                                    key={star} 
                                    className={`w-3.5 h-3.5 ${star <= review.rating ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-200 dark:fill-slate-700 dark:text-slate-700'}`} 
                                  />
                                ))}
                              </div>
                              <span className="text-xs font-medium text-slate-400">
                                {new Date(review.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        {!isBusiness && review.targetType && (
                           <div className="text-right">
                             <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Reviewed</span>
                             <span className="text-xs font-semibold text-brand-600 bg-brand-50 px-2 py-1 rounded-md capitalize">
                               {review.targetType}
                             </span>
                           </div>
                        )}
                      </div>
                      
                      <h3 className="font-bold text-lg text-slate-900 dark:text-[#F5F7F6] mb-2">{review.title}</h3>
                      <p className="text-slate-600 dark:text-[#B4BFBA] text-sm leading-relaxed mb-4">{review.comment}</p>
                      
                      {/* Extra Meta Info from Backend */}
                      {(review.project || review.completedDate) && (
                        <div className="flex flex-wrap gap-4 mb-4 bg-slate-50 dark:bg-[#101D33] p-3 rounded-xl border border-slate-100 dark:border-white/5">
                          {review.project && (
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Project / Context</span>
                              <span className="text-xs font-semibold text-slate-700 dark:text-[#F5F7F6] capitalize">{review.project}</span>
                            </div>
                          )}
                          {review.completedDate && (
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-0.5">Completion Date</span>
                              <span className="text-xs font-semibold text-slate-700 dark:text-[#F5F7F6]">
                                {new Date(review.completedDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className="flex flex-wrap gap-2 mb-4">
                        {review.pros?.map((pro, i) => (
                          <span key={`pro-${i}`} className="text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-full">
                            + {pro}
                          </span>
                        ))}
                        {review.cons?.map((con, i) => (
                          <span key={`con-${i}`} className="text-xs font-medium bg-rose-50 text-rose-700 border border-rose-100 px-2.5 py-1 rounded-full">
                            - {con}
                          </span>
                        ))}
                      </div>

                       {/* Reply Section (Visible to everyone if exists, but only businesses can create) */}
                      {(review.reply || isBusiness) && (
                        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/5">
                          {review.reply ? (
                            <div className="bg-[#ECFCE6]/40 rounded-xl p-4 border border-[#0E9B00]/10">
                              <div className="flex items-center gap-2 mb-2">
                                {review.reply.repliedBy?.avatar ? (
                                  <img src={review.reply.repliedBy.avatar} alt="avatar" className="w-5 h-5 rounded-full object-cover border border-[#0E9B00]/20" />
                                ) : (
                                  <FiCornerDownRight size={14} className="text-[#0E9B00]" />
                                )}
                                <span className="text-[12px] font-bold text-[#0E9B00] uppercase tracking-wide">
                                  {isBusiness ? 'Your Reply' : `Reply from ${review.reply.repliedBy?.name || 'Business'}`}
                                </span>
                                {review.reply.repliedAt && <span className="text-[11px] font-medium text-slate-400 ml-auto">{new Date(review.reply.repliedAt).toLocaleDateString()}</span>}
                              </div>
                              <p className="text-[13px] text-slate-600 dark:text-[#B4BFBA] leading-relaxed">{review.reply.message}</p>
                            </div>
                          ) : isBusiness && replyingTo === review._id ? (
                            <form onSubmit={(e) => handleReply(e, review._id)} className="mt-1">
                              <textarea
                                autoFocus
                                required
                                rows={2}
                                placeholder="Write a professional reply to this review..."
                                className="w-full px-4 py-3 bg-white dark:bg-[#14223A] border border-[#D9D9D9] dark:border-slate-600 rounded-xl text-[13px] text-[#1D293D] dark:text-[#F5F7F6] focus:outline-none focus:border-[#0E9B00] resize-none mb-3"
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                              />
                              <div className="flex items-center justify-end gap-3">
                                <button
                                  type="button"
                                  onClick={() => { setReplyingTo(null); setReplyText(''); }}
                                  className="text-[13px] font-bold text-slate-500 hover:text-slate-700 px-3 py-1.5 transition-colors"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="submit"
                                  disabled={submittingReply || !replyText.trim()}
                                  className="flex items-center gap-2 px-4 py-1.5 bg-[#0E9B00] hover:bg-green-700 text-white text-[13px] font-bold rounded-lg transition-colors disabled:opacity-50"
                                >
                                  {submittingReply ? <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <FiSend size={13} />}
                                  Post Reply
                                </button>
                              </div>
                            </form>
                          ) : isBusiness && !review.reply ? (
                            <button
                              onClick={() => { setReplyingTo(review._id); setReplyText(''); }}
                              className="flex items-center gap-2 text-[13px] font-bold text-[#0E9B00] hover:underline transition-colors"
                            >
                              <FiMessageSquare size={14} /> Reply to this review
                            </button>
                          ) : null}
                        </div>
                      )}

                      {/* Action buttons (only buyers can edit/delete their own reviews here) */}
                     {!isBusiness && (
                        <div className="flex md:flex-col gap-2 shrink-0 md:border-l md:border-slate-100 dark:md:border-slate-700 md:pl-6">
                          <button 
                            onClick={() => setEditReviewModal({ isOpen: true, review })}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-slate-50 dark:bg-[#14223A]/50 hover:bg-slate-100 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-[#B4BFBA] rounded-xl text-sm font-bold transition-colors w-full"
                          >
                            <FiEdit2 size={16} /> Edit
                          </button>
                          <button 
                            onClick={() => handleDelete(review._id)}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-sm font-bold transition-colors w-full"
                          >
                            <FiTrash2 size={16} /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        </main>
      </div>

      {editReviewModal.isOpen && (
        <WriteReviewModal
          isOpen={editReviewModal.isOpen}
          onClose={() => setEditReviewModal({ isOpen: false, review: null })}
          targetType={editReviewModal.review.targetType}
          targetId={editReviewModal.review.targetId}
          existingReview={editReviewModal.review}
          onSuccess={() => {
            fetchReviews();
            setEditReviewModal({ isOpen: false, review: null });
          }}
        />
      )}
    </div>
  );
}
