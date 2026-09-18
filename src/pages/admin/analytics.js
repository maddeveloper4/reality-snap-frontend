import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { adminAPI } from '@/services/api';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { FiUsers, FiShield, FiDollarSign, FiTrendingUp, FiBarChart2, FiSettings, FiFileText, FiPackage, FiLogOut, FiActivity, FiSearch, FiMapPin } from 'react-icons/fi';

export default function AdminAnalytics() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) router.push('/auth/login');
    if (user?.role === 'admin') fetchAnalytics();
  }, [user, authLoading]);

  const fetchAnalytics = async () => {
    try {
      const { data } = await adminAPI.getAnalytics();
      setAnalytics(data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  if (authLoading || !user || user.role !== 'admin') return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />

        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-6">Platform Analytics</h1>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">{[...Array(4)].map((_, i) => <div key={i} className="h-28 bg-slate-200 dark:bg-[#112240] rounded-xl animate-pulse"></div>)}</div>
          ) : (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-5">
                  <FiUsers className="text-brand-500 mb-2" size={20} />
                  <p className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">{analytics?.dau || 0}</p>
                  <p className="text-xs text-slate-500 dark:text-[#B8CDF4]">Daily Active Users</p>
                </div>
                <div className="bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-5">
                  <FiActivity className="text-ink-500 mb-2" size={20} />
                  <p className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">{analytics?.mau || 0}</p>
                  <p className="text-xs text-slate-500 dark:text-[#B8CDF4]">Monthly Active Users</p>
                </div>
                <div className="bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-5">
                  <FiSearch className="text-orange-500 mb-2" size={20} />
                  <p className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">{analytics?.totalSearches || 0}</p>
                  <p className="text-xs text-slate-500 dark:text-[#B8CDF4]">Total Searches</p>
                </div>
                <div className="bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-5">
                  <FiTrendingUp className="text-gold-500 mb-2" size={20} />
                  <p className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">{analytics?.conversionRate || '0%'}</p>
                  <p className="text-xs text-slate-500 dark:text-[#B8CDF4]">Lead Conversion Rate</p>
                </div>
              </div>

              {analytics?.topLocalities?.length > 0 && (
                <div className="bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-6">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4 flex items-center gap-2"><FiMapPin /> Top Localities</h2>
                  <div className="space-y-3">
                    {analytics.topLocalities.map((loc, i) => (
                      <div key={i} className="flex items-center gap-4">
                        <span className="text-sm font-medium text-slate-400 w-6">{i + 1}.</span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-medium text-slate-900 dark:text-[#F5F7F6]">{loc.name || loc._id}</span>
                            <span className="text-sm text-slate-500 dark:text-[#B8CDF4]">{loc.count} properties</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2">
                            <div className="bg-brand-500 h-2 rounded-full" style={{ width: `${Math.min(100, (loc.count / (analytics.topLocalities[0]?.count || 1)) * 100)}%` }}></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid lg:grid-cols-2 gap-6">
                {analytics?.searchTrends?.length > 0 && (
                  <div className="bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-6">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4 flex items-center gap-2"><FiSearch /> Search Trends</h2>
                    <div className="space-y-2">
                      {analytics.searchTrends.map((trend, i) => (
                        <div key={i} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                          <span className="text-sm text-slate-700 dark:text-[#B8CDF4]">{trend.term || trend._id}</span>
                          <span className="text-sm font-medium text-slate-900 dark:text-[#F5F7F6]">{trend.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {analytics?.leadFunnel && (
                  <div className="bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-6">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4">Lead Funnel</h2>
                    <div className="space-y-3">
                      {Object.entries(analytics.leadFunnel).map(([stage, count]) => (
                        <div key={stage} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                          <span className="text-sm capitalize text-slate-700 dark:text-[#B8CDF4]">{stage.replace(/_/g, ' ')}</span>
                          <span className="text-sm font-bold text-slate-900 dark:text-[#F5F7F6]">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {analytics?.userGrowth?.length > 0 && (
                  <div className="bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-6 lg:col-span-2">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4">User Growth</h2>
                    <div className="grid grid-cols-7 gap-2">
                      {analytics.userGrowth.map((point, i) => (
                        <div key={i} className="text-center">
                          <div className="bg-brand-100 dark:bg-brand-900/30 rounded-lg p-3 mb-1">
                            <div className="text-sm font-bold text-brand-600">{point.count}</div>
                          </div>
                          <div className="text-xs text-slate-500 dark:text-[#B8CDF4]">{point.label || point._id}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
