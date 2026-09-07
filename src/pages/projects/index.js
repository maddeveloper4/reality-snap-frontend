import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { projectAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import Select from 'react-select';
import { FiMapPin, FiCalendar, FiCheck, FiSearch, FiBarChart2, FiLock } from 'react-icons/fi';

const CITY_OPTIONS = [
  "Mumbai", "Delhi", "Bangalore", "Hyderabad", "Ahmedabad", "Chennai", 
  "Kolkata", "Surat", "Pune", "Jaipur", "Lucknow", "Kanpur", "Nagpur", 
  "Indore", "Thane", "Bhopal", "Visakhapatnam", "Patna", "Vadodara", 
  "Ghaziabad", "Ludhiana", "Agra", "Nashik", "Ranchi", "Faridabad", 
  "Meerut", "Rajkot", "Varanasi"
].map(c => ({ value: c, label: c }));

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [filters, setFilters] = useState({ q: '', city: '', locality: '', projectType: '', status: '' });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => { fetchStats(); }, []);

  useEffect(() => {
    if (!router.isReady) return;
    setFilters((f) => ({
      ...f,
      q: router.query.q || f.q,
      city: router.query.city || f.city,
      locality: router.query.locality || f.locality,
      projectType: router.query.projectType || f.projectType,
      status: router.query.status || f.status,
    }));
    setReady(true);
  }, [router.isReady]);

  useEffect(() => { setPage(1); }, [filters]);
  useEffect(() => { if (ready) fetchProjects(); }, [ready, filters, page]);

  const fetchProjects = async (overrideFilters = null) => {
    setLoading(true);
    try {
      const activeFilters = overrideFilters || filters;
      const params = Object.fromEntries(Object.entries({ ...activeFilters, page, limit: 12 }).filter(([_, v]) => v));
      const { data } = await projectAPI.getAll(params);
      setProjects(data.data);
      setTotalPages(data.meta?.totalPages || 1);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const fetchStats = async () => {
    try { const { data } = await projectAPI.getStats(); setStats(data.data); } catch {}
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl p-8 md:p-12 text-white mb-8">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 drop-shadow-md text-white">New Projects Hub</h1>
        <p className="text-brand-100 max-w-xl mb-6">Explore under-construction and upcoming residential and commercial developments with RERA details, floor plans, and AI investment reports.</p>
        <div className="flex flex-wrap gap-6 text-sm">
          <div><span className="text-2xl font-bold">{stats.totalProjects || 0}</span><br />Projects Listed</div>
          <div><span className="text-2xl font-bold">{stats.totalLocalities ?? stats.totalCities ?? 0}</span><br />Localities Covered</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-8">
        <input 
          type="text" 
          placeholder="Search projects by name..." 
          value={filters.q} 
          onChange={(e) => setFilters({ ...filters, q: e.target.value })} 
          className="flex-[2] min-w-[200px] px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm placeholder-slate-400"
        />
        <Select 
          options={CITY_OPTIONS}
          value={CITY_OPTIONS.find(c => c.value === filters.city) || null}
          onChange={(selected) => setFilters({ ...filters, city: selected ? selected.value : '' })}
          placeholder="Enter City"
          isClearable
          className="flex-1 min-w-[160px] text-sm"
          classNames={{
            control: () => "rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800",
            input: () => "dark:text-white",
            singleValue: () => "dark:text-slate-200",
            menuList: () => "bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-100 dark:border-slate-700 p-1",
            option: (state) => `cursor-pointer px-3 py-2 rounded-md ${state.isFocused ? 'bg-slate-100 dark:bg-slate-700 text-brand-600 dark:text-brand-400' : 'text-slate-700 dark:text-slate-300'}`
          }}
          styles={{
            control: (base) => ({ ...base, minHeight: '42px', border: 'none', boxShadow: 'none', backgroundColor: 'transparent' }),
            menu: (base) => ({ ...base, backgroundColor: 'transparent', boxShadow: 'none', border: 'none', zIndex: 50 })
          }}
        />
        <input 
          type="text" 
          placeholder="Enter Locality" 
          value={filters.locality} 
          onChange={(e) => setFilters({ ...filters, locality: e.target.value })} 
          className="flex-1 min-w-[140px] px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm placeholder-slate-400"
        />
        <select value={filters.projectType} onChange={(e) => setFilters({ ...filters, projectType: e.target.value })} className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
          <option value="">All Types</option><option value="residential">Residential</option><option value="commercial">Commercial</option><option value="mixed">Mixed</option>
        </select>
        <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
          <option value="">All Status</option><option value="upcoming">Upcoming</option><option value="under_construction">Under Construction</option><option value="ready_to_move">Ready to Move</option>
        </select>
        <button onClick={() => fetchProjects()} className="px-6 py-2.5 bg-brand-500 text-white rounded-lg text-sm font-medium hover:bg-brand-600">Search</button>
        <button 
          onClick={() => {
            const emptyFilters = { q: '', city: '', locality: '', projectType: '', status: '' };
            setFilters(emptyFilters);
            fetchProjects(emptyFilters);
            router.push('/projects', undefined, { shallow: true });
          }} 
          className="px-6 py-2.5 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium hover:bg-slate-300 dark:hover:bg-slate-600"
        >
          Clear
        </button>
      </div>

      {/* Project Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{[...Array(6)].map((_, i) => <div key={i} className="h-72 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>)}</div>
      ) : projects.length === 0 ? (
        <div className="text-center py-20"><p className="text-slate-500 dark:text-slate-400">No projects found.</p></div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <Link key={project._id} href={`/projects/${project._id}`} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-lg transition">
              <div className="h-48 bg-slate-200 dark:bg-slate-700">
                {project.media?.[0] && <img src={project.media[0].url} alt={project.name} className="w-full h-full object-cover" />}
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${project.status === 'ready_to_move' ? 'bg-green-100 text-green-700' : project.status === 'under_construction' ? 'bg-yellow-100 text-yellow-700' : 'bg-brand-100 text-brand-700'}`}>
                    {project.status?.replace(/_/g, ' ')}
                  </span>
                  {project.reraNumber && <span className="flex items-center gap-1 text-xs text-green-600"><FiCheck size={10} /> RERA</span>}
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white">{project.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-1"><FiMapPin size={12} /> {project.address?.locality}, {project.address?.city}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-brand-600 font-semibold">{formatPrice(project.priceRange?.min)} - {formatPrice(project.priceRange?.max)}</span>
                </div>
                <div className="flex items-center gap-3 mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {project.possessionDate && <span className="flex items-center gap-1"><FiCalendar size={10} /> {new Date(project.possessionDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>}
                  {project.builder?.name && <span>by {project.builder.name}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Real Pagination Controls */}
      {!loading && totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-12 mb-8">
          <button 
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-slate-900"
          >&lt;</button>
          {Array.from({ length: Math.max(1, Math.min(totalPages, 10)) }, (_, i) => (
            <button
              key={i}
              onClick={() => setPage(i + 1)}
              className={`w-10 h-10 rounded-lg text-sm font-bold flex items-center justify-center ${page === i + 1 ? 'bg-[#0E9B00] text-white border-[#0E9B00]' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00]'}`}
            >{i + 1}</button>
          ))}
          <button 
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-slate-900"
          >&gt;</button>
        </div>
      )}
    </div>
  );
}
