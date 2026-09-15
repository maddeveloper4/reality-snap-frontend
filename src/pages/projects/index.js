import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { projectAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import Select from 'react-select';
import { FiMapPin, FiCalendar, FiCheck, FiSearch, FiBarChart2, FiLock, FiChevronDown } from 'react-icons/fi';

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
    <>
      {/* Hero */}
      <div className="relative overflow-hidden mb-12 h-[700px] w-full flex flex-col items-center justify-center text-center p-6 shadow-sm">
        <div 
          className="absolute inset-0 bg-cover bg-center z-0" 
          style={{ backgroundImage: "url('https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/projects-hero.jpg')" }} 
        />
        <div className="absolute inset-0 bg-slate-900/40 z-10" />
        
        <div className="relative z-20 w-full mt-4">
          <h1 className="text-4xl md:text-[64px] leading-[64px] font-bold text-white mb-6 drop-shadow-md">Explore Our Projects</h1>
          <p className="text-[17px] font-medium leading-[17px] text-white max-w-[823px] mx-auto mb-[42px] drop-shadow-md">
            Explore under-construction and upcoming residential and commercial developments with RERA details, floor plans, and AI investment reports.
          </p>

          {/* Search Bar Container */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 flex flex-col md:flex-row items-center shadow-[0_8px_30px_rgb(0,0,0,0.12)] w-full max-w-[769px] mx-auto gap-6 h-auto md:h-[102px]">
            
            {/* Inputs Group */}
            <div className="flex-1 w-full h-[54px] flex items-center border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
              <div className="flex-[1.5] h-full px-4 flex items-center gap-3 border-r border-slate-200 dark:border-slate-700">
                <FiMapPin className="text-slate-400 shrink-0" size={18} />
                <input 
                  type="text" 
                  placeholder="Search by location..." 
                  value={filters.q} 
                  onChange={(e) => setFilters({ ...filters, q: e.target.value })} 
                  className="w-full outline-none text-[15px] font-medium text-[#1D293D] dark:text-white bg-transparent placeholder-slate-400"
                />
              </div>
              
              <div className="flex-1 h-full px-4 flex items-center relative">
                <select 
                  value={filters.projectType} 
                  onChange={(e) => setFilters({ ...filters, projectType: e.target.value })} 
                  className="w-full outline-none text-[15px] font-medium text-[#1D293D] dark:text-white bg-transparent cursor-pointer appearance-none pr-8 relative z-10"
                >
                  <option value="" className="text-slate-800">Property type</option>
                  <option value="residential" className="text-slate-800">Residential</option>
                  <option value="commercial" className="text-slate-800">Commercial</option>
                  <option value="mixed" className="text-slate-800">Mixed</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#1D293D] dark:text-slate-400 z-0">
                  <FiChevronDown size={18} />
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => fetchProjects()} 
              className="w-full md:w-auto h-[54px] bg-white border border-[#0E9B00] text-[#0E9B00] px-8 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#ECFCE6] transition-colors shrink-0 shadow-sm"
            >
              <FiSearch size={18} /> Search
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-8">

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
    </>
  );
}
