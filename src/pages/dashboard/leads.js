import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { leadAPI, vendorInquiryAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';
import { FiBarChart2, FiUsers, FiSettings, FiList, FiDollarSign, FiPlus, FiEdit2, FiTrash2, FiEye, FiHome, FiHeart, FiPhone, FiMail, FiDownload, FiFilter, FiCheck, FiStar, FiZap, FiAward, FiLock, FiUnlock, FiBell, FiMoreVertical, FiMapPin, FiCheckCircle, FiClock, FiSearch, FiChevronDown, FiUploadCloud, FiMessageSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';

const statusColors = {
  new: 'bg-brand-100 text-brand-700',
  contacted: 'bg-yellow-100 text-yellow-700',
  interested: 'bg-green-100 text-green-700',
  qualified: 'bg-green-100 text-green-700',
  not_interested: 'bg-red-100 text-red-700',
  lost: 'bg-red-100 text-red-700',
  rejected: 'bg-red-100 text-red-700',
  closed: 'bg-slate-100 dark:bg-[#14223A] text-slate-700 dark:text-[#B4BFBA]',
};

export default function DashboardLeads() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  
  const [endDate, setEndDate] = useState('');
  const [draggedLeadId, setDraggedLeadId] = useState(null);
  const [viewMode, setViewMode] = useState('table');

  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 500);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  useEffect(() => { 
    if (authLoading) return;
    if (!user) router.push('/auth/login'); 
    else fetchLeads(); 
  }, [user, statusFilter, typeFilter, debouncedSearch, startDate, endDate]);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (typeFilter) params.type = typeFilter;
      if (debouncedSearch) params.search = debouncedSearch;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      let data;
      if (user?.role === 'vendor') {
        const res = await vendorInquiryAPI.getAll(params);
        data = res.data;
      } else {
        const res = await leadAPI.getMyLeads(params);
        data = res.data;
      }
      setLeads(data.data);
    } catch (err) { 
      console.error(err); 
    } finally { 
      setLoading(false); 
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await leadAPI.updateStatus(id, { status });
      setLeads(prev => prev.map(l => l._id === id ? { ...l, status } : l));
      toast.success('Lead status updated');
    } catch (err) { 
      console.error(err);
      toast.error('Failed to update lead status');
    }
  };

  const handleExport = async () => {
    try {
      const { data } = await leadAPI.export({ format: 'csv' });
      const blob = new Blob([data], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'leads.csv';
      a.click();
    } catch (err) { console.error(err); }
  };

  if (authLoading) return;
    if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col gap-8 px-4 lg:px-8 py-8 max-w-[1400px] mx-auto">
        
        <main className="flex-1 p-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">Lead Management</h1>
            <button onClick={handleExport} className="flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm w-full sm:w-auto">
              <FiDownload size={16} /> Export CSV
            </button>
          </div>

          {/* Analytics Header */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white dark:bg-[#14223A] p-5 rounded-xl border border-slate-200 dark:border-white/5 shadow-sm">
              <div className="flex items-center gap-3 text-slate-500 dark:text-[#B4BFBA] mb-2">
                <FiUsers size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">Total Leads</span>
              </div>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-[#F5F7F6]">{leads.length}</p>
            </div>
            <div className="bg-brand-50 dark:bg-brand-900/20 p-5 rounded-xl border border-brand-100 dark:border-brand-800/30 shadow-sm">
              <div className="flex items-center gap-3 text-brand-600 dark:text-brand-400 mb-2">
                <FiZap size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">New</span>
              </div>
              <p className="text-3xl font-extrabold text-brand-700 dark:text-brand-300">{leads.filter(l => !l.status || l.status === 'new').length}</p>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 p-5 rounded-xl border border-green-100 dark:border-green-800/30 shadow-sm">
              <div className="flex items-center gap-3 text-green-600 dark:text-green-400 mb-2">
                <FiStar size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">Interested</span>
              </div>
              <p className="text-3xl font-extrabold text-green-700 dark:text-green-300">{leads.filter(l => l.status === 'interested' || l.status === 'qualified').length}</p>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-5 rounded-xl border border-blue-100 dark:border-blue-800/30 shadow-sm">
              <div className="flex items-center gap-3 text-blue-600 dark:text-blue-400 mb-2">
                <FiAward size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">Closed</span>
              </div>
              <p className="text-3xl font-extrabold text-blue-700 dark:text-blue-300">{leads.filter(l => l.status === 'closed' || l.status === 'lost' || l.status === 'not_interested' || l.status === 'rejected').length}</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 bg-white dark:bg-[#14223A] p-4 rounded-xl border border-slate-200 dark:border-white/5 shadow-sm">
            {/* Search & Type Filters */}
            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <div className="relative flex-1 max-w-sm">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Search by name, email, or phone..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2.5 w-full bg-[#F4F6F9] dark:bg-[#14223A] border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-shadow"
                />
              </div>
              
              <div className="flex gap-2">
                <div className="relative">
                  <select 
                    value={typeFilter} 
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="appearance-none pl-4 pr-9 py-2.5 bg-[#F4F6F9] dark:bg-[#14223A] border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer font-medium text-slate-700 dark:text-[#B4BFBA]"
                  >
                    <option value="">All Inquiry Types</option>
                    <option value="property_inquiry">Property Inquiry</option>
                    <option value="vendor_inquiry">Vendor Inquiry</option>
                    <option value="contact">General Contact</option>
                  </select>
                  <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                </div>
                <div className="hidden md:flex gap-2">
                  <input 
                    type="date" 
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="px-3 py-2.5 bg-[#F4F6F9] dark:bg-[#14223A] border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-500 font-medium"
                  />
                  <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="px-3 py-2.5 bg-[#F4F6F9] dark:bg-[#14223A] border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-500 font-medium"
                  />
                </div>
              </div>
            </div>
            {user?.role === 'builder' && (
              <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1">
                <button 
                  onClick={() => setViewMode('table')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${viewMode === 'table' ? 'bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6] shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >
                  Table
                </button>
                <button 
                  onClick={() => setViewMode('kanban')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${viewMode === 'kanban' ? 'bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6] shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                >
                  Kanban
                </button>
              </div>
            )}
          </div>

          {(() => {
            if (loading) return (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="space-y-3">
                    <div className="h-10 bg-slate-200 dark:bg-[#14223A] rounded-lg animate-pulse mb-4"></div>
                    {[...Array(3)].map((_, j) => <div key={j} className="h-32 bg-slate-200 dark:bg-[#14223A] rounded-xl animate-pulse"></div>)}
                  </div>
                ))}
              </div>
            );
            

            if (viewMode === 'table') {
              return (
                <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                      <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-white/5 text-slate-500 dark:text-slate-400 font-semibold">
                        <tr>
                          <th className="px-6 py-4">Property Name</th>
                          <th className="px-6 py-4">Date & Time</th>
                          <th className="px-6 py-4">Message</th>
                          <th className="px-6 py-4">Name</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-white/5">
                        {leads.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                              No leads found.
                            </td>
                          </tr>
                        ) : (
                          leads.map(lead => (
                            <tr key={lead._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                              <td className="px-6 py-4 font-medium text-slate-900 dark:text-[#F5F7F6] max-w-[200px] truncate">
                                {typeof lead.property === 'object' ? lead.property?.title : 'General Inquiry'}
                              </td>
                              <td className="px-6 py-4 text-slate-600 dark:text-[#B4BFBA]">
                                {new Date(lead.createdAt).toLocaleString()}
                              </td>
                              <td className="px-6 py-4 text-slate-600 dark:text-[#B4BFBA] max-w-[300px] truncate" title={lead.message}>
                                {lead.message || '—'}
                              </td>
                              <td className="px-6 py-4 font-medium text-slate-900 dark:text-[#F5F7F6]">
                                {lead.name}
                              </td>
                              <td className="px-6 py-4 text-right space-x-2">
                                {lead.phone && (
                                  <a href={`tel:${lead.phone}`} className="inline-flex p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-brand-600 transition-colors">
                                    <FiPhone size={14} />
                                  </a>
                                )}
                                {lead.email && (
                                  <a href={`mailto:${lead.email}`} className="inline-flex p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-brand-600 transition-colors">
                                    <FiMail size={14} />
                                  </a>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            }

            // Kanban view
            const columns = [
              { id: 'new', label: 'New', color: 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-400' },
              { id: 'contacted', label: 'Contacted', color: 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400' },
              { id: 'qualified', label: 'Qualified', color: 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' },
              { id: 'closed', label: 'Closed', color: 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' },
              { id: 'rejected', label: 'Rejected', color: 'border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400' }
            ];

            return (
              <div className="flex gap-6 overflow-x-auto pb-4 snap-x">
                {columns.map(col => {
                  // Filter leads matching column status
                  const colLeads = leads.filter(l => {
                    const s = l.status || 'new';
                    if (col.id === 'new') return s === 'new';
                    if (col.id === 'contacted') return s === 'contacted';
                    if (col.id === 'qualified') return s === 'qualified' || s === 'interested';
                    if (col.id === 'closed') return s === 'closed' || s === 'won';
                    if (col.id === 'rejected') return s === 'rejected' || s === 'lost' || s === 'not_interested';
                    return false;
                  });
                  
                  return (
                    <div 
                      key={col.id} 
                      className="flex flex-col min-w-[280px] w-full md:w-[280px] snap-center"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggedLeadId) {
                          handleStatusUpdate(draggedLeadId, col.id);
                          setDraggedLeadId(null);
                        }
                      }}
                    >
                      {/* Column Header */}
                      <div className={`px-4 py-3 rounded-lg border-t-2 shadow-sm mb-4 flex items-center justify-between ${col.color}`}>
                        <h3 className="font-bold text-sm uppercase tracking-wider">{col.label}</h3>
                        <span className="bg-white/50 dark:bg-black/20 px-2 py-0.5 rounded-full text-xs font-bold">{colLeads.length}</span>
                      </div>
                      
                      {/* Column Cards */}
                      <div className="flex-1 space-y-3">
                        {colLeads.map(lead => (
                          <div 
                            key={lead._id} 
                            draggable
                            onDragStart={() => setDraggedLeadId(lead._id)}
                            onDragEnd={() => setDraggedLeadId(null)}
                            className={`bg-white dark:bg-[#14223A] rounded-xl border p-4 shadow-sm hover:shadow-md transition-shadow group cursor-grab active:cursor-grabbing ${draggedLeadId === lead._id ? 'opacity-50 border-brand-500' : 'border-slate-200 dark:border-white/5'}`}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-bold text-slate-900 dark:text-[#F5F7F6] text-sm">{lead.name}</h4>
                              <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-[#14223A] px-2 py-1 rounded-full uppercase tracking-wide">
                                {timeAgo(lead.createdAt)}
                              </span>
                            </div>
                            
                            {lead.property && (
                              <div className="mb-2 text-xs font-semibold text-brand-600 dark:text-brand-400 truncate">
                                🏠 {typeof lead.property === 'object' ? lead.property.title || 'Property Inquiry' : 'Property Inquiry'}
                              </div>
                            )}

                            <p className="text-xs text-slate-600 dark:text-[#B4BFBA] mb-4 line-clamp-2 leading-relaxed">
                              {lead.message || 'No message provided.'}
                            </p>
                            
                            <div className="flex items-center gap-3 mb-4">
                              {lead.phone && (
                                <a href={`tel:${lead.phone}`} className="w-8 h-8 rounded-full bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                                  <FiPhone size={12} />
                                </a>
                              )}
                              {lead.email && (
                                <a href={`mailto:${lead.email}`} className="w-8 h-8 rounded-full bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-500 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                                  <FiMail size={12} />
                                </a>
                              )}
                            </div>
                            
                            <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex items-center justify-between">
                              {(() => {
                                const currentStatus = (lead.status === 'qualified' || lead.status === 'interested')
                                  ? 'qualified'
                                  : (lead.status === 'lost' || lead.status === 'not_interested' || lead.status === 'rejected')
                                  ? 'rejected'
                                  : (lead.status === 'closed' || lead.status === 'won')
                                  ? 'closed'
                                  : (lead.status || 'new');

                                return (
                                  <select 
                                    value={currentStatus} 
                                    onChange={(e) => handleStatusUpdate(lead._id, e.target.value)} 
                                    className="text-xs font-semibold bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/5 text-slate-700 dark:text-[#B4BFBA] rounded-lg px-2 py-1.5 focus:outline-none focus:border-brand-500 cursor-pointer"
                                  >
                                    <option value="new">New</option>
                                    <option value="contacted">Contacted</option>
                                    <option value="qualified">Qualified</option>
                                    <option value="closed">Closed</option>
                                    <option value="rejected">Rejected</option>
                                  </select>
                                );
                              })()}
                              
                              {lead.userId && (
                                <button onClick={() => router.push(`/dashboard/chat?user=${lead.userId}`)} className="p-1.5 text-brand-600 hover:bg-brand-50 rounded-lg transition-colors tooltip-trigger" title="Quick Reply via Chat">
                                  <FiMessageSquare size={16} />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                        
                        {colLeads.length === 0 && (
                          <div className="border-2 border-dashed border-slate-200 dark:border-white/5 rounded-xl p-4 flex items-center justify-center text-slate-400 text-xs font-medium">
                            Drop leads here
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </main>
      </div>
    </div>
  );
}
