import { MapPin, Calendar, Check, Search, BarChart2, Lock, ChevronDown } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { projectAPI } from '@/services/api';
import AdvertisementBlock from '@/components/ad/AdvertisementBlock';
import { formatPrice } from '@/utils/cn';
import FloatingSearchBar from '@/components/common/FloatingSearchBar';


const CITY_OPTIONS = [
  "Mumbai", "Delhi", "Bangalore", "Hyderabad", "Ahmedabad", "Chennai",
  "Kolkata", "Surat", "Pune", "Jaipur", "Lucknow", "Kanpur", "Nagpur",
  "Indore", "Thane", "Bhopal", "Visakhapatnam", "Patna", "Vadodara",
  "Ghaziabad", "Ludhiana", "Agra", "Nashik", "Ranchi", "Faridabad",
  "Meerut", "Rajkot", "Varanasi"
].map(c => ({ value: c, label: c }));

const BedIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[12px] h-auto shrink-0">
    <path d="M5.83398 5.46516V7.24849C6.36668 7.39357 6.91606 7.46837 7.46815 7.47099C8.042 7.47415 8.61362 7.3993 9.16732 7.24849V5.46516C8.07129 5.20627 6.93001 5.20627 5.83398 5.46516ZM10.834 7.24849V5.46516C11.9299 5.20562 13.0714 5.20562 14.1673 5.46516V7.24849C13.6136 7.3993 13.042 7.47415 12.4682 7.47099C11.9161 7.46837 11.3667 7.39357 10.834 7.24849Z" fill="currentColor" />
    <path fillRule="evenodd" clipRule="evenodd" d="M17.5007 8.4865V1.6665H2.50065V8.4865C2.01456 8.65772 1.59338 8.97521 1.29497 9.39538C0.996546 9.81556 0.835515 10.3178 0.833984 10.8332V15.8332H2.93648L1.93648 18.3332H3.73148L4.73148 15.8332H15.2698L16.2698 18.3332H18.0648L17.0648 15.8332H19.1673V10.8332C19.1658 10.3178 19.0048 9.81556 18.7063 9.39538C18.4079 8.97521 17.9867 8.65772 17.5007 8.4865ZM4.16732 3.33317H15.834V8.33317H4.16732V3.33317ZM17.5007 14.1665H2.50065V10.8332C2.50065 10.374 2.87482 9.99984 3.33398 9.99984H16.6673C17.1265 9.99984 17.5007 10.374 17.5007 10.8332V14.1665Z" fill="currentColor" />
  </svg>
);

const BathIcon = () => (
  <svg width="20" height="19" viewBox="0 0 20 19" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[12px] h-auto shrink-0">
    <path d="M14.04 6.66667C14.3758 7.13917 14.5783 7.71167 14.5817 8.33333H17.1208C17.0753 8.45369 17.039 8.5774 17.0125 8.70333L16.0067 14.3117C15.9233 14.71 15.515 15 15.0367 15H4.96333C4.485 15 4.0775 14.71 3.99833 14.335L2.9825 8.67917C2.95725 8.56161 2.92355 8.44604 2.88167 8.33333H9.22417C9.655 8.36417 10 8.7125 10 9.15333V10.8333H13.3333V8.33333C13.3333 7.89131 13.1577 7.46738 12.8452 7.15482C12.5326 6.84226 12.1087 6.66667 11.6667 6.66667H7.5V2.7375C7.5 2.07667 7.98083 1.66667 8.75417 1.66667C9.5225 1.66667 10 2.07667 10 2.7375V3.3275H11.6667V2.7375C11.6667 1.15 10.4417 0 8.75417 0C7.0625 0 5.83333 1.15083 5.83333 2.7375V6.66667H0V8.33333H0.381667C0.86 8.33333 1.2675 8.62333 1.34667 8.99833L2.3625 14.6533C2.50917 15.3533 2.965 15.9333 3.57583 16.2892L2.76083 18.3333H4.555L5.22 16.6667H14.7808L15.445 18.3333H17.2392L16.4233 16.2883C17.035 15.93 17.4925 15.3442 17.6425 14.63L18.6483 9.0225C18.7325 8.6225 19.14 8.33333 19.6183 8.33333H20V6.66667H14.04Z" fill="currentColor" />
  </svg>
);

const HouseTypeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[12px] h-auto shrink-0">
    <path d="M1.66602 18.3335H18.3327" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M2.45898 18.3334L2.50065 8.30836C2.50065 7.80003 2.74232 7.31674 3.14232 7.00008L8.97565 2.4584C9.57565 1.99173 10.4173 1.99173 11.0256 2.4584L16.859 6.99173C17.2673 7.3084 17.5007 7.7917 17.5007 8.30836V18.3334" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10" strokeLinejoin="round" />
    <path d="M10.8327 14.1665H9.16602C8.47435 14.1665 7.91602 14.7248 7.91602 15.4165V18.3332H12.0827V15.4165C12.0827 14.7248 11.5243 14.1665 10.8327 14.1665Z" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10" strokeLinejoin="round" />
    <path d="M7.91602 11.4582H6.24935C5.79102 11.4582 5.41602 11.0832 5.41602 10.6248V9.37484C5.41602 8.9165 5.79102 8.5415 6.24935 8.5415H7.91602C8.37435 8.5415 8.74935 8.9165 8.74935 9.37484V10.6248C8.74935 11.0832 8.37435 11.4582 7.91602 11.4582Z" stroke="currentColor" strokeWidth="1.3" strokeMiterlimit="10" strokeLinejoin="round" />
    <path d="M13.75 11.4582H12.0833C11.625 11.4582 11.25 11.0832 11.25 10.6248V9.37484C11.25 8.9165 11.625 8.5415 12.0833 8.5415H13.75C14.2083 8.5415 14.5833 8.9165 14.5833 9.37484V10.6248C14.5833 11.0832 14.2083 11.4582 13.75 11.4582Z" stroke="currentColor" strokeWidth="1.3" strokeMiterlimit="10" strokeLinejoin="round" />
    <path d="M15.8342 5.8335L15.8092 3.3335H12.1426" stroke="currentColor" strokeWidth="1.2" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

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
      q: router.query.search || router.query.q || f.q,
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
      const searchVal = (activeFilters.search || activeFilters.q || '').trim();
      const { q, search, ...restFilters } = activeFilters;
      const params = Object.fromEntries(
        Object.entries({
          ...restFilters,
          search: searchVal || undefined,
          page,
          limit: 12,
        }).filter(([_, v]) => v !== undefined && v !== null && v !== '')
      );
      const { data } = await projectAPI.getAll(params);
      setProjects(data.data);
      setTotalPages(data.meta?.totalPages || 1);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const fetchStats = async () => {
    try { const { data } = await projectAPI.getStats(); setStats(data.data); } catch { }
  };

  return (
    <>
      {/* Hero (Generous screen-covering height) */}
      <div className="relative overflow-hidden mb-12 min-h-[560px] md:min-h-[600px] py-16 md:py-20 w-full flex flex-col items-center justify-center text-center p-4 md:p-6 shadow-sm">
        <div
          className="absolute inset-0 bg-cover bg-center z-0"
          style={{ backgroundImage: "url('https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/projects-hero.jpg')" }}
        />
        <div className="absolute inset-0 bg-slate-900/40 z-10" />

        <div className="relative z-20 w-full">
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-3 drop-shadow-md leading-tight">Explore Our Projects</h1>
          <p className="text-sm md:text-base font-medium text-white/90 max-w-[823px] mx-auto mb-6 drop-shadow-md leading-relaxed">
            Explore under-construction and upcoming residential and commercial developments with RERA details, floor plans, and AI investment reports.
          </p>

          {/* Search Bar Container */}
          <FloatingSearchBar>
            <div className="bg-white dark:bg-[#14223A] rounded-2xl p-3 md:p-4 flex flex-col md:flex-row items-center shadow-[0_8px_30px_rgb(0,0,0,0.12)] w-full max-w-[769px] mx-auto gap-3 md:gap-4 h-auto">

              {/* Inputs Group */}
              <div className="flex-1 w-full h-[54px] flex items-center border border-slate-200 dark:border-white/5 rounded-xl overflow-hidden">
                <div className="flex-[1.5] h-full px-4 flex items-center gap-3 border-r border-slate-200 dark:border-white/5">
                  <MapPin className="text-slate-400 shrink-0" size={18} />
                  <input
                    type="text"
                    placeholder="Search by location..."
                    value={filters.q}
                    onChange={(e) => setFilters({ ...filters, q: e.target.value })}
                    onKeyDown={(e) => { if (e.key === 'Enter') fetchProjects(); }}
                    className="w-full outline-none text-[15px] font-medium text-[#1D293D] dark:text-[#F5F7F6] bg-transparent placeholder-slate-400"
                  />
                </div>

                <div className="flex-1 h-full px-4 flex items-center relative">
                  <select
                    value={filters.projectType}
                    onChange={(e) => setFilters({ ...filters, projectType: e.target.value })}
                    className="w-full outline-none text-[16px] font-semibold text-[#626A78] dark:text-[#F5F7F6] bg-transparent cursor-pointer appearance-none pr-8 relative z-10"
                  >
                    <option value="" className="text-slate-800">Property type</option>
                    <option value="residential" className="text-slate-800">Residential</option>
                    <option value="commercial" className="text-slate-800">Commercial</option>
                    <option value="builder_floor" className="text-slate-800">Builder Floor</option>
                    <option value="mixed" className="text-slate-800">Mixed</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-[#626A78] dark:text-[#B4BFBA] z-0">
                    <ChevronDown size={20} />
                  </div>
                </div>
              </div>

              <button
                onClick={() => fetchProjects()}
                className="w-full md:w-auto h-[54px] bg-white border border-[#0E9B00] text-[#0E9B00] px-8 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-[#ECFCE6] transition-colors shrink-0 shadow-sm"
              >
                <Search size={18} /> Search
              </button>
            </div>
          </FloatingSearchBar>
        </div>
      </div>

      <div className="w-full pl-6 pr-[78px] pb-8">

        {/* Platform Quick Tools Hub */}
        <div className="mb-8 flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">Platform Tools:</span>
          <Link href="/ai/valuation" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/10 hover:border-[#0E9B00] text-slate-700 dark:text-slate-200 transition-colors shrink-0 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#0E9B00]"></span>
            AI Valuation & Scoring
          </Link>
          <Link href="/auction" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/10 hover:border-[#0E9B00] text-slate-700 dark:text-slate-200 transition-colors shrink-0 shadow-sm">
            Bank Auctions
          </Link>
          <Link href="/brokers" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/10 hover:border-[#0E9B00] text-slate-700 dark:text-slate-200 transition-colors shrink-0 shadow-sm">
            Verified Agents
          </Link>
          <Link href="/ai/emi-calculator" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/10 hover:border-[#0E9B00] text-slate-700 dark:text-slate-200 transition-colors shrink-0 shadow-sm">
            Home Loan EMI
          </Link>
          <Link href="/compare" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/10 hover:border-[#0E9B00] text-slate-700 dark:text-slate-200 transition-colors shrink-0 shadow-sm">
            Compare Properties
          </Link>
          <Link href="/post-requirement?purpose=sell" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#ECFCE6] dark:bg-emerald-950/40 border border-[#0E9B00]/30 text-[#0E9B00] dark:text-[#0FB500] hover:bg-[#0E9B00] hover:text-white transition-colors shrink-0 shadow-sm">
            Sell Property
          </Link>
        </div>

        {/* Project Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{[...Array(6)].map((_, i) => <div key={i} className="h-72 bg-slate-200 dark:bg-[#14223A] rounded-xl animate-pulse"></div>)}</div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20"><p className="text-slate-500 dark:text-[#B4BFBA]">No projects found.</p></div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AdvertisementBlock
              placement="sponsored_feed"
              sponsoredType="project"
              className="h-[380px]"
              interval={4}
              page={page || 1}
              items={projects}
              renderItem={(project) => (
                <Link key={project._id} href={`/projects/${project._id}`} className="group flex flex-col w-full rounded-[20px] border border-[#E6E9ED] dark:border-white/10 bg-white dark:bg-[var(--card)] p-[20px] gap-[12px] shadow-[0px_2px_8px_rgba(0,0,0,0.06)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg">
                  <div className="relative overflow-hidden rounded-[20px]">
                    <div className="block aspect-[4/3] bg-ink-50 dark:bg-[#101D33]">
                      {project.media?.[0] ? (
                        <img src={project.media[0].url || project.media[0]} alt={project.name} className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
                      ) : (
                        <div className="w-full h-full bg-slate-200"></div>
                      )}
                    </div>

                    <span className="absolute left-[16px] top-[16px] bg-[#ECFCE6] text-[#222222] text-[14px] font-semibold px-[14px] py-[6px] rounded-[28px] z-10 capitalize shadow-sm leading-[21px]">
                      {project.status === 'ready_to_move' ? 'Available' : 'New'}
                    </span>
                  </div>

                  <div className="flex flex-col mt-2">
                    <h3 className="line-clamp-1 text-[20px] font-semibold leading-[30px] text-[#222222] dark:text-[#F5F7F6] transition group-hover:text-[#0E9B00]">
                      {project.name}
                    </h3>

                    <p className="mt-1 flex items-center gap-2 text-[16px] font-medium leading-snug text-[#222222] dark:text-[#B4BFBA]">
                      <svg width="14" height="18" viewBox="0 0 16 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                        <path d="M16 8C16 12.418 8 20 8 20C8 20 0 12.418 0 8C0 5.87827 0.842855 3.84344 2.34315 2.34315C3.84344 0.842855 5.87827 0 8 0C10.1217 0 12.1566 0.842855 13.6569 2.34315C15.1571 3.84344 16 5.87827 16 8Z" fill="#0E9B00" />
                        <path d="M8.00078 8.80039C8.31904 8.80039 8.62426 8.67396 8.84931 8.44892C9.07435 8.22388 9.20078 7.91865 9.20078 7.60039C9.20078 7.28213 9.07435 6.97691 8.84931 6.75186C8.62426 6.52682 8.31904 6.40039 8.00078 6.40039C7.68252 6.40039 7.3773 6.52682 7.15225 6.75186C6.92721 6.97691 6.80078 7.28213 6.80078 7.60039C6.80078 7.91865 6.92721 8.22388 7.15225 8.44892C7.3773 8.67396 7.68252 8.80039 8.00078 8.80039Z" fill="white" stroke="white" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="line-clamp-1">{project.address?.locality}{project.address?.locality && project.address?.city ? ', ' : ''}{project.address?.city}</span>
                    </p>

                    <div className="mt-4 flex flex-col gap-1">
                      <div className="flex justify-between items-center text-[13px] text-[#555555] dark:text-[#B4BFBA] font-medium">
                        <span>Price</span>
                        <span>{project.createdAt ? (() => {
                          const days = Math.floor((new Date() - new Date(project.createdAt)) / (1000 * 60 * 60 * 24));
                          return days > 0 ? `${days} days ago` : 'Today';
                        })() : '5 days ago'}</span>
                      </div>
                      <p className="text-[20px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">
                        {project.priceRange?.min ? `${formatPrice(project.priceRange.min)} - ${formatPrice(project.priceRange.max)}` : formatPrice(project.price || 0)}
                      </p>
                    </div>

                    <div className="mt-4 flex gap-2">
                      <span className="flex items-center gap-[5px] px-[14px] py-[6px] h-[33px] bg-[#ECFCE6] dark:bg-[#14223A] text-[#222222] dark:text-[#F5F7F6] rounded-full text-[15px] font-semibold leading-none">
                        <span className="text-black dark:text-[#F5F7F6] flex items-center">
                          <BedIcon />
                        </span>
                        <span className="ml-1">{project.features?.bedrooms || project.bedrooms || 4}</span>
                      </span>
                      <span className="flex items-center gap-[5px] px-[14px] py-[6px] h-[33px] bg-[#ECFCE6] dark:bg-[#14223A] text-[#222222] dark:text-[#F5F7F6] rounded-full text-[15px] font-semibold leading-none">
                        <span className="text-black dark:text-[#F5F7F6] flex items-center">
                          <BathIcon />
                        </span>
                        <span className="ml-1">{project.features?.bathrooms || project.bathrooms || '3'}</span>
                      </span>
                      <span className="flex items-center gap-[5px] px-[14px] py-[6px] h-[33px] bg-[#ECFCE6] dark:bg-[#14223A] text-[#222222] dark:text-[#F5F7F6] rounded-full text-[15px] font-semibold leading-none">
                        <span className="text-black dark:text-[#F5F7F6] flex items-center">
                          <HouseTypeIcon />
                        </span>
                        <span className="ml-1 capitalize">{project.projectType || 'Villa'}</span>
                      </span>
                    </div>
                  </div>
                </Link>
              )}
            />
          </div>
        )}

        {/* Real Pagination Controls */}
        {!loading && totalPages > 1 && (
          <div className="flex justify-center items-center gap-2 mt-12 mb-8">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-white/5 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-[#14223A]"
            >&lt;</button>
            {Array.from({ length: Math.max(1, Math.min(totalPages, 10)) }, (_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-10 h-10 rounded-lg text-sm font-bold flex items-center justify-center ${page === i + 1 ? 'bg-[#0E9B00] text-white border-[#0E9B00]' : 'bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00]'}`}
              >{i + 1}</button>
            ))}
            <button
              onClick={() => setPage(Math.min(totalPages, page + 1))}
              disabled={page >= totalPages}
              className="px-4 py-2 rounded-lg border border-slate-200 dark:border-white/5 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-[#14223A]"
            >&gt;</button>
          </div>
        )}
      </div>
    </>
  );
}
