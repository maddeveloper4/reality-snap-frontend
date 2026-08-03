import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { vendorAPI } from '@/services/api';
import { getDashboardLinks, VENDOR_CATEGORIES } from '@/utils/dashboardNav';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiBriefcase } from 'react-icons/fi';
import toast from 'react-hot-toast';

const statusBadge = (status) => {
  const map = {
    active: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    suspended: 'bg-slate-100 text-slate-600',
    rejected: 'bg-red-100 text-red-700',
  };
  return map[status] || 'bg-slate-100 text-slate-600';
};

const categoryName = (id) => VENDOR_CATEGORIES.find((c) => c.id === id)?.name || id?.replace(/_/g, ' ');

export default function VendorListingsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.replace('/auth/login?redirect=/dashboard/vendor-listings'); return; }
    if (user.role !== 'vendor') { router.replace('/dashboard/listings'); return; }
    fetchListings();
  }, [user, authLoading]);

  const fetchListings = async () => {
    try {
      const { data } = await vendorAPI.getMyListings();
      setListings(data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try {
      await vendorAPI.delete(id);
      setListings((prev) => prev.filter((l) => l._id !== id));
      toast.success('Listing deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete listing');
    }
  };

  if (authLoading || !user || user.role !== 'vendor') return null;

  const sidebarLinks = getDashboardLinks(user.role);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar */}
        <aside className="lg:w-64 flex-shrink-0">
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 sticky top-24">
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
              <div className="w-10 h-10 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold">{user.name?.[0]?.toUpperCase()}</div>
              <div>
                <div className="font-medium text-slate-900 dark:text-white text-sm">{user.name}</div>
                <div className="text-xs text-slate-500 capitalize">{user.role}</div>
              </div>
            </div>
            <nav className="space-y-1">
              {sidebarLinks.map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${router.pathname === href ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}>
                  <Icon size={18} /> {label}
                </Link>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Listings</h1>
            <Link href="/dashboard/vendor-listing" className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700"><FiPlus size={16} /> Create Listing</Link>
          </div>

          {loading ? (
            <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>)}</div>
          ) : listings.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
              <FiBriefcase className="mx-auto text-slate-300 mb-4" size={48} />
              <p className="text-slate-500 mb-4">No listings yet</p>
              <Link href="/dashboard/vendor-listing" className="px-6 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium">Create Your First Listing</Link>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Business</th>
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Category</th>
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Status</th>
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Views</th>
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Inquiries</th>
                  <th className="text-right px-4 py-3 text-slate-500 font-medium">Actions</th>
                </tr></thead>
                <tbody>
                  {listings.map((listing) => (
                    <tr key={listing._id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900 dark:text-white line-clamp-1">{listing.companyName}</div>
                        <div className="text-xs text-slate-500">{listing.address?.city}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300 capitalize">{categoryName(listing.category)}</td>
                      <td className="px-4 py-3"><span className={`px-2 py-1 text-xs rounded-full capitalize ${statusBadge(listing.status)}`}>{listing.status}</span></td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{listing.views || 0}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{listing.inquiries || 0}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/vendors/${listing._id}`} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg" title="View"><FiEye size={14} /></Link>
                          <Link href={`/dashboard/vendor-listing?id=${listing._id}`} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg" title="Edit"><FiEdit2 size={14} /></Link>
                          <button onClick={() => handleDelete(listing._id)} className="p-2 hover:bg-red-50 text-red-500 rounded-lg" title="Delete"><FiTrash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
