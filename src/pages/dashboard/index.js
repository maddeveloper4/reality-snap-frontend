import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI, leadAPI, vendorAPI } from '@/services/api';
import { formatPrice, timeAgo } from '@/utils/cn';
import { getDashboardLinks, VENDOR_CATEGORIES } from '@/utils/dashboardNav';
import { FiPlus, FiList, FiUsers, FiEye, FiMessageSquare,  FiPlay, FiBriefcase } from 'react-icons/fi';

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const isVendor = user?.role === 'vendor';
  const [listings, setListings] = useState([]);
  const [leads, setLeads] = useState([]);
  const [stats, setStats] = useState({ totalListings: 0, activeListings: 0, totalViews: 0, totalLeads: 0 });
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
        setStats({
          totalListings: vendors.length,
          activeListings: vendors.filter((v) => v.status === 'active').length,
          totalViews: vendors.reduce((sum, v) => sum + (v.views || 0), 0),
          totalLeads: vendors.reduce((sum, v) => sum + (v.inquiries || 0), 0),
        });
      } else {
        const [listingsRes, leadsRes] = await Promise.all([
          propertyAPI.getMyListings({ limit: 5, sort: 'newest' }),
          leadAPI.getMyLeads({ limit: 5, sort: 'newest' })
        ]);
        setListings(listingsRes.data.data);
        setLeads(leadsRes.data.data);
        setStats({
          totalListings: listingsRes.data.data?.length || 0,
          activeListings: listingsRes.data.data?.filter((l) => l.status === 'active').length || 0,
          totalViews: listingsRes.data.data?.reduce((sum, l) => sum + (l.views || 0), 0) || 0,
          totalLeads: leadsRes.data.data?.length || 0,
        });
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
      { label: 'Total Listings', subtext: 'Your total portfolio', value: stats.totalListings, icon: FiList, color: 'bg-brand-50 text-brand-600' },
      { label: 'Active Listings', subtext: 'Your live listings', value: stats.activeListings, icon: FiPlay, color: 'bg-ink-50 text-ink-600' },
      { label: 'Total Views', subtext: 'Across your listings', value: stats.totalViews, icon: FiEye, color: 'bg-cream-100 text-gold-600' },
      { label: 'Total Inquiries', subtext: 'From your listings', value: stats.totalLeads, icon: FiMessageSquare, color: 'bg-orange-50 text-orange-600' },
    ]
    : [
      { label: 'Total Listings', subtext: 'Properties you added', value: stats.totalListings, icon: FiList, color: 'bg-brand-50 text-brand-600' },
      { label: 'Active Listings', subtext: 'Your live properties', value: stats.activeListings, icon: FiPlay, color: 'bg-ink-50 text-ink-600' },
      { label: 'Total Views', subtext: 'Across your listings', value: stats.totalViews, icon: FiEye, color: 'bg-cream-100 text-gold-600' },
      { label: 'Total Leads', subtext: 'Your inquiries received', value: stats.totalLeads, icon: FiUsers, color: 'bg-orange-50 text-orange-600' },
    ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
        {/* Sidebar */}

        {/* Main Content */}
        <main className="flex-1 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
            <Link href={newListingHref} className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">
              <FiPlus size={16} /> New Listing
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {statCards.map(({ label, subtext, value, icon: Icon, color }) => (
              <div key={label} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 hover:border-brand-300 transition-colors">
                <div className={`w-10 h-10 rounded-lg ${color} dark:bg-opacity-20 flex items-center justify-center mb-3`}><Icon size={20} /></div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white">{value}</div>
                <div className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-1">{label}</div>
                {subtext && <div className="text-xs text-slate-400 mt-0.5">{subtext}</div>}
              </div>
            ))}
          </div>

          {/* Recent Listings */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Recent Listings</h2>
              <Link href={listingsHref} className="text-sm text-brand-600 hover:underline">View All</Link>
            </div>
            {listings.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 text-sm py-8 text-center">No listings yet. {isVendor ? 'Create your first vendor listing!' : 'Create your first listing!'}</p>
            ) : isVendor ? (
              <div className="space-y-3">
                {listings.map((listing) => (
                  <div key={listing._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-brand-100 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center overflow-hidden">
                        {listing.logo ? <img src={listing.logo} alt="" className="w-full h-full object-cover" /> : <FiBriefcase size={18} />}
                      </div>
                      <div>
                        <Link href={`/vendors/${listing._id}`} className="text-sm font-medium text-slate-900 dark:text-white hover:text-brand-600">{listing.name}</Link>
                        <div className="text-xs text-slate-500 dark:text-slate-400 capitalize">{(VENDOR_CATEGORIES.find((c) => c.id === listing.category)?.name || listing.category)} | {listing.views || 0} views</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs rounded-full ${listing.status === 'active' ? 'bg-green-100 text-green-700' : listing.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}>{listing.status}</span>
                      <Link href={`/dashboard/vendor-listing?id=${listing._id}`} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-400 hover:text-brand-600" title="View / Edit"><FiEye size={14} /></Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {listings.map((listing) => (
                  <div key={listing._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-12 rounded-lg bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        {listing.media?.[0] && <img src={listing.media[0].url} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <div>
                        <Link href={`/properties/${listing._id}`} className="text-sm font-medium text-slate-900 dark:text-white hover:text-brand-600">{listing.title}</Link>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{formatPrice(listing.price)} | {listing.views || 0} views</div>
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${listing.status === 'active' ? 'bg-green-100 text-green-700' : listing.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'}`}>{listing.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Leads */}
          {!isVendor && (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Recent Leads</h2>
                <Link href="/dashboard/leads" className="text-sm text-brand-600 hover:underline">View All</Link>
              </div>
              {leads.length === 0 ? (
                <p className="text-slate-500 dark:text-slate-400 text-sm py-8 text-center">No leads yet.</p>
              ) : (
                <div className="space-y-3">
                  {leads.map((lead) => (
                    <div key={lead._id} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50">
                      <div>
                        <div className="text-sm font-medium text-slate-900 dark:text-white">{lead.buyer?.name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">{lead.type?.replace(/_/g, ' ')} | {timeAgo(lead.createdAt)}</div>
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
