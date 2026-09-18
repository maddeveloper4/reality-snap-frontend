import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { supportAPI } from '@/services/api';

import { FiPlus, FiMessageSquare, FiClock, FiCheckCircle } from 'react-icons/fi';

export default function SupportDashboard() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading) {
      if (user?.role === 'admin') {
        router.push('/admin/support');
      } else {
        fetchTickets();
      }
    }
  }, [user, authLoading]);

  const fetchTickets = async () => {
    try {
      const { data } = await supportAPI.getMyTickets();
      setTickets(data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return 'bg-amber-100 text-amber-700';
      case 'in_progress': return 'bg-blue-100 text-blue-700';
      case 'resolved': return 'bg-green-100 text-green-700';
      case 'closed': return 'bg-slate-100 dark:bg-[#112240] text-slate-700 dark:text-[#B8CDF4]';
      default: return 'bg-slate-100 dark:bg-[#112240] text-slate-700 dark:text-[#B8CDF4]';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
        
        
        <main className="flex-1 p-6 lg:p-8 bg-white dark:bg-[#112240] rounded-2xl border border-slate-200 dark:border-white/5">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">Help & Support</h1>
              <p className="text-sm text-slate-500 dark:text-[#B8CDF4]">Manage your support tickets and inquiries.</p>
            </div>
            <Link href="/dashboard/support/new" className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors">
              <FiPlus /> New Ticket
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => <div key={i} className="h-20 bg-slate-100 dark:bg-slate-700 animate-pulse rounded-xl"></div>)}
            </div>
          ) : tickets.length > 0 ? (
            <div className="space-y-4">
              {tickets.map((ticket) => (
                <Link key={ticket._id} href={`/dashboard/support/${ticket._id}`} className="block border border-slate-200 dark:border-white/5 rounded-xl p-5 hover:border-brand-500 transition-colors bg-white dark:bg-[#112240]">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-4">
                      <div className={`p-3 rounded-xl ${ticket.status === 'resolved' || ticket.status === 'closed' ? 'bg-green-50 text-green-600' : 'bg-brand-50 text-brand-600'}`}>
                        {ticket.status === 'resolved' || ticket.status === 'closed' ? <FiCheckCircle size={20} /> : <FiMessageSquare size={20} />}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-[#F5F7F6] mb-1">{ticket.subject}</h3>
                        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-[#B8CDF4]">
                          <span className="capitalize bg-slate-100 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-600 dark:text-[#B8CDF4]">
                            {ticket.category?.replace(/_/g, ' ')}
                          </span>
                          <span className="flex items-center gap-1"><FiClock size={12} /> {new Date(ticket.updatedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(ticket.status)}`}>
                      {ticket.status?.replace(/_/g, ' ')}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-slate-50 dark:bg-[#112240] rounded-xl border border-dashed border-slate-200 dark:border-white/5">
              <div className="w-16 h-16 bg-white dark:bg-[#112240] rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                <FiMessageSquare className="text-slate-400" size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-[#F5F7F6] mb-2">No support tickets</h3>
              <p className="text-slate-500 dark:text-[#B8CDF4] text-sm mb-6 max-w-md mx-auto">You haven't opened any support tickets yet. Need help with a listing or your account?</p>
              <Link href="/dashboard/support/new" className="px-6 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors">
                Create a Ticket
              </Link>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
