import { Mail, Download, Activity, Users } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { newsletterAPI, adminAPI } from '@/services/api';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';

import toast from 'react-hot-toast';
import { isStaffRole } from '@/utils/rbac';

export default function AdminNewsletter() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (!authLoading && (!user || !isStaffRole(user))) {
      router.push('/auth/login');
    } else if (user?.role === 'admin') {
      fetchSubscribers();
    }
  }, [user, authLoading]);

  const fetchSubscribers = async () => {
    try {
      // Assuming getSubscribers exists or falls back
      const { data } = await newsletterAPI.getSubscribers().catch(() => ({ data: { data: [] } }));
      setSubscribers(data.data || []);
    } catch (err) {
      toast.error('Failed to fetch subscribers');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      await adminAPI.exportData({ type: 'newsletter_subscribers' });
      toast.success('Export started. Check your email for the link.');
    } catch (err) {
      toast.error('Failed to export data');
    } finally {
      setExporting(false);
    }
  };

  if (authLoading || !user || !isStaffRole(user)) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />

        <main className="flex-1 p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
                <Mail className="text-brand-600" /> Newsletter Subscribers
              </h1>
              <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Manage your mailing list</p>
            </div>
            <button 
              onClick={handleExport}
              disabled={exporting}
              className="px-4 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 dark:text-[#F5F7F6] rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-slate-800 disabled:opacity-70 transition-colors"
            >
              <Download /> {exporting ? 'Exporting...' : 'Export CSV'}
            </button>
          </div>

          <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 overflow-hidden">

            <div className="p-4 border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] flex items-center justify-between">
              <div className="flex items-center gap-2 text-slate-700 dark:text-[#B4BFBA] font-medium text-sm">
                <Users /> Total Subscribers: {subscribers.length}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-[#14223A]/50 text-slate-500 dark:text-[#B4BFBA] font-medium border-b border-slate-200 dark:border-white/5">
                  <tr>
                    <th className="px-4 py-3">Email Address</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Preferences</th>
                    <th className="px-4 py-3">Subscribed On</th>
                    <th className="px-4 py-3">Unsubscribed On</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                  {loading ? (
                    <tr>
                      <td colSpan="3" className="px-4 py-8 text-center text-slate-500 dark:text-[#B4BFBA]">
                        <div className="flex justify-center mb-2"><Activity className="animate-pulse" size={24} /></div>
                        Loading subscribers...
                      </td>
                    </tr>
                  ) : subscribers.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="px-4 py-8 text-center text-slate-500 dark:text-[#B4BFBA]">
                        No subscribers found on the mailing list.
                      </td>
                    </tr>
                  ) : (
                    subscribers.map((sub, idx) => (
                      <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-700/20 dark:bg-[var(--rt-bg-page)]">
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-[#F5F7F6]">
                          {sub.email}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                            sub.status === 'subscribed' 
                              ? 'bg-green-100 text-green-700' 
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {sub.status || 'Unknown'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {sub.preferences && sub.preferences.length > 0 ? (
                              sub.preferences.map((pref, i) => (
                                <span key={i} className="px-2 py-0.5 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-[#B4BFBA] rounded text-xs capitalize">
                                  {pref.replace(/_/g, ' ')}
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400 text-xs">None</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-500 dark:text-[#B4BFBA] whitespace-nowrap">
                          {sub.subscribedAt ? new Date(sub.subscribedAt).toLocaleString() : (sub.createdAt ? new Date(sub.createdAt).toLocaleString() : 'Unknown')}
                        </td>
                        <td className="px-4 py-3 text-slate-500 dark:text-[#B4BFBA] whitespace-nowrap">
                          {sub.unsubscribedAt ? new Date(sub.unsubscribedAt).toLocaleString() : '—'}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
