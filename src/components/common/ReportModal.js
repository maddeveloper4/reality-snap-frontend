import { useState } from 'react';
import { FiX, FiAlertTriangle } from 'react-icons/fi';
import api from '@/services/api';
import toast from 'react-hot-toast';

export default function ReportModal({ isOpen, onClose, targetType, targetId, targetName }) {
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason) {
      toast.error('Please select a reason for reporting.');
      return;
    }
    
    setLoading(true);
    const endpoint = targetType === 'property' 
      ? `/properties/${targetId}/report`
      : `/qa/questions/${targetId}/report`;
      
    api.post(endpoint, {
      reason,
      description
    }).then(() => {
      toast.success('Report submitted successfully. Our moderation team will review it.');
      setReason('');
      setDescription('');
      onClose();
    }).catch((err) => {
      toast.error('Failed to submit report.');
    }).finally(() => {
      setLoading(false);
    });
  };

  const reasonOptions = {
    property: [
      'Fake or misleading information',
      'Inappropriate content or images',
      'Property is already sold/rented',
      'Incorrect pricing',
      'Spam or scam',
      'Other'
    ],
    user: [
      'Inappropriate behavior or harassment',
      'Spam or scam account',
      'Fake profile',
      'Other'
    ],
    review: [
      'Spam or fake review',
      'Inappropriate language or harassment',
      'Conflict of interest',
      'Other'
    ]
  };

  const options = reasonOptions[targetType] || reasonOptions.property;

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
      <div 
        className="bg-white dark:bg-[#14223A] rounded-xl max-w-md w-full shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-white/5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FiAlertTriangle className="text-red-500" />
            Report {targetType.charAt(0).toUpperCase() + targetType.slice(1)}
          </h2>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <FiX size={24} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6">
          <p className="text-sm text-slate-600 dark:text-[#B4BFBA] mb-4">
            You are reporting <span className="font-semibold text-slate-900 dark:text-white">{targetName || targetId}</span>. 
            Please let us know why you're reporting this.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-2">
                Reason for reporting <span className="text-red-500">*</span>
              </label>
              <select 
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm"
              >
                <option value="">-- Select a reason --</option>
                {options.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-2">
                Additional Details
              </label>
              <textarea 
                rows={4}
                placeholder="Provide more details to help our moderators investigate..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm resize-none"
              ></textarea>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm font-medium text-slate-700 dark:text-[#B4BFBA] hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
