import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { leadAPI, vendorInquiryAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';
import { FiBarChart2, FiUsers, FiSettings, FiList, FiDollarSign, FiPlus, FiEdit2, FiTrash2, FiEye, FiHome, FiHeart, FiPhone, FiMail, FiDownload, FiFilter, FiCheck, FiStar, FiZap, FiAward, FiLock, FiUnlock, FiBell, FiMoreVertical, FiMapPin, FiCheckCircle, FiClock, FiSearch, FiChevronDown, FiUploadCloud, FiMessageSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';
import LeadsMarketplace from '@/components/dashboard/LeadsMarketplace';


const statusColors = {
  new: 'bg-brand-100 text-brand-700',
  contacted: 'bg-yellow-100 text-yellow-700',
  interested: 'bg-green-100 text-green-700',
  qualified: 'bg-green-100 text-green-700',
  not_interested: 'bg-red-100 text-red-700',
  lost: 'bg-red-100 text-red-700',
  rejected: 'bg-red-100 text-red-700',
  closed: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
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
  const [activeTab, setActiveTab] = useState('pipeline');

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
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Lead Management</h1>
            <button onClick={handleExport} className="flex items-center justify-center gap-2 px-4 py-2.5 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm w-full sm:w-auto">
              <FiDownload size={16} /> Export CSV
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center gap-2 p-1 bg-slate-200/50 dark:bg-slate-800 rounded-xl max-w-fit mb-8">
            <button
              onClick={() => setActiveTab('pipeline')}
              className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${
                activeTab === 'pipeline' 
                  ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-700/50'
              }`}
            >
              My Pipeline
            </button>
            <button
              onClick={() => setActiveTab('marketplace')}
              className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${
                activeTab === 'marketplace' 
                  ? 'bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm' 
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-700/50'
              }`}
            >
              <FiUnlock size={14} />
              Marketplace
            </button>
          </div>

          {/* Content Area */}
          {activeTab === 'marketplace' ? (
            <LeadsMarketplace onPurchaseSuccess={fetchLeads} />
          ) : (
            <>
              {/* Analytics Header (Only in Pipeline view) */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 mb-2">
                <FiUsers size={18} />
                <span className="text-xs font-bold uppercase tracking-wider">Total Leads</span>
              </div>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{leads.length}</p>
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

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
            {/* Search & Type Filters */}
            <div className="flex flex-col sm:flex-row gap-3 w-full">
              <div className="relative flex-1 max-w-sm">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                <input 
                  type="text" 
                  placeholder="Search by name, email, or phone..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-4 py-2.5 w-full bg-[#F4F6F9] dark:bg-slate-800 border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition-shadow"
                />
              </div>
              
              <div className="flex gap-2">
                <div className="relative">
                  <select 
                    value={typeFilter} 
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="appearance-none pl-4 pr-9 py-2.5 bg-[#F4F6F9] dark:bg-slate-800 border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer font-medium text-slate-700 dark:text-slate-300"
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
                    className="px-3 py-2.5 bg-[#F4F6F9] dark:bg-slate-800 border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-500 font-medium"
                  />
                  <input 
                    type="date" 
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="px-3 py-2.5 bg-[#F4F6F9] dark:bg-slate-800 border-none rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 text-slate-500 font-medium"
                  />
                </div>
              </div>
            </div>
          </div>

          {(() => {
            if (loading) return (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="space-y-3">
                    <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse mb-4"></div>
                    {[...Array(3)].map((_, j) => <div key={j} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>)}
                  </div>
                ))}
              </div>
            );
            
            if (leads.length === 0) return (
              <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
                <FiUsers className="mx-auto text-slate-300 mb-4" size={48} />
                <p className="text-slate-500 dark:text-slate-400 text-lg font-medium">{searchTerm || typeFilter || startDate || endDate ? 'No leads match your search' : 'Your pipeline is empty'}</p>
                <p className="text-sm text-slate-400 mt-2">When users contact you, their inquiries will appear here.</p>
              </div>
            );
            
            const columns = [
              { id: 'new', label: 'New Lead', color: 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-400' },
              { id: 'contacted', label: 'Contacted', color: 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400' },
              { id: 'interested', label: 'Interested / Qualified', color: 'border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400' },
              { id: 'closed', label: 'Closed / Won / Lost', color: 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400' }
            ];

            return (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 overflow-x-auto pb-4">
                {columns.map(col => {
                  // Filter leads matching column status
                  const colLeads = leads.filter(l => {
                    const s = l.status || 'new';
                    if (col.id === 'new') return s === 'new';
                    if (col.id === 'contacted') return s === 'contacted';
                    if (col.id === 'interested') return s === 'interested' || s === 'qualified';
                    if (col.id === 'closed') return s === 'closed' || s === 'lost' || s === 'not_interested' || s === 'rejected';
                    return false;
                  });
                  
                  return (
                    <div key={col.id} className="flex flex-col min-w-[280px]">
                      {/* Column Header */}
                      <div className={`px-4 py-3 rounded-lg border-t-2 shadow-sm mb-4 flex items-center justify-between ${col.color}`}>
                        <h3 className="font-bold text-sm uppercase tracking-wider">{col.label}</h3>
                        <span className="bg-white/50 dark:bg-black/20 px-2 py-0.5 rounded-full text-xs font-bold">{colLeads.length}</span>
                      </div>
                      
                      {/* Column Cards */}
                      <div className="flex-1 space-y-3">
                        {colLeads.map(lead => (
                          <div key={lead._id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm hover:shadow-md transition-shadow group">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-bold text-slate-900 dark:text-white text-sm">{lead.name}</h4>
                              <span className="text-[10px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-full uppercase tracking-wide">
                                {timeAgo(lead.createdAt)}
                              </span>
                            </div>
                            
                            <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 line-clamp-2 leading-relaxed">
                              {lead.message || 'No message provided.'}
                            </p>
                            
                            <div className="flex items-center gap-3 mb-4">
                              {lead.phone && (
                                <a href={`tel:${lead.phone}`} className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                                  <FiPhone size={12} />
                                </a>
                              )}
                              {lead.email && (
                                <a href={`mailto:${lead.email}`} className="w-8 h-8 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 hover:text-brand-600 dark:hover:text-brand-400 transition-colors">
                                  <FiMail size={12} />
                                </a>
                              )}
                            </div>
                            
                            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                              {(() => {
                                const currentStatus = (lead.status === 'qualified' || lead.status === 'interested')
                                  ? 'qualified'
                                  : (lead.status === 'lost' || lead.status === 'not_interested' || lead.status === 'rejected')
                                  ? 'lost'
                                  : (lead.status || 'new');

                                return (
                                  <select 
                                    value={currentStatus} 
                                    onChange={(e) => handleStatusUpdate(lead._id, e.target.value)} 
                                    className="text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-lg px-2 py-1.5 focus:outline-none focus:border-brand-500 cursor-pointer"
                                  >
                                    <option value="new">New</option>
                                    <option value="contacted">Contacted</option>
                                    <option value="qualified">Qualified / Interested</option>
                                    <option value="lost">Lost / Rejected</option>
                                    <option value="closed">Won / Closed</option>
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
                          <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-center justify-center text-slate-400 text-xs font-medium">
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
          </>
          )}
        </main>
      </div>
    </div>
  );
}
