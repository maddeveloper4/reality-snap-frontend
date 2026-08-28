import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { projectAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { HYDERABAD_LOCALITIES, CITY } from '@/utils/locations';
import { FiMapPin, FiCalendar, FiCheck, FiSearch, FiBarChart2, FiLock } from 'react-icons/fi';

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [filters, setFilters] = useState({ q: '', city: '', locality: '', projectType: '', status: '' });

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

  useEffect(() => { if (ready) fetchProjects(); }, [ready]);

  const fetchProjects = async (overrideFilters = null) => {
    setLoading(true);
    try {
      const activeFilters = overrideFilters || filters;
      const params = Object.fromEntries(Object.entries({ ...activeFilters }).filter(([_, v]) => v));
      const { data } = await projectAPI.getAll(params);
      setProjects(data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const fetchStats = async () => {
    try { const { data } = await projectAPI.getStats(); setStats(data.data); } catch {}
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl p-8 md:p-12 text-white mb-8">
        <h1 className="text-3xl font-bold mb-3">New Projects Hub</h1>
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
        <input 
          type="text" 
          list="indian-cities"
          placeholder="Enter City" 
          value={filters.city} 
          onChange={(e) => setFilters({ ...filters, city: e.target.value })} 
          className="flex-1 min-w-[140px] px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm placeholder-slate-400"
        />
        <datalist id="indian-cities">
          <option value="Mumbai" />
          <option value="Delhi" />
          <option value="Bangalore" />
          <option value="Hyderabad" />
          <option value="Ahmedabad" />
          <option value="Chennai" />
          <option value="Kolkata" />
          <option value="Surat" />
          <option value="Pune" />
          <option value="Jaipur" />
          <option value="Lucknow" />
          <option value="Kanpur" />
          <option value="Nagpur" />
          <option value="Indore" />
          <option value="Thane" />
          <option value="Bhopal" />
          <option value="Visakhapatnam" />
          <option value="Patna" />
          <option value="Vadodara" />
          <option value="Ghaziabad" />
          <option value="Ludhiana" />
          <option value="Agra" />
          <option value="Nashik" />
          <option value="Ranchi" />
          <option value="Faridabad" />
          <option value="Meerut" />
          <option value="Rajkot" />
          <option value="Varanasi" />
        </datalist>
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
    </div>
  );
}
