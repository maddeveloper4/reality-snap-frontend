import { Plus, List, Users, Eye, MessageSquare, Play, Briefcase, Clock } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI, leadAPI, vendorAPI, analyticsAPI } from '@/services/api';
import { formatPrice, timeAgo } from '@/utils/cn';
import { getDashboardLinks, VENDOR_CATEGORIES, getCategoryName } from '@/utils/dashboardNav';
import { getImageUrl } from '@/utils/media';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const isVendor = user?.role === 'vendor';
  const [listings, setListings] = useState([]);
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({ totalListings: 0, activeListings: 0, totalViews: 0, totalLeads: 0 });
  const [chartData, setChartData] = useState([
    { name: 'Week 1', views: 0, leads: 0 },
    { name: 'Week 2', views: 0, leads: 0 },
    { name: 'Week 3', views: 0, leads: 0 },
    { name: 'Week 4', views: 0, leads: 0 },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login?redirect=/dashboard');
      return;
    }
    if (user) {
      fetchDashboard();
    }
  }, [user, authLoading]);

  const fetchDashboard = async () => {
    try {
      if (user.role === 'vendor') {
        const { data } = await vendorAPI.getMyListings();
        const vendors = data.data || [];
        setListings(vendors);
        const totalViews = vendors.reduce((sum, v) => sum + (v.views || 0), 0);
        const totalLeads = vendors.reduce((sum, v) => sum + (v.inquiries || 0), 0);
        setStats({
          totalListings: vendors.length,
          activeListings: vendors.filter((v) => v.status === 'active').length,
          totalViews,
          totalLeads,
        });
        setChartData([
          { name: 'Week 1', views: Math.round(totalViews * 0.15), leads: Math.round(totalLeads * 0.15) },
          { name: 'Week 2', views: Math.round(totalViews * 0.25), leads: Math.round(totalLeads * 0.25) },
          { name: 'Week 3', views: Math.round(totalViews * 0.30), leads: Math.round(totalLeads * 0.30) },
          { name: 'Week 4', views: Math.round(totalViews * 0.30), leads: Math.round(totalLeads * 0.30) },
        ]);
      } else {
        const [listingsRes, leadsRes] = await Promise.all([
          propertyAPI.getMyListings({ limit: 5, sort: 'newest' }),
          leadAPI.getMyLeads({ limit: 5, sort: 'newest' })
        ]);
        setListings(listingsRes.data.data);
        setLeads(leadsRes.data.data);
        const totalViews = listingsRes.data.data?.reduce((sum, l) => sum + (l.views || 0), 0) || 0;
        const totalLeads = leadsRes.data.data?.length || 0;
        setStats({
          totalListings: listingsRes.data.data?.length || 0,
          activeListings: listingsRes.data.data?.filter((l) => l.status === 'active').length || 0,
          totalViews,
          totalLeads,
        });

        try {
          const analyticsRes = await analyticsAPI.getDashboard();
          const trend = analyticsRes.data?.data?.viewsTrend || [];
          if (trend.length > 0) {
            const chunkSize = Math.max(1, Math.ceil(trend.length / 4));
            const weeks = ['Week 1', 'Week 2', 'Week 3', 'Week 4'].map((name, i) => {
              const slice = trend.slice(i * chunkSize, (i + 1) * chunkSize);
              const v = slice.reduce((acc, curr) => acc + (curr.views || 0), 0);
              return { name, views: v, leads: Math.round(v * 0.08) };
            });
            setChartData(weeks);
          } else {
            setChartData([
              { name: 'Week 1', views: Math.round(totalViews * 0.15), leads: Math.round(totalLeads * 0.15) },
              { name: 'Week 2', views: Math.round(totalViews * 0.25), leads: Math.round(totalLeads * 0.25) },
              { name: 'Week 3', views: Math.round(totalViews * 0.30), leads: Math.round(totalLeads * 0.30) },
              { name: 'Week 4', views: Math.round(totalViews * 0.30), leads: Math.round(totalLeads * 0.30) },
            ]);
          }
        } catch {
          setChartData([
            { name: 'Week 1', views: Math.round(totalViews * 0.15), leads: Math.round(totalLeads * 0.15) },
            { name: 'Week 2', views: Math.round(totalViews * 0.25), leads: Math.round(totalLeads * 0.25) },
            { name: 'Week 3', views: Math.round(totalViews * 0.30), leads: Math.round(totalLeads * 0.30) },
            { name: 'Week 4', views: Math.round(totalViews * 0.30), leads: Math.round(totalLeads * 0.30) },
          ]);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || !user) return null;

  const sidebarLinks = getDashboardLinks(user.role);
  const newListingHref = isVendor ? '/dashboard/vendor-listing' : '/dashboard/create-listing';
  const listingsHref = isVendor ? '/dashboard/vendor-listings' : '/dashboard/listings';
  const statCards = isVendor
    ? [
      { label: 'Total Listings', subtext: 'Your total portfolio', value: stats.totalListings, icon: List, color: 'bg-brand-50 text-brand-600' },
      { label: 'Active Listings', subtext: 'Your live listings', value: stats.activeListings, icon: Play, color: 'bg-ink-50 text-ink-600' },
      { label: 'Total Views', subtext: 'Across your listings', value: stats.totalViews, icon: Eye, color: 'bg-cream-100 text-gold-600' },
      { label: 'Total Inquiries', subtext: 'From your listings', value: stats.totalLeads, icon: MessageSquare, color: 'bg-orange-50 text-orange-600' },
    ]
    : [
      { label: 'Total Listings', subtext: 'Properties you added', value: stats.totalListings, icon: List, color: 'bg-brand-50 text-brand-600' },
      { label: 'Active Listings', subtext: 'Your live properties', value: stats.activeListings, icon: Play, color: 'bg-ink-50 text-ink-600' },
      { label: 'Total Views', subtext: 'Across your listings', value: stats.totalViews, icon: Eye, color: 'bg-cream-100 text-gold-600' },
      { label: 'Total Leads', subtext: 'Your inquiries received', value: stats.totalLeads, icon: Users, color: 'bg-orange-50 text-orange-600' },
    ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
        {/* Sidebar */}

        {/* Main Content */}
        <main className="flex-1 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">Dashboard</h1>
            <Link href={newListingHref} className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">
              <Plus size={16} /> New Listing
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {statCards.map(({ label, subtext, value, icon: Icon, color }) => (
              <div key={label} className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-4 hover:border-brand-300 transition-colors">
                <div className={`w-10 h-10 rounded-lg ${color} dark:bg-opacity-20 flex items-center justify-center mb-3`}><Icon size={20} /></div>
                <div className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">{value}</div>
                <div className="text-sm font-medium text-slate-800 dark:text-[#F5F7F6] mt-1">{label}</div>
                {subtext && <div className="text-xs text-slate-400 mt-0.5">{subtext}</div>}
              </div>
            ))}
          </div>

          {/* Analytics Chart */}
          <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-6">Views & Leads (Last 30 Days)</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    itemStyle={{ fontWeight: 600 }}
                  />
                  <Line type="monotone" dataKey="views" name="Views" stroke="#0E9B00" strokeWidth={3} dot={{ r: 4, fill: '#0E9B00', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" dataKey="leads" name="Leads" stroke="#344186" strokeWidth={3} dot={{ r: 4, fill: '#344186', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Listings */}
          <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6]">Recent Listings</h2>
              <Link href={listingsHref} className="text-sm text-brand-600 hover:underline">View All</Link>
            </div>
            {listings.length === 0 ? (
              <p className="text-slate-500 dark:text-[#B4BFBA] text-sm py-8 text-center">No listings yet. {isVendor ? 'Create your first vendor listing!' : 'Create your first listing!'}</p>
            ) : isVendor ? (
              <div className="space-y-3">
                {listings.map((listing) => (
                  <div key={listing._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 dark:bg-[var(--rt-bg-page)]">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-brand-100 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center overflow-hidden">
                        {listing.logo ? <img src={getImageUrl(listing.logo)} alt="" className="w-full h-full object-cover" /> : <Briefcase size={18} />}
                      </div>
                      <div>
                        <Link href={`/vendors/${listing._id}`} className="text-sm font-medium text-slate-900 dark:text-[#F5F7F6] hover:text-brand-600">{listing.name}</Link>
                        <div className="text-xs text-slate-500 dark:text-[#B4BFBA]">{getCategoryName(listing.category)} | {listing.views || 0} views</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${listing.status === 'active' || listing.status === 'available' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : listing.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-slate-100 dark:bg-[#14223A] text-slate-600 dark:text-[#B4BFBA]'}`}>{listing.status}</span>
                      <Link href={`/dashboard/vendor-listing?id=${listing._id}`} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-400 hover:text-brand-600" title="View / Edit"><Eye size={14} /></Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {listings.map((listing) => (
                  <div key={listing._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 dark:bg-[var(--rt-bg-page)]">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-12 rounded-lg bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        {(() => {
                          const first = listing.media?.[0] || listing.images?.[0];
                          const rawUrl = typeof first === 'string' ? first : first?.url;
                          const coverUrl = getImageUrl(rawUrl);
                          return coverUrl ? (
                            <img src={coverUrl} alt="" className="w-full h-full object-cover" />
                          ) : null;
                        })()}
                      </div>
                      <div>
                        <Link href={`/properties/${listing._id}`} className="text-sm font-medium text-slate-900 dark:text-[#F5F7F6] hover:text-brand-600">{listing.title}</Link>
                        <div className="text-xs text-slate-500 dark:text-[#B4BFBA]">{formatPrice(listing.price)} | {listing.views || 0} views</div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <span className={`px-2 py-0.5 text-xs rounded-full ${listing.status === 'active' || listing.status === 'available' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : listing.status === 'pending' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-slate-100 dark:bg-[#14223A] text-slate-600 dark:text-[#B4BFBA]'}`}>{listing.status}</span>
                      {(() => {
                        const expiryDate = listing.expiresAt ? new Date(listing.expiresAt) : new Date(new Date(listing.createdAt || Date.now()).getTime() + 45 * 24 * 60 * 60 * 1000);
                        return (
                          <div className={`flex items-center gap-1 text-[11px] font-medium text-red-500`}>
                            <Clock size={12} />
                            Expires: {expiryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Leads */}
          {!isVendor && (
            <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6]">Recent Leads</h2>
                <Link href="/dashboard/leads" className="text-sm text-brand-600 hover:underline">View All</Link>
              </div>
              {leads.length === 0 ? (
                <p className="text-slate-500 dark:text-[#B4BFBA] text-sm py-8 text-center">No leads yet.</p>
              ) : (
                <div className="space-y-3">
                  {leads.map((lead) => (
                    <div key={lead._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 dark:bg-[var(--rt-bg-page)]">
                      <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-[#F5F7F6]">{lead.name || lead.buyer?.name || 'Unknown Lead'}</div>
                        {lead.email && <div className="text-xs text-slate-600 dark:text-[#B4BFBA]">{lead.email}</div>}
                        <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{lead.type ? `${lead.type.replace(/_/g, ' ')} | ` : ''}{timeAgo(lead.createdAt)}</div>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full ${lead.status === 'new' ? 'bg-brand-100 text-brand-700' : lead.status === 'contacted' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>{lead.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
