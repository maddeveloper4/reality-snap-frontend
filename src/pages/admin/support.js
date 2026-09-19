import { MessageSquare, Clock, Search, Filter, X, Send, User, AlertTriangle, ChevronLeft, ChevronRight, Download, FileText } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supportAPI } from '@/services/api';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';

import toast from 'react-hot-toast';

const AttachmentRenderer = ({ url }) => {
  if (!url || (Array.isArray(url) && url.length === 0)) return null;
  const urlString = Array.isArray(url) ? url[0] : url;
  if (!urlString) return null;
  
  const isImage = urlString.match(/\.(jpeg|jpg|gif|png|webp|svg)$/i);
  const isPdf = urlString.match(/\.pdf$/i);
  const fileName = urlString.split('/').pop() || 'Attachment';

  return (
    <div className="mt-3">
      {isImage ? (
        <a href={urlString} target="_blank" rel="noopener noreferrer" className="inline-block group relative rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 shadow-sm">
          <img src={urlString} alt="Attachment" className="max-h-48 w-auto object-contain bg-white dark:bg-slate-800" />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
            <span className="opacity-0 group-hover:opacity-100 bg-black/70 text-white text-xs font-medium px-3 py-1.5 rounded-full backdrop-blur-sm transition-opacity shadow-lg flex items-center gap-1">
              <Download size={14} /> Download Image
            </span>
          </div>
        </a>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-white/10 bg-white/50 dark:bg-black/20 inline-block min-w-[250px] max-w-full">
          <div className="flex items-center justify-between p-3">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-lg bg-brand-100 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center shrink-0">
              <FileText size={20} />
            </div>
            <div className="truncate">
              <div className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate max-w-[200px]">{fileName}</div>
              <div className="text-xs text-slate-500 uppercase">{isPdf ? 'PDF Document' : 'Document'}</div>
            </div>
          </div>
          <a href={urlString} target="_blank" rel="noopener noreferrer" download className="ml-3 shrink-0 p-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-brand-600 hover:border-brand-300 transition-colors shadow-sm">
            <Download size={16} />
          </a>
        </div>
        </div>
      )}
    </div>
  );
};

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all'); // 'all' or 'sla'
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal state
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => { setPage(1); }, [activeTab, statusFilter]);
  useEffect(() => {
    fetchTickets();
  }, [activeTab, statusFilter, page]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      let res;
      const params = { page, limit: 20 };
      if (statusFilter) params.status = statusFilter;
      if (activeTab === 'sla') {
        res = await supportAPI.getSlaBreached(params);
      } else {
        res = await supportAPI.getAdminTickets(params);
      }
      setTickets(res.data?.data || []);
      setTotalPages(res.data?.meta?.totalPages || 1);
    } catch (err) {
      toast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  // Status is now filtered server-side; only apply client-side search filter
  const filteredTickets = tickets.filter(ticket => {
    if (!searchQuery) return true;
    const searchLower = searchQuery.toLowerCase();
    return (
      ticket.name?.toLowerCase().includes(searchLower) ||
      ticket.email?.toLowerCase().includes(searchLower) ||
      ticket.subject?.toLowerCase().includes(searchLower) ||
      ticket.ticketId?.toLowerCase().includes(searchLower)
    );
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-amber-100 text-amber-700';
      case 'in_progress': return 'bg-blue-100 text-blue-700';
      case 'resolved': return 'bg-green-100 text-green-700';
      case 'closed': return 'bg-slate-100 dark:bg-[#14223A] text-slate-700 dark:text-[#B4BFBA]';
      default: return 'bg-slate-100 dark:bg-[#14223A] text-slate-700 dark:text-[#B4BFBA]';
    }
  };

  const updateTicketStatus = async (id, status) => {
    try {
      await supportAPI.updateStatus(id, { status });
      toast.success('Status updated');
      fetchTickets();
      if (selectedTicket && selectedTicket._id === id) {
        setSelectedTicket({ ...selectedTicket, status });
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const openTicket = async (ticket) => {
    try {
      // In a real scenario, this might need an admin-specific endpoint 
      // if the user endpoint is locked, but since admin roles usually bypass ownership checks:
      const { data } = await supportAPI.getTicket(ticket._id);
      setSelectedTicket(data.data);
    } catch (err) {
      toast.error('Failed to load ticket details');
    }
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!reply.trim() || !selectedTicket) return;

    setSending(true);
    try {
      await supportAPI.addReply(selectedTicket._id, { message: reply });
      setReply('');
      toast.success('Reply sent');
      openTicket(selectedTicket);
    } catch (err) {
      toast.error('Failed to send reply');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />
        <main className="flex-1 p-6">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-1">Support Tickets</h1>
          <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Manage and respond to user inquiries.</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search tickets..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-200 dark:border-white/5 rounded-lg text-sm bg-white dark:bg-[#14223A] focus:outline-none focus:ring-2 focus:ring-brand-500" 
            />
          </div>
          <div className="relative flex items-center">
            <Filter className="absolute left-3 text-slate-400" />
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="pl-9 pr-8 py-2 border border-slate-200 dark:border-white/5 rounded-lg text-sm bg-white dark:bg-[#14223A] focus:outline-none cursor-pointer appearance-none"
            >
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex gap-6 mb-4 border-b border-slate-200 dark:border-white/5">
        <button 
          onClick={() => setActiveTab('all')} 
          className={`pb-3 font-medium text-sm border-b-2 transition-colors ${activeTab === 'all' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 dark:text-[#B4BFBA] hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          All Tickets
        </button>
        <button 
          onClick={() => setActiveTab('sla')} 
          className={`pb-3 font-medium text-sm border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'sla' ? 'border-red-600 text-red-600' : 'border-transparent text-slate-500 dark:text-[#B4BFBA] hover:text-slate-700 dark:hover:text-slate-300'}`}
        >
          <AlertTriangle /> SLA Breached
        </button>
      </div>

      <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 dark:bg-[#14223A] border-b border-slate-200 dark:border-white/5">
              <tr>
                <th className="px-6 py-4 font-medium text-slate-600 dark:text-[#B4BFBA]">User</th>
                <th className="px-6 py-4 font-medium text-slate-600 dark:text-[#B4BFBA]">Subject</th>
                <th className="px-6 py-4 font-medium text-slate-600 dark:text-[#B4BFBA]">Category</th>
                <th className="px-6 py-4 font-medium text-slate-600 dark:text-[#B4BFBA]">Status</th>
                <th className="px-6 py-4 font-medium text-slate-600 dark:text-[#B4BFBA]">Updated</th>
                <th className="px-6 py-4 font-medium text-slate-600 dark:text-[#B4BFBA] text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-8">
                    <div className="space-y-4">
                      {[1, 2, 3].map(i => <div key={i} className="h-12 bg-slate-100 dark:bg-slate-700 animate-pulse rounded-lg"></div>)}
                    </div>
                  </td>
                </tr>
              ) : filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-16 text-center text-slate-500 dark:text-[#B4BFBA]">
                    <MessageSquare className="mx-auto mb-3 text-slate-300" size={32} />
                    <p>No tickets found matching your criteria.</p>
                  </td>
                </tr>
              ) : (
                filteredTickets.map((ticket) => (
                  <tr key={ticket._id} className="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors dark:bg-[var(--rt-bg-page)]">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900 dark:text-[#F5F7F6]">{ticket.name}</div>
                      <div className="text-xs text-slate-500 dark:text-[#B4BFBA]">{ticket.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900 dark:text-[#F5F7F6] truncate max-w-xs">{ticket.subject}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-[#B4BFBA] capitalize">
                      {ticket.category?.replace(/_/g, ' ')}
                    </td>
                    <td className="px-6 py-4">
                      <select 
                        value={ticket.status}
                        onChange={(e) => updateTicketStatus(ticket._id, e.target.value)}
                        className={`px-2 py-1 rounded-full text-xs font-medium capitalize appearance-none cursor-pointer border-none outline-none ${getStatusColor(ticket.status)}`}
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-slate-500 dark:text-[#B4BFBA] text-xs whitespace-nowrap">
                      <div>{new Date(ticket.updatedAt).toLocaleDateString()}</div>
                      {ticket.isEscalated && (
                         <div className="text-red-600 font-bold mt-1 flex items-center gap-1">
                           <AlertTriangle size={12}/> Escalated
                         </div>
                      )}
                      {ticket.slaDueAt && ticket.status !== 'resolved' && ticket.status !== 'closed' && (
                         <div className="text-red-500 font-medium mt-1">
                           Due: {new Date(ticket.slaDueAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                         </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => openTicket(ticket)} className="text-brand-600 hover:text-brand-700 font-medium bg-brand-50 px-4 py-2 rounded-lg">
                        View Thread
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6 mb-4">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page <= 1}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/5 text-slate-500 dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => (
              <button
                key={i + 1}
                onClick={() => setPage(i + 1)}
                className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm font-semibold transition-colors ${
                  page === i + 1
                    ? 'bg-brand-600 text-white'
                    : 'border border-slate-200 dark:border-white/5 text-slate-600 dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-200 dark:border-white/5 text-slate-500 dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
        </main>
      </div>

      {/* Ticket Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#14223A] rounded-2xl shadow-xl w-full max-w-3xl flex flex-col max-h-[90vh]">

            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-white/5">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-1">{selectedTicket.subject}</h2>
                <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-[#B4BFBA]">
                  <span>#{selectedTicket._id.slice(-6).toUpperCase()}</span>
                  <select 
                    value={selectedTicket.status}
                    onChange={(e) => updateTicketStatus(selectedTicket._id, e.target.value)}
                    className={`px-2 py-1 rounded-full text-xs font-medium capitalize appearance-none cursor-pointer border-none outline-none ${getStatusColor(selectedTicket.status)}`}
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>
              <button onClick={() => setSelectedTicket(null)} className="p-2 text-slate-400 hover:bg-slate-100 dark:bg-[#14223A] rounded-lg transition-colors">
                <X size={24} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="bg-slate-50 dark:bg-slate-700/30 rounded-xl p-4 w-fit max-w-[85%]">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center"><User /></div>
                  <div>
                    <div className="text-sm font-bold">{selectedTicket.name || 'User'}</div>
                    <div className="text-xs text-slate-500 dark:text-[#B4BFBA]">{new Date(selectedTicket.createdAt).toLocaleString()}</div>
                  </div>
                </div>
                <p className="text-slate-700 dark:text-[#B4BFBA] text-sm whitespace-pre-wrap">{selectedTicket.message}</p>
                {(selectedTicket.attachment || selectedTicket.attachments?.length > 0) && <AttachmentRenderer url={selectedTicket.attachments || selectedTicket.attachment} />}
              </div>

              {selectedTicket.responses?.map((msg, i) => (
                <div key={i} className={`flex flex-col ${msg.senderType === 'admin' ? 'items-end' : 'items-start'}`}>
                  <div className={`max-w-[80%] w-fit rounded-2xl p-4 ${msg.senderType === 'admin' ? 'bg-brand-600 text-white rounded-br-sm' : 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-[#F5F7F6] rounded-bl-sm'}`}>
                    <div className="text-xs opacity-70 mb-1 font-medium">{msg.senderType === 'admin' ? 'Support Team' : (msg.senderName || selectedTicket.name || 'User')}</div>
                    <p className="text-sm whitespace-pre-wrap">{msg.message}</p>
                    {(msg.attachment || msg.attachments?.length > 0) && <AttachmentRenderer url={msg.attachments || msg.attachment} />}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1">{new Date(msg.createdAt).toLocaleString()}</div>
                </div>
              ))}
            </div>

            {/* Reply Form */}
            {(selectedTicket.status !== 'closed' && selectedTicket.status !== 'resolved') ? (
              <form onSubmit={handleReply} className="p-6 border-t border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] rounded-b-2xl">
                <div className="flex items-end gap-4">
                  <div className="flex-1">
                    <textarea 
                      value={reply}
                      onChange={(e) => setReply(e.target.value)}
                      placeholder="Type your reply to the user..."
                      className="w-full bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none h-24"
                    />
                  </div>
                  <button 
                    type="submit" 
                    disabled={sending || !reply.trim()}
                    className="px-6 py-3 bg-brand-600 text-white font-bold rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 h-12"
                  >
                    {sending ? 'Sending...' : <><Send /> Send</>}
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-6 border-t border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] rounded-b-2xl text-center text-slate-500 dark:text-[#B4BFBA] text-sm">
                This ticket is {selectedTicket.status} and cannot receive new replies.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
