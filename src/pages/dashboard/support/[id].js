import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { supportAPI } from '@/services/api';

import { FiArrowLeft, FiMessageSquare, FiClock, FiSend, FiAlertTriangle, FiX, FiPaperclip } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function TicketDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user, loading: authLoading } = useAuth();
  
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reply, setReply] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [sending, setSending] = useState(false);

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
    if (!reply.trim() && !attachment) return;
    
    setSending(true);
    try {
      let attachmentUrl = null;
      if (attachment) {
        const formData = new FormData();
        formData.append('documents', attachment);
        const { uploadAPI } = await import('@/services/api');
        const uploadRes = await uploadAPI.documents(formData);
        attachmentUrl = uploadRes.data.data?.[0]?.url || uploadRes.data.url;
      }

      await supportAPI.reply(id, { 
        message: reply || 'Sent an attachment',
        attachment: attachmentUrl
      });
      setReply('');
      setAttachment(null);
      toast.success('Reply sent');
      fetchTicket();
    } catch (err) {
      toast.error('Failed to send reply');
    } finally {
      setSending(false);
    }
  };

  const handleEscalate = async () => {
    if (!window.confirm('Are you sure you want to escalate this ticket to a senior agent?')) return;
    try {
      await supportAPI.escalate(id, { reason: 'User requested escalation' });
      toast.success('Ticket escalated successfully');
      fetchTicket();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to escalate ticket');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-amber-100 text-amber-700';
      case 'in_progress': return 'bg-blue-100 text-blue-700';
      case 'resolved': return 'bg-green-100 text-green-700';
      case 'closed': return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300';
      default: return 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
        <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
          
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
        
        
        <main className="flex-1 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col h-[calc(100vh-4rem)]">
          {/* Header */}
          <div className="p-6 border-b border-slate-200 dark:border-slate-700">
            <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-brand-600 mb-4 transition-colors">
              <FiArrowLeft /> Back to Tickets
            </button>
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{ticket.subject}</h1>
                <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 flex-wrap">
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
                  {!isClosed && !ticket.isEscalated && user?.role === 'admin' && (
                    <button 
                      onClick={handleEscalate}
                      className="px-3 py-1 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-full transition-colors flex items-center gap-1"
                    >
                      <FiAlertTriangle size={14} /> Escalate
                    </button>
                  )}
                  {ticket.isEscalated && (
                    <span className="px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-700 flex items-center gap-1">
                      <FiAlertTriangle size={14} /> Escalated (L{ticket.escalationLevel || 1})
                    </span>
                  )}
                  <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(ticket.status)}`}>
                    {ticket.status?.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Conversation History */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50 dark:bg-slate-800/50/50 dark:bg-slate-900/20">
            {/* Original Message */}
            <div className="flex flex-col gap-1 max-w-[85%]">
              <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-1">
                <span className="font-medium text-slate-700 dark:text-slate-300">You</span>
                <span>•</span>
                <span>{new Date(ticket.createdAt).toLocaleString()}</span>
              </div>
              <div className="bg-white dark:bg-slate-800 p-4 rounded-2xl rounded-tl-sm border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 shadow-sm whitespace-pre-wrap">
                {ticket.message}
              </div>
            </div>

            {/* Replies */}
            {ticket.responses?.map((r, i) => {
              const isSupport = r.senderType === 'admin';
              return (
                <div key={i} className={`flex flex-col gap-1 max-w-[85%] ${isSupport ? 'ml-auto items-end' : ''}`}>
                  <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 mb-1">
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
                    {r.attachment && (
                      <a href={r.attachment} target="_blank" rel="noopener noreferrer" className="block mt-2 text-xs underline opacity-80 hover:opacity-100 flex items-center gap-1">
                        <FiPaperclip /> View Attachment
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Reply Box */}
          <div className="p-6 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-b-2xl">
            {isClosed ? (
              <div className="text-center p-4 bg-slate-50 dark:bg-slate-900 rounded-xl text-slate-500 dark:text-slate-400 text-sm border border-slate-200 dark:border-slate-700">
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
                <div className="flex items-center justify-between mt-2">
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-brand-600 transition-colors">
                      <input 
                        type="file" 
                        className="hidden" 
                        onChange={(e) => setAttachment(e.target.files[0])}
                        accept="image/*,.pdf,.doc,.docx"
                      />
                      <FiPaperclip /> {attachment ? attachment.name : 'Attach File'}
                    </label>
                    {attachment && (
                      <button type="button" onClick={() => setAttachment(null)} className="text-red-500 hover:text-red-700">
                        <FiX size={14} />
                      </button>
                    )}
                  </div>
                  <button
                    type="submit"
                    disabled={sending || (!reply.trim() && !attachment)}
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
    </div>
  );
}
