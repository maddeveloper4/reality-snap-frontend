import { Users, Shield, DollarSign, TrendingUp, BarChart2, Settings, FileText, Package, LogOut, Calendar } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { adminAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { isStaffRole } from '@/utils/rbac';

export default function AdminRevenue() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [revenue, setRevenue] = useState(null);
  const [period, setPeriod] = useState('monthly');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || !isStaffRole(user))) router.push('/auth/login');
    if (user?.role === 'admin') fetchRevenue();
  }, [user, authLoading, period]);

  const fetchRevenue = async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getRevenue({ period });
      setRevenue(data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  if (authLoading || !user || !isStaffRole(user)) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />

        <main className="flex-1 p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">Revenue</h1>
            <div className="flex gap-2">
              {['daily', 'weekly', 'monthly'].map((p) => (
                <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${period === p ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-[#14223A] text-slate-600 dark:text-[#B4BFBA]'}`}>{p.charAt(0).toUpperCase() + p.slice(1)}</button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-4 gap-4 mb-6">{[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-slate-200 dark:bg-[#14223A] rounded-xl animate-pulse"></div>)}</div>
          ) : (
            <>
              <div className="grid sm:grid-cols-4 gap-4 mb-6">
                <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-5">
                  <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-1">Total Revenue</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">{formatPrice(revenue?.financials?.totalRevenue || 0)}</p>
                </div>
                <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-5">
                  <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-1">MRR</p>
                  <p className="text-2xl font-bold text-green-600">{formatPrice(revenue?.financials?.mrr || 0)}</p>
                </div>
                <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-5">
                  <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-1">ARR</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">{formatPrice(revenue?.financials?.arr || 0)}</p>
                </div>
                <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-5">
                  <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-1">Successful Transactions</p>
                  <p className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">{revenue?.financials?.totalSuccessfulTransactions || 0}</p>
                </div>
              </div>

              {revenue?.activeSubscribers && (
                <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4">Active Subscribers by Plan</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {Object.entries(revenue.activeSubscribers).map(([plan, count]) => (
                      <div key={plan} className="text-center p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <p className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">{count}</p>
                        <p className="text-xs text-slate-500 dark:text-[#B4BFBA] capitalize mt-1">{plan}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {revenue?.financials && (
                <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4">Financial Summary</h2>
                  <div className="space-y-3">
                    {[
                      { label: 'Total Discount Given', value: formatPrice(revenue.financials.totalDiscountGiven || 0) },
                      { label: 'Estimated GST', value: formatPrice(revenue.financials.estimatedGst || 0) },
                      { label: 'Total Transactions', value: revenue.financials.totalTransactions || 0 },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <p className="text-sm font-medium text-slate-900 dark:text-[#F5F7F6]">{item.label}</p>
                        <p className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{item.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {revenue?.recentPayments?.length > 0 && (
                <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4">Recent Payments</h2>
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-slate-200 dark:border-white/5">
                      <th className="text-left py-2 text-slate-500 dark:text-[#B4BFBA] font-medium">User</th>
                      <th className="text-left py-2 text-slate-500 dark:text-[#B4BFBA] font-medium">Plan</th>
                      <th className="text-left py-2 text-slate-500 dark:text-[#B4BFBA] font-medium">Amount</th>
                      <th className="text-left py-2 text-slate-500 dark:text-[#B4BFBA] font-medium">Date</th>
                    </tr></thead>
                    <tbody>
                      {revenue.recentPayments.map((p, i) => (
                        <tr key={i} className="border-b border-slate-100 dark:border-white/5/50">
                          <td className="py-2 text-slate-900 dark:text-[#F5F7F6]">{p.user?.name || 'N/A'}</td>
                          <td className="py-2 capitalize text-slate-600 dark:text-[#B4BFBA]">{p.plan}</td>
                          <td className="py-2 font-medium">{formatPrice(p.amount)}</td>
                          <td className="py-2 text-slate-500 dark:text-[#B4BFBA]">{new Date(p.createdAt).toLocaleDateString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
