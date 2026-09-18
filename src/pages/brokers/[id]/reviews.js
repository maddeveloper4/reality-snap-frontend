import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { agentAPI, reviewAPI } from '@/services/api';
import { FiStar, FiChevronLeft, FiMapPin, FiMessageSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AgentReviewsPage() {
  const router = useRouter();
  const { id } = router.query;
  const [agent, setAgent] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        setLoading(true);
        const [agentRes, reviewsRes] = await Promise.all([
          agentAPI.getOne(id).catch(() => null),
          reviewAPI.getAll({ targetId: id, targetType: 'agent' }).catch(() => null)
        ]);

        const agentData = agentRes?.data?.data;
        if (agentData) {
          setAgent(agentData.agent || agentData);
        }

        const reviewList = reviewsRes?.data?.data;
        setReviews(Array.isArray(reviewList) ? reviewList : (reviewList?.reviews || []));
      } catch (err) {
        console.error('Failed to load reviews:', err);
        toast.error('Failed to load reviews');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[var(--rt-bg-page)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#0E9B00]"></div>
      </div>
    );
  }

  if (!agent) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-[var(--rt-bg-page)] flex flex-col items-center justify-center text-center p-6">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-[#F5F7F6] mb-4">Agent Not Found</h1>
        <button onClick={() => router.push('/brokers')} className="px-6 py-2 bg-[#0E9B00] text-white rounded-full font-bold">Back to Agents</button>
      </div>
    );
  }

  const agentName = agent.user?.name || agent.name || 'Agent';

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[var(--rt-bg-page)] pt-24 pb-16">
      <Head>
        <title>{agentName} Reviews | Realto</title>
      </Head>

      <div className="container mx-auto px-4 md:px-8 max-w-[1200px]">
        {/* Header Section */}
        <div className="mb-8">
          <button 
            onClick={() => router.push(`/brokers/${id}`)}
            className="flex items-center gap-2 text-slate-500 dark:text-[#B4BFBA] hover:text-[#0E9B00] font-medium mb-6 transition-colors"
          >
            <FiChevronLeft size={20} /> Back to {agentName}'s Profile
          </button>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-2">
                Reviews for {agentName}
              </h1>
              <p className="text-slate-500 dark:text-[#B4BFBA] text-[15px] flex items-center gap-2">
                <FiMessageSquare /> {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'}
              </p>
            </div>
          </div>
        </div>

        {/* Reviews Grid */}
        {reviews.length === 0 ? (
          <div className="bg-white dark:bg-[#14223A] rounded-2xl shadow-sm border border-slate-200 dark:border-white/5 p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-[#B4BFBA] rounded-full flex items-center justify-center mx-auto mb-4">
              <FiStar size={24} />
            </div>
            <h2 className="text-xl font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-2">No Reviews Yet</h2>
            <p className="text-slate-500 dark:text-[#B4BFBA]">This agent hasn't received any reviews yet.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((review, i) => (
              <div key={review._id || i} className="border border-[#E6E9ED] dark:border-white/5 rounded-[20px] p-[20px] bg-white dark:bg-[#14223A] flex flex-col justify-between shadow-[0px_1px_2px_rgba(11,32,71,0.04),_0px_6px_20px_rgba(11,32,71,0.06)] hover:shadow-md transition-shadow">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-[#1D293D] text-white flex items-center justify-center font-bold text-lg shrink-0">
                        {(review.userName || review.user?.name || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-[#1D293D] dark:text-[#F5F7F6] text-[16px] leading-tight mb-1">{review.userName || review.user?.name}</p>
                        <p className="text-[14px] text-[#626A78] dark:text-[#B4BFBA] leading-tight">{review.user?.city || 'Hyderabad'}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-3">
                    <span className="font-bold text-[#1D293D] dark:text-[#F5F7F6] text-[14px]">{review.rating?.toFixed(1) || '5.0'}</span>
                    <div className="flex gap-0.5">
                      {[...Array(5)].map((_, idx) => (
                        <FiStar key={idx} className={idx < (review.rating || 5) ? "fill-[#F1B105] text-[#F1B105]" : "text-slate-300"} size={16} />
                      ))}
                    </div>
                  </div>
                  
                  <p className="text-[#4B566B] dark:text-[#B4BFBA] leading-relaxed mb-4 text-[14px]">
                    {review.comment}
                  </p>
                </div>
                
                <div className="flex flex-col gap-1 text-[13px] pt-4 border-t border-slate-100 dark:border-white/5">
                  {review.createdAt ? (
                    <span><span className="font-bold text-[#1D293D] dark:text-[#F5F7F6]">Date:</span> <span className="text-[#626A78] dark:text-[#B4BFBA]">{new Date(review.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span></span>
                  ) : (
                    <span><span className="font-bold text-[#1D293D] dark:text-[#F5F7F6]">Date:</span> <span className="text-[#626A78] dark:text-[#B4BFBA]">N/A</span></span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
