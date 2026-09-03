import { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { builderAPI } from '@/services/api';
import { CITY } from '@/utils/locations';
import FloatingSearchBar from '@/components/common/FloatingSearchBar';
import { 
  FiSearch, FiMapPin, FiStar, FiChevronDown, FiCheckCircle, FiActivity, FiFilter, FiX
} from 'react-icons/fi';
import { MdOutlineBusiness, MdLocationOn } from 'react-icons/md';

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
      setBuilders(data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const displayBuilders = builders;

  return (
    <>
      <Head>
        <title>Builder Directory · Reality Snap</title>
        <meta name="description" content="Research verified builder profiles with completed, ongoing, and upcoming projects." />
      </Head>
      
      <div className="bg-slate-50 dark:bg-slate-900 min-h-screen pb-20">
        
        {/* Hero Section */}
        <div className="relative w-full h-[calc(100vh-60px)] lg:h-[calc(100vh-80px)] overflow-hidden flex flex-col items-center justify-center pt-8">
          <div className="absolute inset-0">
            <img src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/builders-hero.jpg" alt="Builders Hero" className="w-full h-full object-cover" onError={(e) => e.target.src='https://via.placeholder.com/1200x500'} />
          </div>
          <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: 'rgba(0, 44, 27, 0.43)' }}></div>
          
          <div className="relative z-40 text-center px-4 w-full max-w-4xl flex flex-col items-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-md">Builder Directory</h1>
            <p className="text-sm md:text-base text-white/90 drop-shadow-sm mb-12 max-w-2xl leading-relaxed">
              Research verified builder profiles with completed, ongoing, and upcoming projects. Check RERA credentials and buyer reviews before investing.
            </p>
            
            {/* Integrated Search Bar */}
            <FloatingSearchBar>
              <form onSubmit={(e) => { e.preventDefault(); fetchBuilders(); }} className="bg-white dark:bg-slate-900 p-2 rounded-xl shadow-2xl w-full max-w-3xl flex flex-col md:flex-row gap-2 mt-4">
                <div className="w-full md:w-48 relative border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-800/50 shrink-0">
                  <FiMapPin className="text-[#0E9B00] absolute left-4 top-1/2 -translate-y-1/2" />
                  <select className="w-full appearance-none pl-10 pr-10 py-3 bg-transparent text-sm text-[#1D293D] dark:text-white font-bold focus:outline-none cursor-pointer">
                    <option value="Hyderabad" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">Hyderabad</option>
                    <option value="Bengaluru" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">Bengaluru</option>
                    <option value="Mumbai" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">Mumbai</option>
                  </select>
                  <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>

                <div className="flex-1 flex items-center px-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-800/50 relative">
                  <FiSearch className="text-slate-400 absolute left-4" />
                  <input 
                    type="text" 
                    value={search} 
                    onChange={(e) => setSearch(e.target.value)} 
                    placeholder="Search by builder, or project..." 
                    className="w-full pl-8 pr-10 py-3 bg-transparent text-sm focus:outline-none text-[#1D293D] dark:text-white" 
                  />
                  {search && (
                    <button type="button" onClick={() => setSearch('')} className="absolute right-4 text-slate-400 hover:text-slate-600 dark:text-slate-400 focus:outline-none flex items-center justify-center p-1">
                      <FiX size={16} />
                    </button>
                  )}
                </div>

                <div className="flex gap-2 w-full md:w-auto shrink-0 mt-2 md:mt-0">
                  <button type="button" className="flex-1 md:w-auto px-6 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-lg hover:bg-slate-200 dark:bg-slate-700 transition-colors py-3 border border-slate-200 dark:border-slate-800 flex items-center justify-center gap-2">
                    <FiFilter size={16} /> Filters
                  </button>
                  <button type="submit" className="flex-1 md:w-auto px-8 bg-[#0E9B00] text-white font-bold rounded-lg hover:bg-[#0F7715] transition-colors py-3 flex items-center justify-center gap-2">
                    <FiSearch size={16} /> Search
                  </button>
                </div>
              </form>
            </FloatingSearchBar>
          </div>
        </div>

        {/* Top Builders Grid */}
        <div className="max-w-[1200px] mx-auto px-4 mt-20">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8">Top Builders</h2>
          
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => <div key={i} className="h-[400px] bg-slate-200 dark:bg-slate-700 rounded-2xl animate-pulse"></div>)}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayBuilders.map((builder) => (
                <Link key={builder._id} href={`/builders/${builder._id}`} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-shadow flex flex-col group overflow-hidden">
                  
                  {/* Top Half: Project Image & Logo */}
                  <div className="h-48 bg-slate-200 dark:bg-slate-700 relative overflow-hidden shrink-0">
                    <img 
                      src={builder.coverImage || builder.projectImage || builder.images?.[0]?.url || `https://via.placeholder.com/600x400?text=${builder.name}`} 
                      alt={builder.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `https://via.placeholder.com/600x400?text=${encodeURIComponent(builder.name || 'Builder')}`;
                      }}
                    />
                    
                    {/* Floating Builder Logo */}
                    <div className="absolute -bottom-6 left-6 w-16 h-16 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex items-center justify-center text-[#1D293D] dark:text-white font-bold text-2xl">
                      <img src={builder.logo} alt={builder.name} className="w-full h-full object-contain p-1" onError={(e) => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
                      <span className="hidden w-full h-full items-center justify-center bg-[#F4F6F9]">
                        {builder.name?.[0]?.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Half: Builder Info */}
                  <div className="p-6 pt-10 flex-1 flex flex-col justify-between bg-white dark:bg-slate-900 relative z-10">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-[#1D293D] dark:text-white mb-1.5 truncate">{builder.name}</h3>
                      
                      <div className="flex items-center gap-1.5 text-xs text-[#626A78] dark:text-slate-400 mb-3">
                        <FiStar className="text-yellow-400 fill-yellow-400" size={14} />
                        <span className="font-bold text-[#1D293D] dark:text-white">{builder.rating?.toFixed(1) || '4.8'}</span>
                        <span>({builder.totalReviews || builder.reviews || 0} Reviews)</span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-[13px] text-[#1D293D] dark:text-white font-semibold mb-4 truncate">
                        <MdLocationOn className="text-[#0E9B00] shrink-0" size={16} />
                        {builder.location || builder.operatingCities?.[0] || 'Bangalore, Karnataka'}
                      </div>
                      
                      <div className="flex gap-2 text-[12px] text-[#1D293D] font-medium">
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#ECFCE6] rounded-[8px]">
                          <FiCheckCircle className="fill-[#1D293D] text-white" size={16} /> 
                          Projects: {builder.projectsCompleted || builder.totalProjectsCompleted || 186}
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#ECFCE6] rounded-[8px]">
                          <FiCheckCircle className="fill-[#1D293D] text-white" size={16} /> 
                          Ongoing: {builder.ongoingProjects?.length || builder.ongoingProjects || 87}
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-5 flex items-center">
                      <div className="px-3 py-1.5 bg-[#ECFCE6] text-[#0E9B00] rounded-[8px] text-[12px] font-bold flex items-center">
                        RERA Registered
                      </div>
                    </div>
                  </div>

                </Link>
              ))}
            </div>
          )}
        </div>

      </div>
    </>
  );
}
