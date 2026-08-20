import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { supportAPI } from '@/services/api';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import { FiArrowLeft, FiMessageSquare, FiClock, FiSend, FiAlertTriangle, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function TicketDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user, loading: authLoading } = useAuth();
  
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [escalateReason, setEscalateReason] = useState('');
  const [escalateLevel, setEscalateLevel] = useState(1);
  const [escalating, setEscalating] = useState(false);

  useEffect(() => {
    if (id) fetchTicket();
  }, [id]);

  const fetchTicket = async () => {
    try {
      const { data } = await supportAPI.getTicket(id);
      setTicket(data.data);
    } catch (err) {
      toast.error('Failed to load ticket details');
      router.push('/dashboard/support');
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!reply.trim()) return;
    
    setSending(true);
    try {
      await supportAPI.reply(id, { message: reply });
      setReply('');
      toast.success('Reply sent');
      fetchTicket();
    } catch (err) {
      toast.error('Failed to send reply');
    } finally {
      setSending(false);
    }
  };

  const handleEscalate = async (e) => {
    e.preventDefault();
    if (!escalateReason.trim()) return;
    
    setEscalating(true);
    try {
      await supportAPI.escalate(id, { reason: escalateReason, level: Number(escalateLevel) });
      setShowEscalateModal(false);
      setEscalateReason('');
      toast.success('Ticket escalated successfully');
      fetchTicket();
    } catch (err) {
      toast.error('Failed to escalate ticket');
    } finally {
      setEscalating(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-amber-100 text-amber-700';
      case 'in_progress': return 'bg-blue-100 text-blue-700';
      case 'resolved': return 'bg-green-100 text-green-700';
      case 'closed': return 'bg-slate-100 text-slate-700';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
        <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
          <DashboardSidebar />
          <main className="flex-1 p-6 lg:p-8 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
            <div className="h-8 w-48 bg-slate-100 dark:bg-slate-700 rounded animate-pulse mb-8"></div>
            <div className="space-y-4">
              <div className="h-32 bg-slate-100 dark:bg-slate-700 rounded-xl animate-pulse"></div>
              <div className="h-32 bg-slate-100 dark:bg-slate-700 rounded-xl animate-pulse"></div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  if (!ticket) return null;

  const isClosed = ticket.status === 'closed' || ticket.status === 'resolved';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
        <DashboardSidebar />
        
        <main className="flex-1 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col h-[calc(100vh-4rem)]">
          {/* Header */}
          <div className="p-6 border-b border-slate-200 dark:border-slate-700">
            <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-500 hover:text-brand-600 mb-4 transition-colors">
              <FiArrowLeft /> Back to Tickets
            </button>
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{ticket.subject}</h1>
                <div className="flex items-center gap-4 text-sm text-slate-500 flex-wrap">
                  <span className="flex items-center gap-1"><FiMessageSquare size={14} /> Ticket #{ticket.ticketId || ticket._id.slice(-6).toUpperCase()}</span>
                  <span className="flex items-center gap-1"><FiClock size={14} /> {new Date(ticket.createdAt).toLocaleString()}</span>
                  {ticket.slaDueAt && !isClosed && (
                    <span className="flex items-center gap-1 text-red-600 font-medium">
                      SLA Due: {new Date(ticket.slaDueAt).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-2">
                  {ticket.isEscalated && (
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700 flex items-center gap-1">
                      <FiAlertTriangle size={14} /> Escalated (L{ticket.escalationLevel || 1})
                    </span>
                  )}
                  <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(ticket.status)}`}>
                    {ticket.status?.replace(/_/g, ' ')}
                  </span>
                </div>
                {!isClosed && !ticket.isEscalated && (
                  <button
                    onClick={() => setShowEscalateModal(true)}
                    className="text-sm text-red-600 hover:text-red-700 font-medium hover:underline transition-colors"
                  >
                    Escalate Issue
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Conversation History */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50 dark:bg-slate-900/20">
            {/* Original Message */}
            <div className="flex flex-col gap-1 max-w-[85%]">
              <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                <span className="font-medium text-slate-700 dark:text-slate-300">You</span>
                <span>•</span>
                <span>{new Date(ticket.createdAt).toLocaleString()}</span>
              </div>
              <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 shadow-sm whitespace-pre-wrap">
                {ticket.message}
              </div>
            </div>

            {/* Replies */}
            {ticket.replies?.map((r, i) => {
              const isSupport = r.user?._id !== user?._id;
              return (
                <div key={i} className={`flex flex-col gap-1 max-w-[85%] ${isSupport ? 'ml-auto items-end' : ''}`}>
                  <div className="flex items-center gap-2 text-sm text-slate-500 mb-1">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{isSupport ? 'Support Team' : 'You'}</span>
                    <span>•</span>
                    <span>{new Date(r.createdAt).toLocaleString()}</span>
                  </div>
                  <div className={`p-4 rounded-2xl shadow-sm whitespace-pre-wrap ${
                    isSupport 
                      ? 'bg-brand-600 text-white rounded-tr-sm' 
                      : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-tl-sm'
                  }`}>
                    {r.message}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Reply Box */}
          <div className="p-6 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-b-2xl">
            {isClosed ? (
              <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xl text-slate-500 text-sm border border-slate-200 dark:border-slate-700">
                This ticket has been marked as {ticket.status.replace(/_/g, ' ')}. Please create a new ticket if you need further assistance.
              </div>
            ) : (
              <form onSubmit={handleReply} className="flex flex-col gap-3">
                <textarea
                  rows={3}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Type your reply here..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/50 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 resize-none transition-colors"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={sending || !reply.trim()}
                    className="flex items-center gap-2 px-6 py-2.5 bg-brand-600 text-white rounded-xl font-medium hover:bg-brand-700 transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {sending ? 'Sending...' : 'Send Reply'} <FiSend size={16} />
                  </button>
                </div>
              </form>
            )}
          </div>
        </main>
      </div>

      {/* Escalate Modal */}
      {showEscalateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md shadow-xl overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b border-slate-200 dark:border-slate-700">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FiAlertTriangle className="text-red-600" /> Escalate Ticket
              </h3>
              <button onClick={() => setShowEscalateModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <FiX size={20} />
              </button>
            </div>
            <form onSubmit={handleEscalate} className="p-6">
              <div className="mb-4">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Escalation Reason</label>
                <textarea
                  rows={3}
                  required
                  value={escalateReason}
                  onChange={(e) => setEscalateReason(e.target.value)}
                  placeholder="Why does this need to be escalated?"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 focus:outline-none focus:border-brand-500 resize-none text-sm"
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Escalation Level</label>
                <select
                  value={escalateLevel}
                  onChange={(e) => setEscalateLevel(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 focus:outline-none focus:border-brand-500 text-sm"
                >
                  <option value={1}>Level 1 - Urgent Attention</option>
                  <option value={2}>Level 2 - Manager Review</option>
                  <option value={3}>Level 3 - Critical Issue</option>
                </select>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowEscalateModal(false)}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={escalating || !escalateReason.trim()}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {escalating ? 'Escalating...' : 'Escalate Ticket'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
