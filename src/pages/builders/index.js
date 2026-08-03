import { useState, useEffect } from 'react';
import Link from 'next/link';
import { builderAPI } from '@/services/api';
import { CITY } from '@/utils/locations';
import { FiStar, FiMapPin, FiSearch, FiCheck, FiCalendar, FiLock } from 'react-icons/fi';

export default function BuildersPage() {
  const [builders, setBuilders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchBuilders(); }, []);

  const fetchBuilders = async () => {
    setLoading(true);
    try {
      const params = { city: CITY };
      if (search) params.search = search;
      const { data } = await builderAPI.getAll(params);
      setBuilders(data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">Builder Directory</h1>
        <p className="text-slate-500 max-w-xl mx-auto">Research verified builder profiles with completed, ongoing, and upcoming projects. Check RERA credentials and buyer reviews before investing.</p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); fetchBuilders(); }} className="flex gap-3 mb-8 max-w-xl mx-auto">
        <div className="flex items-center gap-2 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 text-sm text-slate-500 shrink-0" title="This marketplace operates in Hyderabad only">
          <FiLock size={13} /> Hyderabad
        </div>
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search builders by name..." className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
        </div>
        <button type="submit" className="px-6 py-3 bg-brand-600 text-white rounded-xl text-sm font-medium hover:bg-brand-700">Search</button>
      </form>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{[...Array(6)].map((_, i) => <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>)}</div>
      ) : builders.length === 0 ? (
        <div className="text-center py-20"><p className="text-slate-500">No builders found.</p></div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {builders.map((builder) => (
            <Link key={builder._id} href={`/builders/${builder._id}`} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 hover:shadow-lg transition">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-16 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center overflow-hidden">
                  {builder.logo ? <img src={builder.logo} alt="" className="w-full h-full object-cover" /> : <span className="text-2xl font-bold text-slate-400">{builder.companyName?.[0]}</span>}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">{builder.companyName}</h3>
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    {builder.isVerified && <span className="flex items-center gap-1 text-green-600"><FiCheck size={12} /> Verified</span>}
                    {builder.foundingYear && <span className="flex items-center gap-1"><FiCalendar size={12} /> Est. {builder.foundingYear}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-500 mb-3">
                <span className="flex items-center gap-1"><FiStar className="text-gold-500" size={14} /> {builder.rating?.toFixed(1) || '0.0'} ({builder.totalReviews || 0})</span>
                <span className="flex items-center gap-1"><FiMapPin size={14} /> {builder.operationalCities?.slice(0, 3).join(', ')}</span>
              </div>
              <p className="text-sm text-slate-500 line-clamp-2 mb-3">{builder.description}</p>
              <div className="flex gap-4 text-xs text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-700">
                <span>{builder.totalProjectsCompleted || 0} completed</span>
                <span>{builder.ongoingProjects?.length || 0} ongoing</span>
                <span>{builder.totalUnitsDelivered || 0} units delivered</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
