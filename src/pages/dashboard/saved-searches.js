import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { savedSearchAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';
import toast from 'react-hot-toast';
import { FiSearch, FiTrash2, FiExternalLink, FiBell } from 'react-icons/fi';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';

export default function SavedSearchesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [searches, setSearches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.replace('/auth/login');
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) fetchSavedSearches();
  }, [user]);

  const fetchSavedSearches = async () => {
    try {
      setLoading(true);
      const res = await savedSearchAPI.getAll();
      setSearches(res.data.data);
    } catch (err) {
      toast.error('Failed to load saved searches');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this saved search?')) return;
    try {
      await savedSearchAPI.delete(id);
      setSearches(searches.filter(s => s._id !== id));
      toast.success('Saved search deleted');
    } catch (err) {
      toast.error('Failed to delete search');
    }
  };

  const formatFilters = (filters) => {
    if (!filters) return '';
    const parts = [];
    if (filters.listingType) parts.push(`Type: ${filters.listingType === 'sale' ? 'Buy' : 'Rent'}`);
    if (filters.propertyType) parts.push(`Property: ${filters.propertyType}`);
    if (filters.locality) parts.push(`Locality: ${filters.locality}`);
    if (filters.priceMin || filters.priceMax) parts.push(`Price: ${filters.priceMin || '0'} - ${filters.priceMax || 'Max'}`);
    if (filters.bedrooms) parts.push(`BHK: ${filters.bedrooms}`);
    return parts.join(' • ');
  };

  const buildSearchUrl = (filters) => {
    if (!filters) return '/properties';
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val && key !== 'city') {
        params.append(key === 'priceMin' ? 'minPrice' : key === 'priceMax' ? 'maxPrice' : key, val);
      }
    });
    return `/properties?${params.toString()}`;
  };

  if (authLoading || (!user && !authLoading)) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <>
      <Head><title>Saved Searches · Reality Snap Dashboard</title></Head>
      <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
        <div className="flex">
          <DashboardSidebar />
          <main className="flex-1 p-8 lg:ml-64">
            <div className="max-w-6xl mx-auto">
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Saved Searches</h1>
                  <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your saved map filters and alerts</p>
                </div>
                <Link href="/properties" className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white font-medium rounded-lg transition-colors flex items-center gap-2 text-sm">
                  <FiSearch /> New Search
                </Link>
              </div>

              {loading ? (
                <div className="animate-pulse space-y-4">
                  {[1, 2, 3].map(i => <div key={i} className="h-24 bg-slate-200 dark:bg-slate-800 rounded-xl w-full"></div>)}
                </div>
              ) : searches.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-12 text-center">
                  <div className="w-16 h-16 bg-brand-50 dark:bg-brand-900/20 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FiSearch size={28} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">No saved searches</h3>
                  <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto">
                    You haven&apos;t saved any map filters yet. Save your favorite criteria to get alerts for new properties.
                  </p>
                  <Link href="/properties" className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-xl font-medium hover:bg-brand-700 transition">
                    Explore Properties
                  </Link>
                </div>
              ) : (
                <div className="grid gap-4">
                  {searches.map(search => (
                    <div key={search._id} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-brand-300 dark:hover:border-brand-700 transition-colors">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-bold text-lg text-slate-900 dark:text-white line-clamp-1">{search.title || 'Saved Search'}</h3>
                          <span className="text-xs font-medium text-slate-400 whitespace-nowrap md:hidden">{timeAgo(search.createdAt)}</span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">{formatFilters(search.filters)}</p>
                        <div className="flex items-center gap-2 text-xs">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-medium ${search.alertEnabled ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>
                            <FiBell size={12} />
                            {search.alertEnabled ? `Alerts On (${search.alertFrequency})` : 'Alerts Off'}
                          </span>
                          <span className="text-slate-400 hidden md:inline-block pl-2 border-l border-slate-200 dark:border-slate-700">
                            Saved {timeAgo(search.createdAt)}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 md:pl-6 md:border-l border-slate-200 dark:border-slate-700 w-full md:w-auto justify-end">
                        <button onClick={() => handleDelete(search._id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete search">
                          <FiTrash2 size={18} />
                        </button>
                        <Link href={buildSearchUrl(search.filters)} className="flex items-center gap-2 px-5 py-2.5 bg-brand-50 hover:bg-brand-100 dark:bg-brand-900/20 dark:hover:bg-brand-900/40 text-brand-700 dark:text-brand-400 font-semibold rounded-lg transition-colors whitespace-nowrap text-sm">
                          <FiExternalLink /> Apply Filters
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </>
  );
}
