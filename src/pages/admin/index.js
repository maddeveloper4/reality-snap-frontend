import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { adminAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import { FiHome, FiUsers, FiList, FiDollarSign, FiBarChart2, FiSettings, FiShield, FiFileText, FiPackage, FiLogOut, FiCheckCircle, FiXCircle, FiClock, FiTrendingUp, FiAlertTriangle, FiDownload, FiEye } from 'react-icons/fi';

export default function AdminDashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({});
  const [moderationQueue, setModerationQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && (!user || !['admin', 'moderator', 'content_manager'].includes(user.role))) {
      router.push('/auth/login');
    }
    if (user?.role === 'admin') fetchDashboard();
  }, [user, authLoading]);

  const fetchDashboard = async () => {
    try {
      const [dashRes, modRes] = await Promise.all([adminAPI.getDashboard(), adminAPI.getModerationQueue()]);
      setStats(dashRes.data.data);
      setModerationQueue(modRes.data.data?.slice(0, 5) || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleModerate = async (id, action) => {
    try {
      await adminAPI.moderateProperty(id, { action, reason: action === 'reject' ? 'Does not meet listing standards' : '' });
      setModerationQueue(moderationQueue.filter((p) => p._id !== id));
    } catch (err) { console.error(err); }
  };

  if (authLoading || !user || !['admin', 'moderator', 'content_manager'].includes(user.role)) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        {/* Sidebar */}
        <AdminSidebar />

        {/* Main Content */}
        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-6">Admin Dashboard</h1>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Users', value: stats.totalUsers, icon: FiUsers, color: 'text-brand-600 bg-brand-50' },
              { label: 'Total Projects', value: stats.totalProjects, icon: FiList, color: 'text-ink-600 bg-ink-50' },
              { label: 'Total Revenue', value: formatPrice(stats.totalRevenue || 0), icon: FiDollarSign, color: 'text-gold-600 bg-cream-100' },
              { label: 'Active Subscriptions', value: stats.activeSubscriptions, icon: FiPackage, color: 'text-orange-600 bg-orange-50' },
              { label: 'Total Properties', value: stats.totalProperties, icon: FiHome, color: 'text-brand-600 bg-brand-50' },
              { label: 'Total Leads', value: stats.totalLeads, icon: FiTrendingUp, color: 'text-ink-600 bg-ink-50' },
              { label: 'Active Vendors', value: stats.totalVendors || 0, icon: FiSettings, color: 'text-gold-600 bg-cream-100' },
              { label: 'Daily Active Users', value: stats.dailyActiveUsers || 0, icon: FiUsers, color: 'text-orange-600 bg-orange-50' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-4">
                <div className={`w-10 h-10 rounded-lg ${color} dark:bg-opacity-20 flex items-center justify-center mb-3`}><Icon size={20} /></div>
                <div className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6]">{value ?? '-'}</div>
                <div className="text-xs text-slate-500 dark:text-[#B4BFBA]">{label}</div>
              </div>
            ))}
          </div>

          {/* Moderation Queue */}
          <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2"><FiShield /> Moderation Queue</h2>
              <Link href="/admin/moderation" className="text-sm text-brand-600 hover:underline">View All</Link>
            </div>
            {moderationQueue.length === 0 ? (
              <p className="text-slate-500 dark:text-[#B4BFBA] text-sm text-center py-6">No pending properties to review</p>
            ) : (
              <div className="space-y-3">
                {moderationQueue.map((property) => (
                  <div key={property._id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-[#F5F7F6]">{property.title}</div>
                      <div className="text-xs text-slate-500 dark:text-[#B4BFBA]">by {property.owner?.name} | {property.address?.city}</div>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/properties/${property._id}`} target="_blank" className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200"><FiEye size={16} /></Link>
                      <button onClick={() => handleModerate(property._id, 'approve')} className="p-2 bg-green-100 text-green-600 rounded-lg hover:bg-green-200"><FiCheckCircle size={16} /></button>
                      <button onClick={() => handleModerate(property._id, 'reject')} className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"><FiXCircle size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-3 gap-4">
            <Link href="/admin/users" className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 hover:shadow-md transition">
              <FiUsers className="text-brand-600 mb-3" size={24} />
              <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6]">Manage Users</h3>
              <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mt-1">Search, activate, suspend, or manage user accounts and roles</p>
            </Link>
            <Link href="/admin/revenue" className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 hover:shadow-md transition">
              <FiDollarSign className="text-gold-600 mb-3" size={24} />
              <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6]">Revenue Reports</h3>
              <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mt-1">View MRR, subscription analytics, and financial reporting</p>
            </Link>
            <Link href="/admin/analytics" className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 hover:shadow-md transition">
              <FiBarChart2 className="text-ink-600 mb-3" size={24} />
              <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6]">Platform Analytics</h3>
              <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mt-1">DAU/MAU, top localities, lead funnels, and search trends</p>
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
