import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI, comparisonAPI } from '@/services/api';
import { formatPrice, formatArea, timeAgo } from '@/utils/cn';
import { FiHome, FiX, FiCheck, FiGitMerge } from 'react-icons/fi';

import { useCompare } from '@/context/CompareContext';

const cap = (s) => (s ? String(s).replace(/_/g, ' ') : '—');

const rows = [
  { label: 'Price', render: (p) => <span className="font-bold text-brand-600">{formatPrice(p.price)}{p.listingType === 'rent' ? '/mo' : ''}</span> },
  { label: 'Price / sqft', render: (p) => {
      const pricePerSqFt = p.pricePerSqFt || (p.price && (p.features?.areaSqFt || p.parcelAreaSqFt) ? Math.round(p.price / (p.features?.areaSqFt || p.parcelAreaSqFt)) : null);
      return pricePerSqFt ? formatPrice(pricePerSqFt) : '—';
    } 
  },
  { label: 'Type', render: (p) => <span className="capitalize">{cap(p.propertyType)}</span> },
  { label: 'Listing', render: (p) => (p.listingType === 'rent' ? 'For Rent' : 'For Sale') },
  { label: 'Bedrooms', render: (p) => {
      const bed = p.features?.bedrooms || p.bedrooms;
      return bed ? `${bed} BHK` : '—';
    } 
  },
  { label: 'Bathrooms', render: (p) => ((p.features?.bathrooms || p.bathrooms) ?? '—') },
  { label: 'Area', render: (p) => {
      const area = p.features?.areaSqFt || p.parcelAreaSqFt || p.area || p.size;
      return area ? `${area} sq.ft.` : '—';
    } 
  },
  { label: 'Furnishing', render: (p) => <span className="capitalize">{cap(p.features?.furnishing || p.furnishing)}</span> },
  { label: 'Possession', render: (p) => <span className="capitalize">{cap(p.features?.possessionStatus || p.possessionStatus)}</span> },
  { label: 'Location', render: (p) => [p.address?.locality, p.address?.city].filter(Boolean).join(', ') || '—' },
  { label: 'AI Score', render: (p) => (p.aiScore?.overall ? <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-brand-600 text-white text-xs font-bold">{p.aiScore.overall}</span> : '—') },
  { label: 'Verified', render: (p) => (p.isVerified ? <FiCheck className="text-brand-600" /> : '—') },
  { label: 'Listed', render: (p) => timeAgo(p.createdAt) },
];

export default function ComparePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [pool, setPool] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);

  const compareContext = useCompare() || {};
  const compareList = compareContext.compareList || [];
  const compareIds = compareContext.compareIds || compareList.map((p) => p._id) || [];

  useEffect(() => {
    if (compareList.length > 0 && pool.length === 0) {
      setPool(compareList);
      setSelected(compareList.slice(0, 3).map((p) => p._id));
      setLoading(false);
      return;
    }
    if (!authLoading && !user && !compareIds.length && !router?.query?.ids) {
      router?.push?.('/auth/login');
      return;
    }
    if (router?.isReady) init();
  }, [user, authLoading, router?.isReady, router?.query?.ids, compareIds.length, compareList.length]);

  const init = async () => {
    setLoading(true);
    try {
      const queryIds = typeof router?.query?.ids === 'string' ? router.query.ids.split(',').filter(Boolean) : [];
      // Combine queryIds and context compareIds
      const allTargetIds = [...new Set([...queryIds, ...compareIds])];
      
      const [savedRes, cmpRes] = await Promise.all([
        user ? propertyAPI.getSaved().catch(() => ({ data: { data: [] } })) : Promise.resolve({ data: { data: [] } }),
        allTargetIds.length >= 2 ? comparisonAPI.compare({ propertyIds: allTargetIds }).catch(() => ({ data: { data: [] } })) : Promise.resolve({ data: { data: [] } }),
      ]);
      const saved = savedRes.data.data || [];
      const cmp = cmpRes.data.data || [];
      const merged = [...cmp];
      saved.forEach((p) => { if (!merged.find((m) => m._id === p._id)) merged.push(p); });
      setPool(merged);
      
      // Auto-select up to 3 target IDs if present, otherwise fallback to first 3 saved
      setSelected((allTargetIds.length ? allTargetIds : merged.slice(0, 3).map((p) => p._id)).slice(0, 3));
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const toggle = (id) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev; // max 3
      return [...prev, id];
    });
  };

  const poolById = useMemo(() => Object.fromEntries(pool.map((p) => [p._id, p])), [pool]);
  const columns = selected.map((id) => poolById[id]).filter(Boolean);

  if (authLoading) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center gap-2 mb-1">
        <FiGitMerge className="text-brand-600" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">Property Comparison</h1>
      </div>
      <p className="text-slate-500 dark:text-[#B4BFBA] text-sm mb-6">Select up to 3 properties to compare side by side.</p>

      {loading ? (
        <div className="h-96 bg-slate-100 dark:bg-[#14223A] rounded-xl animate-pulse" />
      ) : pool.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center mx-auto mb-4">
            <FiGitMerge size={28} />
          </div>
          <h3 className="text-lg font-medium text-slate-700 dark:text-[#B4BFBA]">Nothing to compare yet</h3>
          <p className="text-slate-500 dark:text-[#B4BFBA] mt-1 mb-6">Save a few properties, then come back to compare them here.</p>
          <Link href="/properties?listingType=sale" className="inline-block px-6 py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition">Browse Properties</Link>
        </div>
      ) : (
        <>
          {/* Selector pool */}
          <div className="flex gap-3 overflow-x-auto pb-3 mb-6">
            {pool.map((p) => {
              const active = selected.includes(p._id);
              const disabled = !active && selected.length >= 3;
              return (
                <button
                  key={p._id}
                  onClick={() => toggle(p._id)}
                  disabled={disabled}
                  className={`shrink-0 w-40 text-left rounded-xl border-2 overflow-hidden transition ${active ? 'border-brand-500' : 'border-slate-200 dark:border-white/5'} ${disabled ? 'opacity-40 cursor-not-allowed' : 'hover:border-brand-300'}`}
                >
                  <div className="h-20 bg-slate-200 dark:bg-slate-700 relative">
                    {p.media?.[0] ? <img src={p.media[0].url} alt="" className="w-full h-full object-cover" /> : <div className="flex items-center justify-center h-full text-slate-400"><FiHome size={20} /></div>}
                    {active && <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-brand-500 text-white flex items-center justify-center"><FiCheck size={12} /></span>}
                  </div>
                  <div className="p-2">
                    <p className="text-xs font-medium text-slate-900 dark:text-[#F5F7F6] line-clamp-1">{p.title}</p>
                    <p className="text-xs text-brand-600 font-semibold mt-0.5">{formatPrice(p.price)}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Comparison table */}
          {columns.length === 0 ? (
            <p className="text-center py-12 text-slate-500 dark:text-[#B4BFBA]">Select at least one property above to start comparing.</p>
          ) : (
            <div className="overflow-x-auto bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/5">
                    <th className="text-left px-4 py-4 text-slate-500 dark:text-[#B4BFBA] font-medium w-32 align-bottom">Property</th>
                    {columns.map((p) => (
                      <th key={p._id} className="px-4 py-4 text-left min-w-[180px]">
                        <div className="relative">
                          <button onClick={() => toggle(p._id)} aria-label="Remove" className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-[#B4BFBA] hover:text-red-500 flex items-center justify-center"><FiX size={12} /></button>
                          <Link href={`/properties/${p.slug || p._id}`} className="block">
                            <div className="h-24 rounded-lg bg-slate-200 dark:bg-slate-700 overflow-hidden mb-2">
                              {p.media?.[0] ? <img src={p.media[0].url} alt="" className="w-full h-full object-cover" /> : <div className="flex items-center justify-center h-full text-slate-400"><FiHome size={20} /></div>}
                            </div>
                            <p className="font-semibold text-slate-900 dark:text-[#F5F7F6] line-clamp-2 hover:text-brand-600">{p.title}</p>
                          </Link>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={row.label} className={i % 2 ? 'bg-slate-50 dark:bg-[#14223A]/50' : ''}>
                      <td className="px-4 py-3 text-slate-500 dark:text-[#B4BFBA] font-medium">{row.label}</td>
                      {columns.map((p) => (
                        <td key={p._id} className="px-4 py-3 text-slate-700 dark:text-[#F5F7F6]">{row.render(p)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
