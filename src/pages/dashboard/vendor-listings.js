import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import { vendorAPI } from '@/services/api';
import { VENDOR_CATEGORIES } from '@/utils/dashboardNav';
import { FiEye, FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';

export default function VendorListingsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/auth/login?redirect=/dashboard/vendor-listings');
      return;
    }
    if (user.role !== 'vendor') {
      router.push('/dashboard');
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const { data } = await vendorAPI.getMyListings();
        if (cancelled) return;
        setListings(data.data || []);
      } catch (err) {
        if (!cancelled) setError(err?.response?.data?.message || 'Failed to load listings');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [user, authLoading, router]);

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
        <DashboardSidebar />

        <main className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Listings</h1>
              <p className="text-sm text-slate-500">Manage your vendor service listings.</p>
            </div>
            <Link href="/dashboard/vendor-listing" className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
              <FiPlus size={16} /> Create Listing
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 overflow-hidden">
            {loading ? (
              <div className="p-6 text-sm text-slate-500">Loading listings...</div>
            ) : error ? (
              <div className="p-6 text-sm text-orange-600">{error}</div>
            ) : listings.length === 0 ? (
              <div className="p-10 text-center text-slate-500">
                No listings yet. Create your first vendor listing!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40">
                      <th className="text-left px-4 py-3 font-medium text-slate-500">Business</th>
                      <th className="text-left px-4 py-3 font-medium text-slate-500">Category</th>
                      <th className="text-left px-4 py-3 font-medium text-slate-500">Views</th>
                      <th className="text-left px-4 py-3 font-medium text-slate-500">Inquiries</th>
                      <th className="text-right px-4 py-3 font-medium text-slate-500">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listings.map((listing) => (
                      <tr key={listing._id} className="border-b border-slate-100 dark:border-slate-700/60">
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{listing.name}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          {VENDOR_CATEGORIES.find((c) => c.id === listing.category)?.name || listing.category}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{listing.views || 0}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{listing.inquiries || 0}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <Link href={`/vendors/${listing._id}`} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10" title="View public listing">
                              <FiEye size={14} />
                            </Link>
                            <Link href={`/dashboard/vendor-listing?id=${listing._id}`} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10" title="Edit">
                              <FiEdit2 size={14} />
                            </Link>
                            <button className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10" title="Delete" disabled>
                              <FiTrash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
