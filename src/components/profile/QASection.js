import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { builderAPI, agentAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiMessageCircle, FiChevronDown, FiSend, FiUser, FiCheckCircle } from 'react-icons/fi';
import { timeAgo } from '@/utils/cn';

export default function QASection({ targetId, targetType }) {
  const { user } = useAuth();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isAsking, setIsAsking] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const apiMap = {
    builder: builderAPI,
    agent: agentAPI,
  };
  
  const api = apiMap[targetType];

  useEffect(() => {
    if (targetId && api) {
      fetchQuestions();
    }
  }, [targetId, targetType]);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const res = await api.getQuestions(targetId);
      setQuestions(res.data.data || []);
    } catch (err) {
      console.error('Failed to load questions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to ask a question');
      return;
    }
    if (!newQuestion.trim()) return;

    try {
      setSubmitting(true);
      const res = await api.postQuestion(targetId, { title: newQuestion, content: newQuestion });
      setQuestions([res.data.data, ...questions]);
      setNewQuestion('');
      setIsAsking(false);
      toast.success('Your question has been posted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post question');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-[var(--rt-bg-card)] rounded-[16px] p-8 border border-[#E9ECEF] dark:border-[var(--rt-border)] shadow-[0_2px_10px_-4px_rgba(0,0,0,0.1)]">
        <div className="animate-pulse space-y-4">
          <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-6"></div>
          <div className="h-20 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
          <div className="h-20 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[var(--rt-bg-card)] rounded-[16px] p-6 lg:p-8 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.1)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <h2 className="text-[18px] font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)]">
          Questions & Answers ({questions.length < 10 ? `0${questions.length}` : questions.length})
        </h2>
        
        {!isAsking && (
          <button 
            onClick={() => setIsAsking(true)}
            className="text-[14px] font-bold text-[#0E9B00] hover:underline transition-colors"
          >
            Ask a Question
          </button>
        )}
      </div>

      {isAsking && (
        <form onSubmit={handleAskQuestion} className="mb-8 bg-slate-50 dark:bg-[var(--rt-bg-input)] p-5 rounded-xl border border-slate-200 dark:border-[var(--rt-border)]">
          <label className="block text-[13px] font-bold text-[#091638] dark:text-[var(--rt-text-primary)] mb-2">Your Question</label>
          <textarea 
            required
            autoFocus
            rows={2} 
            placeholder="What would you like to know?" 
            className="w-full px-4 py-3 bg-white dark:bg-[var(--rt-bg-page)] border border-[#D9D9D9] dark:border-[var(--rt-border-strong)] rounded-[8px] text-[14px] text-[#1D293D] dark:text-[var(--rt-text-primary)] focus:outline-none focus:border-[#0E9B00] resize-none mb-4"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
          />
          <div className="flex items-center justify-end gap-3">
            <button 
              type="button" 
              onClick={() => setIsAsking(false)}
              className="px-4 py-2 text-slate-500 hover:text-slate-700 dark:text-[var(--rt-text-secondary)] dark:hover:text-[var(--rt-text-primary)] text-[14px] font-semibold transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit"
              disabled={submitting || !newQuestion.trim()}
              className="px-5 py-2 bg-[#0E9B00] hover:bg-green-700 text-white text-[14px] font-bold rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {submitting ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <><FiSend size={14} /> Submit</>}
            </button>
          </div>
        </form>
      )}

      {questions.length === 0 ? (
        <div className="text-center py-8 text-[#626A78] dark:text-[var(--rt-text-secondary)] text-[14px]">
          No questions yet. Be the first to ask!
        </div>
      ) : (
        <div className="flex flex-col">
          {questions.map((q, index) => {
            const firstAnswer = q.answers && q.answers.length > 0 ? q.answers[0].content : "Waiting for an answer...";
            return (
              <div key={q._id} className="py-5 border-b border-[#E9ECEF] dark:border-[var(--rt-divider)] last:border-0 last:pb-0 first:pt-0">
                <h4 className="text-[15px] font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-2">
                  Q{index + 1}. {q.title}
                </h4>
                <p className="text-[14px] text-[#626A78] dark:text-[var(--rt-text-secondary)] leading-relaxed">
                  {firstAnswer}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
