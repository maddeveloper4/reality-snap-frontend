import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import Navbar from '@/components/layout/Navbar';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiHome, FiBarChart2, FiUsers, FiSettings, FiList, FiDollarSign, FiHeart } from 'react-icons/fi';

const sidebarLinks = [
  { href: '/dashboard', label: 'Overview', icon: FiBarChart2 },
  { href: '/dashboard/listings', label: 'My Listings', icon: FiList },
  { href: '/dashboard/leads', label: 'Leads', icon: FiUsers },
  { href: '/dashboard/subscription', label: 'Subscription', icon: FiDollarSign },
  { href: '/dashboard/settings', label: 'Settings', icon: FiSettings },
];

export default function DashboardListings() {
  const { user } = useAuth();
  const router = useRouter();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) router.push('/auth/login');
    else if (user.role === 'vendor') router.replace('/dashboard/vendor-listings');
    else fetchListings();
  }, [user]);

  const fetchListings = async () => {
    try {
      const { data } = await propertyAPI.getMyListings();
      setListings(data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try {
      await propertyAPI.delete(id);
      setListings(listings.filter(l => l._id !== id));
    } catch (err) { console.error(err); }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await propertyAPI.updateStatus(id, { status });
      setListings(listings.map(l => l._id === id ? { ...l, status } : l));
    } catch (err) { console.error(err); }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex">
        <aside className="w-64 min-h-[calc(100vh-64px)] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700 p-4 hidden lg:block">
          <nav className="space-y-1">
            {sidebarLinks.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${router.pathname === href ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
                <Icon size={18} /> {label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Listings</h1>
            <Link href="/dashboard/create-listing" className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700"><FiPlus size={16} /> Create Listing</Link>
          </div>

          {loading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>)}</div>
          ) : listings.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
              <FiHome className="mx-auto text-slate-300 mb-4" size={48} />
              <p className="text-slate-500 mb-4">No listings yet</p>
              <Link href="/dashboard/create-listing" className="px-6 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium">Create Your First Listing</Link>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Property</th>
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Price</th>
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Status</th>
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Views</th>
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Leads</th>
                  <th className="text-right px-4 py-3 text-slate-500 font-medium">Actions</th>
                </tr></thead>
                <tbody>
                  {listings.map((listing) => (
                    <tr key={listing._id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900 dark:text-white line-clamp-1">{listing.title}</div>
                        <div className="text-xs text-slate-500">{listing.address?.locality}, {listing.address?.city}</div>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{formatPrice(listing.price)}</td>
                      <td className="px-4 py-3">
                        <select value={listing.status} onChange={(e) => handleStatusChange(listing._id, e.target.value)} className="px-2 py-1 text-xs rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                          <option value="active">Active</option><option value="sold">Sold</option><option value="rented">Rented</option><option value="inactive">Inactive</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{listing.analytics?.views || 0}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{listing.analytics?.inquiries || 0}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/properties/${listing._id}`} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"><FiEye size={14} /></Link>
                          <button onClick={() => handleDelete(listing._id)} className="p-2 hover:bg-red-50 text-red-500 rounded-lg"><FiTrash2 size={14} /></button>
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
