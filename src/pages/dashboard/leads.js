import { useState, useEffect } from 'react';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { leadAPI, vendorInquiryAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';
import { FiBarChart2, FiUsers, FiSettings, FiList, FiDollarSign, FiPlus, FiEdit2, FiTrash2, FiEye, FiHome, FiHeart, FiPhone, FiMail, FiDownload, FiFilter, FiCheck, FiStar, FiZap, FiAward, FiLock, FiBell, FiMoreVertical, FiMapPin, FiCheckCircle, FiClock, FiSearch, FiChevronDown, FiUploadCloud } from 'react-icons/fi';


const statusColors = {
  new: 'bg-brand-100 text-brand-700',
  contacted: 'bg-yellow-100 text-yellow-700',
  interested: 'bg-green-100 text-green-700',
  not_interested: 'bg-red-100 text-red-700',
  closed: 'bg-slate-100 text-slate-700',
};

export default function DashboardLeads() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => { if (authLoading) return;
    if (!user) router.push('/auth/login'); else fetchLeads(); }, [user]);

  const fetchLeads = async () => {
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      let data;
      if (user?.role === 'vendor') {
        const res = await vendorInquiryAPI.getAll(params);
        data = res.data;
      } else {
        const res = await leadAPI.getMyLeads(params);
        data = res.data;
      }
      setLeads(data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => { if (user) fetchLeads(); }, [statusFilter]);

  const handleStatusUpdate = async (id, status) => {
    try {
      await leadAPI.updateStatus(id, { status });
      setLeads(leads.map(l => l._id === id ? { ...l, status } : l));
    } catch (err) { console.error(err); }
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
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
        <DashboardSidebar />

        <main className="flex-1 p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Leads</h1>
            <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800"><FiDownload size={16} /> Export</button>
          </div>

          <div className="flex gap-2 mb-4">
            {['', 'new', 'contacted', 'interested', 'closed'].map((s) => (
              <button key={s} onClick={() => setStatusFilter(s)} className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${statusFilter === s ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
                {s || 'All'}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>)}</div>
          ) : leads.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
              <FiUsers className="mx-auto text-slate-300 mb-4" size={48} />
              <p className="text-slate-500">No leads yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {leads.map((lead) => (
                <div key={lead._id} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-medium text-slate-900 dark:text-white">{lead.name}</h3>
                        <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${statusColors[lead.status] || statusColors.new}`}>{lead.status?.replace(/_/g, ' ')}</span>
                        <span className="text-xs text-slate-400 capitalize">{lead.type?.replace(/_/g, ' ')}</span>
                      </div>
                      <p className="text-sm text-slate-500 line-clamp-1">{lead.message}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-slate-400">
                        {lead.email && <a href={`mailto:${lead.email}`} className="flex items-center gap-1 hover:text-brand-500"><FiMail size={10} /> {lead.email}</a>}
                        {lead.phone && <a href={`tel:${lead.phone}`} className="flex items-center gap-1 hover:text-brand-500"><FiPhone size={10} /> {lead.phone}</a>}
                        <span>{timeAgo(lead.createdAt)}</span>
                      </div>
                    </div>
                    <select value={lead.status} onChange={(e) => handleStatusUpdate(lead._id, e.target.value)} className="px-2 py-1 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                      <option value="new">New</option><option value="contacted">Contacted</option><option value="interested">Interested</option><option value="not_interested">Not Interested</option><option value="closed">Closed</option>
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
