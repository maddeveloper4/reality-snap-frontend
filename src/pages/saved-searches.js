import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { savedSearchAPI } from '@/services/api';
import { formatPrice, timeAgo } from '@/utils/cn';
import toast from 'react-hot-toast';
import { FiBell, FiBellOff, FiTrash2, FiSearch, FiArrowRight } from 'react-icons/fi';

const FREQUENCIES = [
  { value: 'instant', label: 'Instant' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
];

// Map SavedSearch.filters → /properties query param names
function buildQuery(filters = {}) {
  const map = {
    listingType: filters.listingType,
    propertyType: filters.propertyType,
    locality: filters.locality,
    city: filters.city,
    minPrice: filters.priceMin,
    maxPrice: filters.priceMax,
    bedrooms: filters.bedrooms,
    furnishing: filters.furnishing,
    possessionStatus: filters.possessionStatus,
    isVerified: filters.isVerified ? 'true' : undefined,
  };
  return Object.fromEntries(Object.entries(map).filter(([, v]) => v !== undefined && v !== '' && v !== null));
}

function summarize(filters = {}) {
  const parts = [];
  if (filters.bedrooms) parts.push(`${filters.bedrooms} BHK`);
  if (filters.propertyType) parts.push(filters.propertyType);
  if (filters.listingType) parts.push(`to ${filters.listingType === 'rent' ? 'rent' : 'buy'}`);
  if (filters.locality || filters.city) parts.push(`in ${[filters.locality, filters.city].filter(Boolean).join(', ')}`);
  if (filters.priceMin || filters.priceMax) {
    const lo = filters.priceMin ? formatPrice(filters.priceMin) : 'Any';
    const hi = filters.priceMax ? formatPrice(filters.priceMax) : 'Any';
    parts.push(`${lo} – ${hi}`);
  }
  if (filters.furnishing) parts.push(String(filters.furnishing).replace('_', ' '));
  if (filters.isVerified) parts.push('verified only');
  return parts.length ? parts.join(' · ') : 'All properties';
}

export default function SavedSearchesPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [searches, setSearches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth/login');
    if (user) fetchSearches();
  }, [user, authLoading]);

  const fetchSearches = async () => {
    setLoading(true);
    try {
      const { data } = await savedSearchAPI.getAll();
      setSearches(data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const toggleAlert = async (s) => {
    const next = !s.alertEnabled;
    setSearches((prev) => prev.map((x) => (x._id === s._id ? { ...x, alertEnabled: next } : x)));
    try {
      await savedSearchAPI.update(s._id, { alertEnabled: next });
      toast.success(next ? 'Alerts enabled' : 'Alerts paused');
    } catch (err) {
      setSearches((prev) => prev.map((x) => (x._id === s._id ? { ...x, alertEnabled: s.alertEnabled } : x)));
      toast.error('Failed to update alert');
    }
  };

  const changeFrequency = async (s, alertFrequency) => {
    setSearches((prev) => prev.map((x) => (x._id === s._id ? { ...x, alertFrequency } : x)));
    try {
      await savedSearchAPI.update(s._id, { alertFrequency });
    } catch (err) {
      toast.error('Failed to update frequency');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this saved search?')) return;
    try {
      await savedSearchAPI.delete(id);
      setSearches((prev) => prev.filter((x) => x._id !== id));
      toast.success('Saved search deleted');
    } catch (err) { toast.error('Failed to delete'); }
  };

  const runSearch = (s) => router.push({ pathname: '/properties', query: buildQuery(s.filters) });

  if (authLoading || !user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">Saved Searches</h1>
        <p className="text-slate-500 dark:text-[#B8CDF4] text-sm mt-1">Get alerted when new properties match your criteria.</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => <div key={i} className="h-28 bg-slate-100 dark:bg-[#112240] rounded-xl animate-pulse" />)}
        </div>
      ) : searches.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center mx-auto mb-4">
            <FiSearch size={28} />
          </div>
          <h3 className="text-lg font-medium text-slate-700 dark:text-[#B8CDF4]">No saved searches</h3>
          <p className="text-slate-500 dark:text-[#B8CDF4] mt-1 mb-6">Save a search to get notified when matching properties are listed.</p>
          <Link href="/properties?listingType=sale" className="inline-block px-6 py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition">Start Searching</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {searches.map((s) => (
            <div key={s._id} className="bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6] truncate">{s.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-[#B8CDF4] mt-0.5 capitalize">{summarize(s.filters)}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-slate-400">
                    {typeof s.matchCount === 'number' && <span className="text-brand-600 font-medium">{s.matchCount} matches</span>}
                    {s.createdAt && <span>Saved {timeAgo(s.createdAt)}</span>}
                  </div>
                </div>
                <button onClick={() => handleDelete(s._id)} aria-label="Delete saved search" className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg shrink-0">
                  <FiTrash2 size={16} />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-100 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleAlert(s)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition ${s.alertEnabled ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600' : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-[#B8CDF4]'}`}
                  >
                    {s.alertEnabled ? <FiBell size={14} /> : <FiBellOff size={14} />}
                    {s.alertEnabled ? 'Alerts on' : 'Alerts off'}
                  </button>
                  <select
                    value={s.alertFrequency || 'daily'}
                    onChange={(e) => changeFrequency(s, e.target.value)}
                    disabled={!s.alertEnabled}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#112240] text-sm text-slate-700 dark:text-[#B8CDF4] disabled:opacity-50"
                  >
                    {FREQUENCIES.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
                  </select>
                </div>
                <button onClick={() => runSearch(s)} className="flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700">
                  View matches <FiArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
