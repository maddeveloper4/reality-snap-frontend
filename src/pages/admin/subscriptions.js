import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { adminAPI } from '@/services/api';
import { formatPrice, timeAgo } from '@/utils/cn';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { FiUsers, FiShield, FiDollarSign, FiTrendingUp, FiBarChart2, FiSettings, FiFileText, FiPackage, FiLogOut } from 'react-icons/fi';

export default function AdminSubscriptions() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) router.push('/auth/login');
    if (user?.role === 'admin') fetchSubscriptions();
  }, [user, authLoading]);

  const fetchSubscriptions = async () => {
    try {
      const { data } = await adminAPI.getSubscriptions();
      setSubscriptions(data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  if (authLoading || !user || user.role !== 'admin') return null;

  const planCounts = subscriptions.reduce((acc, sub) => { 
    const plan = sub.plan || 'free';
    acc[plan] = (acc[plan] || 0) + 1; 
    return acc; 
  }, {});

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />

        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-6">Subscriptions</h1>

          <div className="grid sm:grid-cols-4 gap-4 mb-6">
            {['free', 'silver', 'gold', 'platinum'].map((plan) => (
              <div key={plan} className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-5">
                <p className="text-sm text-slate-500 dark:text-[#B4BFBA] capitalize">{plan}</p>
                <p className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">{planCounts[plan] || 0}</p>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A]">
                <th className="text-left px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">User</th>
                <th className="text-left px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Plan</th>
                <th className="text-left px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Status</th>
                <th className="text-left px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Amount</th>
                <th className="text-left px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">Expires</th>
              </tr></thead>
              <tbody>
                {subscriptions.map((sub) => {
                  const subPlan = sub.plan || 'Free';
                  const subStatus = sub.status || 'N/A';
                  const subAmount = sub.amount || 0;
                  const expires = sub.endDate;
                  
                  return (
                  <tr key={sub._id} className="border-b border-slate-100 dark:border-white/5/50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 dark:text-[#F5F7F6]">{sub.user?.name || 'N/A'}</div>
                      <div className="text-xs text-slate-500 dark:text-[#B4BFBA]">{sub.user?.email || 'N/A'}</div>
                    </td>
                    <td className="px-4 py-3 capitalize font-medium text-slate-900 dark:text-[#F5F7F6]">{subPlan}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${subStatus === 'active' ? 'bg-green-100 text-green-700' : subStatus === 'expired' ? 'bg-red-100 text-red-700' : 'bg-slate-100 dark:bg-[#14223A] text-slate-700 dark:text-[#B4BFBA]'}`}>{subStatus}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-[#B4BFBA]">{subAmount > 0 ? formatPrice(subAmount) : '-'}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-[#B4BFBA] text-xs">{expires ? new Date(expires).toLocaleDateString('en-IN') : 'N/A'}</td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
            {subscriptions.length === 0 && !loading && <p className="text-center py-8 text-sm text-slate-500 dark:text-[#B4BFBA]">No subscriptions found.</p>}
          </div>
        </main>
      </div>
    </div>
  );
}
