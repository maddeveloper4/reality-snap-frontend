import React, { useEffect, useState } from 'react';
import { reviewAPI } from '@/services/api';
import { FiStar, FiTrash2, FiMessageSquare } from 'react-icons/fi';
import { formatDistanceToNow } from 'date-fns';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [targetType, setTargetType] = useState('');

  const fetchReviews = (p = 1, type = targetType) => {
    setLoading(true);
    const params = { page: p, limit: 15 };
    if (type) params.targetType = type;

    reviewAPI.getAll(params)
      .then(res => {
        setReviews(res.data?.data || []);
        setTotalPages(res.data?.meta?.pages || res.data?.meta?.totalPages || 1);
        setPage(p);
      })
      .catch(err => console.error('Failed to fetch reviews', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchReviews(1, targetType);
  }, [targetType]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await reviewAPI.delete(id);
      fetchReviews(page);
    } catch (err) {
      console.error('Failed to delete review', err);
      alert('Failed to delete review');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#14223A] p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink-900 dark:text-[#F5F7F6]">Review Moderation</h1>
            <p className="text-sm text-ink-400">Manage and moderate user reviews across the platform.</p>
          </div>
          <select 
            value={targetType}
            onChange={(e) => setTargetType(e.target.value)}
            className="px-4 py-2 border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] rounded-lg outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">All Types</option>
            <option value="property">Properties</option>
            <option value="project">Projects</option>
            <option value="builder">Builders</option>
          </select>
        </div>

        <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 overflow-hidden">
          {loading ? (
            <div className="p-10 text-center text-slate-500 dark:text-[#B4BFBA]">Loading reviews...</div>
          ) : reviews.length === 0 ? (
            <div className="p-10 text-center text-slate-500 dark:text-[#B4BFBA]">
              <FiMessageSquare className="mx-auto text-4xl mb-3 opacity-30" />
              <p>No reviews found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-[#101D33] border-b border-slate-200 dark:border-white/5">
                  <tr>
                    <th className="px-6 py-4 font-medium text-slate-500 dark:text-[#B4BFBA]">Author</th>
                    <th className="px-6 py-4 font-medium text-slate-500 dark:text-[#B4BFBA]">Rating</th>
                    <th className="px-6 py-4 font-medium text-slate-500 dark:text-[#B4BFBA]">Review</th>
                    <th className="px-6 py-4 font-medium text-slate-500 dark:text-[#B4BFBA]">Target</th>
                    <th className="px-6 py-4 font-medium text-slate-500 dark:text-[#B4BFBA] text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                  {reviews.map((r) => (
                    <tr key={r._id} className="hover:bg-slate-50 dark:bg-[#14223A]/50/50 dark:hover:bg-slate-800/50">
                      <td className="px-6 py-4">
                        <div className="font-medium text-slate-900 dark:text-[#F5F7F6]">{r.user?.name || 'Anonymous'}</div>
                        <div className="text-xs text-slate-500 dark:text-[#B4BFBA]">{r.user?.email || ''}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center text-brand-500">
                          <FiStar className="fill-current mr-1" />
                          <span className="font-medium text-slate-900 dark:text-[#F5F7F6]">{r.rating}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 max-w-xs">
                        <p className="text-slate-900 dark:text-[#F5F7F6] font-medium truncate">{r.title}</p>
                        <p className="text-slate-500 dark:text-[#B4BFBA] text-xs line-clamp-2 mt-0.5">{r.content}</p>
                        <div className="text-xs text-slate-400 mt-1">{formatDistanceToNow(new Date(r.createdAt), { addSuffix: true })}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-[#B4BFBA] rounded text-xs capitalize">
                          {r.targetType}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDelete(r._id)}
                          className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition"
                          title="Delete Review"
                        >
                          <FiTrash2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-200 dark:border-white/5 flex justify-center gap-2">
              <button 
                disabled={page === 1}
                onClick={() => fetchReviews(page - 1)}
                className="px-3 py-1 text-sm bg-slate-100 dark:bg-slate-700 rounded disabled:opacity-50"
              >
                Prev
              </button>
              <span className="px-3 py-1 text-sm text-slate-600 dark:text-[#B4BFBA]">
                Page {page} of {totalPages}
              </span>
              <button 
                disabled={page === totalPages}
                onClick={() => fetchReviews(page + 1)}
                className="px-3 py-1 text-sm bg-slate-100 dark:bg-slate-700 rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
