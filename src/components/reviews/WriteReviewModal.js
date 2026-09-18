import { useState, useEffect } from 'react';
import { FiX, FiStar } from 'react-icons/fi';
import { reviewAPI, projectAPI, agentAPI, propertyAPI, vendorAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { useAuth } from '@/context/AuthContext';

export default function WriteReviewModal({ isOpen, onClose, targetType, targetId, onSuccess }) {
  const { user } = useAuth();
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [projectsList, setProjectsList] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    
    const fetchContextData = async () => {
      try {
        let list = [];
        if (targetType === 'builder') {
          const res = await projectAPI.getAll({ builder: targetId });
          list = (res.data?.data || []).map(p => p.title);
        } else if (targetType === 'agent') {
          const agentRes = await agentAPI.getOne(targetId);
          const ownerId = agentRes.data?.data?.user?._id || agentRes.data?.data?.user;
          if (ownerId) {
            const propRes = await propertyAPI.getAll({ owner: ownerId });
            list = (propRes.data?.data || []).map(p => p.title);
          }
          const portfolio = agentRes.data?.data?.portfolio || [];
          list = [...list, ...portfolio.map(p => p.title)];
        } else if (targetType === 'vendor') {
          const venRes = await vendorAPI.getOne(targetId);
          const portfolio = venRes.data?.data?.portfolio || [];
          list = portfolio.map(p => p.title);
        }
        
        list = [...new Set(list.filter(Boolean))];
        setProjectsList(list);
      } catch (err) {
        console.error('Failed to fetch context projects for review modal', err);
      }
    };
    
    fetchContextData();
  }, [isOpen, targetType, targetId]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to write a review');
      return;
    }
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setLoading(true);
    try {
      await reviewAPI.create({
        targetType,
        targetId,
        rating,
        comment,
        project: selectedProject || undefined
      });
      toast.success('Review submitted successfully!');
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-[#14223A] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-white/5">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Write a Review</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full text-slate-500 dark:text-[#B4BFBA] transition-colors">
            <FiX size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="mb-8">
            <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-3 text-center">
              Tap a star to rate
            </label>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 focus:outline-none transition-transform hover:scale-110"
                >
                  <FiStar
                    size={36}
                    className={`${(hoverRating || rating) >= star ? 'fill-yellow-400 text-yellow-400' : 'text-slate-200 dark:text-slate-700 dark:text-[#B4BFBA]'}`}
                  />
                </button>
              ))}
            </div>
          </div>
          
          {projectsList.length > 0 && (
            <div className="mb-6">
              <label htmlFor="project" className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-2 text-center">
                Which project or property is this regarding? (Optional)
              </label>
              <select
                id="project"
                value={selectedProject}
                onChange={(e) => setSelectedProject(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#101D33] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0E9B00]/20 focus:border-[#0E9B00] transition-colors appearance-none"
              >
                <option value="">Select an option...</option>
                {projectsList.map((proj, idx) => (
                  <option key={idx} value={proj}>{proj}</option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>
          )}

          <div className="mb-6">
            <label htmlFor="comment" className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-2">
              Share your experience (Optional)
            </label>
            <textarea
              id="comment"
              rows={4}
              maxLength={2000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="What did you like or dislike?"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#101D33] text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0E9B00]/20 focus:border-[#0E9B00] resize-none transition-colors"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl font-medium text-slate-600 dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl font-medium bg-[#0E9B00] text-white hover:bg-[#0b8000] disabled:opacity-70 disabled:cursor-not-allowed transition-colors shadow-sm shadow-[#0E9B00]/20"
            >
              {loading ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
