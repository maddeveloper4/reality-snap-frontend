import { MessageCircle, CheckCircle, Clock, AlertCircle, Send } from 'lucide-react';
import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useAuth } from '@/context/AuthContext';
import { agentAPI, builderAPI, qaAPI, vendorAPI } from '@/services/api';
import toast from 'react-hot-toast';

import { timeAgo } from '@/utils/cn';

export default function DashboardQA() {
  const { user, loading: authLoading } = useAuth();

  const [stats, setStats] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyContent, setReplyContent] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [activeFilter, setActiveFilter] = useState('unanswered');

  useEffect(() => {
    if (user) {
      if (['agent', 'builder', 'vendor', 'owner'].includes(user.role)) {
        fetchQAData();
      } else {
        setLoading(false);
      }
    }
  }, [user]);

  const fetchQAData = async () => {
    try {
      setLoading(true);

      let targetId = user._id;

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

      if (!targetId) {
         setLoading(false);
         return;
      }

      const [statsRes, questionsRes] = await Promise.all([
        qaAPI.getStats(user.role, targetId),
        qaAPI.getQuestions({ targetType: user.role, targetId })
      ]);

      setStats(statsRes.data.data);
      setQuestions(questionsRes.data.data || []);
    } catch (err) {
      console.error('Error fetching Q&A data:', err);
      toast.error('Failed to load Q&A data');
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async (e, questionId) => {
    e.preventDefault();
    if (!replyContent.trim()) return;

    try {
      setSubmitting(true);
      await qaAPI.postAnswer(questionId, { content: replyContent });

      toast.success('Reply posted successfully!');
      setReplyContent('');
      setReplyingTo(null);

      // Refresh data
      fetchQAData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post reply');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-8">
          <div className="h-8 bg-[var(--rt-border)] rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="h-32 bg-[var(--rt-border)] rounded-xl"></div>
            <div className="h-32 bg-[var(--rt-border)] rounded-xl"></div>
            <div className="h-32 bg-[var(--rt-border)] rounded-xl"></div>
          </div>
          <div className="h-[400px] bg-[var(--rt-border)] rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (user?.role !== 'agent' && user?.role !== 'builder' && user?.role !== 'vendor') {
    return <div className="p-8 text-center text-[var(--rt-text-tertiary)]">Access Denied. Only Agents, Builders, and Vendors can manage Q&A.</div>;
  }

  const hasAnswered = (q) => q.answers && q.answers.length > 0;

  const filteredQuestions = questions.filter(q => {
    if (activeFilter === 'unanswered') return !hasAnswered(q);
    if (activeFilter === 'answered') return hasAnswered(q);
    return true; // 'all'
  });

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <Head>
        <title>Manage Q&A · Dashboard</title>
      </Head>

      <div className="mb-8">
        <h1 className="text-[28px] font-bold text-[var(--rt-text-primary)] mb-2">Questions & Answers</h1>
        <p className="text-[14px] text-[var(--rt-text-secondary)]">Engage with users who are interested in your profile and properties.</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <div className="bg-[var(--rt-bg-card)] rounded-xl p-6 border border-[var(--rt-border)] shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center shrink-0">
              <MessageCircle size={24} />
            </div>
            <div>
              <p className="text-[13px] font-medium text-[var(--rt-text-secondary)] mb-1">Total Questions</p>
              <h3 className="text-[24px] font-bold text-[var(--rt-text-primary)] leading-none">{stats.totalQuestions || 0}</h3>
            </div>
          </div>

          <div className="bg-[var(--rt-bg-card)] rounded-xl p-6 border border-[var(--rt-border)] shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <CheckCircle size={24} />
            </div>
            <div>
              <p className="text-[13px] font-medium text-[var(--rt-text-secondary)] mb-1">Answer Rate</p>
              <h3 className="text-[24px] font-bold text-[var(--rt-text-primary)] leading-none">
                {stats.totalQuestions > 0 ? Math.round((stats.answeredQuestions / stats.totalQuestions) * 100) : 0}%
              </h3>
            </div>
          </div>

          <div className="bg-[var(--rt-bg-card)] rounded-xl p-6 border border-[var(--rt-border)] shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 flex items-center justify-center shrink-0">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-[13px] font-medium text-[var(--rt-text-secondary)] mb-1">Avg Response Time</p>
              <h3 className="text-[24px] font-bold text-[var(--rt-text-primary)] leading-none">{stats.avgResponseTimeHours ? `${stats.avgResponseTimeHours} hrs` : 'N/A'}</h3>
            </div>
          </div>
        </div>
      )}

      {/* Questions Inbox */}
      <div className="bg-[var(--rt-bg-card)] rounded-[16px] border border-[var(--rt-border)] shadow-sm overflow-hidden">
        <div className="p-6 border-b border-[var(--rt-border)] flex flex-col md:flex-row items-center justify-between gap-4">
          <h2 className="text-[18px] font-bold text-[var(--rt-text-primary)]">Inbox</h2>
          <div className="flex bg-[var(--rt-bg-elevated)] dark:bg-[var(--rt-bg-card)]/5 p-1 rounded-lg">
            <button 
              onClick={() => setActiveFilter('unanswered')}
              className={`px-4 py-1.5 text-[13px] font-bold rounded-md transition-all ${activeFilter === 'unanswered' ? 'bg-[var(--rt-bg-card)] text-[var(--rt-text-primary)] shadow-sm' : 'text-[var(--rt-text-tertiary)] hover:text-[var(--rt-text-primary)]'}`}
            >
              Unanswered
            </button>
            <button 
              onClick={() => setActiveFilter('answered')}
              className={`px-4 py-1.5 text-[13px] font-bold rounded-md transition-all ${activeFilter === 'answered' ? 'bg-[var(--rt-bg-card)] text-[var(--rt-text-primary)] shadow-sm' : 'text-[var(--rt-text-tertiary)] hover:text-[var(--rt-text-primary)]'}`}
            >
              Answered
            </button>
            <button 
              onClick={() => setActiveFilter('all')}
              className={`px-4 py-1.5 text-[13px] font-bold rounded-md transition-all ${activeFilter === 'all' ? 'bg-[var(--rt-bg-card)] text-[var(--rt-text-primary)] shadow-sm' : 'text-[var(--rt-text-tertiary)] hover:text-[var(--rt-text-primary)]'}`}
            >
              All
            </button>
          </div>
        </div>

        <div className="divide-y divide-[var(--rt-border)]">
          {filteredQuestions.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 bg-[var(--rt-bg-elevated)] dark:bg-[var(--rt-bg-card)]/5 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageCircle size={24} className="text-[var(--rt-text-disabled)] dark:text-[#B4BFBA]" />
              </div>
              <h3 className="text-[16px] font-bold text-[var(--rt-text-primary)] mb-1">No questions found</h3>
              <p className="text-[14px] text-[var(--rt-text-secondary)]">You're all caught up!</p>
            </div>
          ) : (
            filteredQuestions.map(q => (
              <div key={q._id} className="p-6 hover:bg-[var(--rt-bg-section)] transition-colors dark:bg-[var(--rt-bg-page)]">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      {q.asker?.avatar ? (
                        <img src={q.asker.avatar} alt="avatar" className="w-6 h-6 rounded-full object-cover" />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-[var(--rt-border)] text-[var(--rt-text-tertiary)] flex items-center justify-center text-[10px] font-bold">
                          {(q.asker?.name?.[0] || 'U').toUpperCase()}
                        </div>
                      )}
                      <span className="font-bold text-[var(--rt-text-primary)] text-[14px]">{q.asker?.name || 'User'}</span>
                      <span className="text-[12px] text-[var(--rt-text-secondary)]">• {timeAgo(q.createdAt)}</span>
                      {!hasAnswered(q) && <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-400 ml-2"><AlertCircle size={10} /> Action Needed</span>}
                    </div>
                    <h3 className="text-[16px] font-semibold text-[var(--rt-text-primary)]">{q.title}</h3>
                  </div>
                  {!hasAnswered(q) && replyingTo !== q._id && (
                    <button 
                      onClick={() => { setReplyingTo(q._id); setReplyContent(''); }}
                      className="shrink-0 px-4 py-2 bg-[var(--rt-bg-card)] border border-[#0E9B00] text-[#0E9B00] hover:bg-[#ECFCE6] rounded-md text-[13px] font-bold transition-colors"
                    >
                      Reply Now
                    </button>
                  )}
                </div>

                {hasAnswered(q) && (
                  <div className="mt-4 pl-4 border-l-2 border-[#0E9B00] space-y-3">
                    {q.answers.map(ans => (
                      <div key={ans._id} className="bg-[#ECFCE6]/30 p-4 rounded-xl border border-[#0E9B00]/10">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-bold text-[#0E9B00] text-[13px]">Your Reply</span>
                          <span className="text-[11px] text-[var(--rt-text-secondary)]">• {timeAgo(ans.createdAt)}</span>
                        </div>
                        <p className="text-[14px] text-[var(--rt-text-secondary)] whitespace-pre-wrap">{ans.content}</p>
                      </div>
                    ))}
                  </div>
                )}

                {replyingTo === q._id && (
                  <form onSubmit={(e) => handleReply(e, q._id)} className="mt-4 bg-[var(--rt-bg-card)] p-4 rounded-xl border border-[var(--rt-border)] shadow-inner">
                    <textarea 
                      autoFocus
                      required
                      rows={3} 
                      placeholder="Write your official answer here..." 
                      className="w-full px-3 py-2 text-[14px] text-[var(--rt-text-primary)] focus:outline-none resize-none bg-transparent"
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                    />
                    <div className="flex items-center justify-end gap-3 mt-3 pt-3 border-t border-slate-100">
                      <button 
                        type="button" 
                        onClick={() => setReplyingTo(null)}
                        className="px-4 py-2 text-[var(--rt-text-tertiary)] hover:text-[var(--rt-text-primary)] text-[13px] font-bold transition-colors"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit"
                        disabled={submitting || !replyContent.trim()}
                        className="px-5 py-2 bg-[#0E9B00] hover:bg-green-700 text-white text-[13px] font-bold rounded-md transition-colors flex items-center gap-2 disabled:opacity-50"
                      >
                        {submitting ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span> : <><Send size={14} /> Send Reply</>}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
