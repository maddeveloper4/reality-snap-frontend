import { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { builderAPI } from '@/services/api';
import { CITY } from '@/utils/locations';
import { 
  FiSearch, FiMapPin, FiStar, FiChevronDown, FiCheckCircle
} from 'react-icons/fi';
import { MdOutlineBusiness } from 'react-icons/md';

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

  // Fallback dummy data if DB is empty to match Figma layout
  const dummyBuilders = Array(6).fill({
    _id: 'dummy',
    companyName: 'Prestige Group',
    rating: 4.8,
    reviews: 342,
    location: 'Bengaluru, Karnataka',
    projectsCompleted: 134,
    ongoingProjects: 27,
    hasRera: true,
    logo: '/images/builder-logo.png',
    projectImage: 'https://via.placeholder.com/600x400'
  });

  const displayBuilders = builders.length >= 3 ? builders : dummyBuilders.map((b, i) => ({ ...b, _id: `dummy${i}` }));

  return (
    <>
      <Head>
        <title>Builder Directory · Reality Snap</title>
        <meta name="description" content="Research verified builder profiles with completed, ongoing, and upcoming projects." />
      </Head>
      
      <div className="bg-[#F4F6F9] min-h-screen pb-20">
        
        {/* Hero Section */}
        <div className="relative w-full h-[400px] bg-slate-900 overflow-hidden flex flex-col items-center justify-center pt-8">
          <div className="absolute inset-0 opacity-50 mix-blend-overlay">
            <img src="/images/builders-hero.png" alt="Builders Hero" className="w-full h-full object-cover" onError={(e) => e.target.src='https://via.placeholder.com/1200x500'} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-transparent to-slate-900/40"></div>
          
          <div className="relative z-10 text-center px-4 w-full max-w-4xl flex flex-col items-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-md">Builder Directory</h1>
            <p className="text-sm md:text-base text-white/90 drop-shadow-sm mb-10 max-w-2xl leading-relaxed">
              Research verified builder profiles with completed, ongoing, and upcoming projects. Check RERA credentials and buyer reviews before investing.
            </p>
            
            {/* Integrated Search Bar */}
            <form onSubmit={(e) => { e.preventDefault(); fetchBuilders(); }} className="bg-white p-2 rounded-xl shadow-2xl w-full max-w-3xl flex flex-col md:flex-row gap-2">
              <div className="w-full md:w-48 relative border border-slate-200 rounded-lg bg-slate-50 shrink-0">
                <FiMapPin className="text-[#0E9B00] absolute left-4 top-1/2 -translate-y-1/2" />
                <select className="w-full appearance-none pl-10 pr-10 py-3 bg-transparent text-sm text-[#1D293D] font-bold focus:outline-none cursor-pointer">
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Mumbai">Mumbai</option>
                </select>
                <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>

              <div className="flex-1 flex items-center px-4 border border-slate-200 rounded-lg bg-slate-50 relative">
                <FiSearch className="text-slate-400 absolute left-4" />
                <input 
                  type="text" 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)} 
                  placeholder="Search by builder, or project..." 
                  className="w-full pl-8 py-3 bg-transparent text-sm focus:outline-none text-[#1D293D]" 
                />
              </div>

              <button type="submit" className="w-full md:w-auto px-8 py-3 bg-[#0E9B00] text-white font-bold rounded-lg hover:bg-[#0F7715] transition-colors">
                Search
              </button>
            </form>
          </div>
        </div>

        {/* Top Builders Grid */}
        <div className="max-w-[1200px] mx-auto px-4 mt-12">
          <h2 className="text-2xl font-bold text-[#1D293D] mb-8">Top Builders</h2>
          
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => <div key={i} className="h-[400px] bg-slate-200 rounded-2xl animate-pulse"></div>)}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayBuilders.map((builder) => (
                <Link key={builder._id} href={`/builders/${builder._id}`} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl transition-shadow flex flex-col group overflow-hidden">
                  
                  {/* Top Half: Project Image & Logo */}
                  <div className="relative h-48 w-full bg-slate-200 overflow-hidden shrink-0">
                    <img 
                      src={builder.projectImage || builder.images?.[0]?.url || `https://via.placeholder.com/600x400?text=${builder.companyName}`} 
                      alt="" 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                    />
                    
                    {/* Floating Builder Logo */}
                    <div className="absolute -bottom-6 left-6 w-16 h-16 bg-white rounded-xl shadow-md border-2 border-white flex items-center justify-center overflow-hidden">
                      {builder.logo ? (
                        <img src={builder.logo} alt={builder.companyName} className="w-full h-full object-contain p-1" onError={(e) => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
                      ) : null}
                      <div className="w-full h-full flex items-center justify-center bg-[#F4F6F9] text-[#0E9B00] font-bold text-xl" style={{ display: builder.logo ? 'none' : 'flex' }}>
                        {builder.companyName?.[0]?.toUpperCase()}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Half: Builder Info */}
                  <div className="p-6 pt-10 flex-1 flex flex-col justify-between bg-white relative z-10">
                    <div>
                      <h3 className="text-lg font-bold text-[#1D293D] mb-1.5 truncate">{builder.companyName}</h3>
                      
                      <div className="flex items-center gap-1.5 text-xs text-[#626A78] mb-3">
                        <FiStar className="text-yellow-400 fill-yellow-400" size={14} />
                        <span className="font-bold text-[#1D293D]">{builder.rating?.toFixed(1) || '4.8'}</span>
                        <span>({builder.totalReviews || builder.reviews || 0} Reviews)</span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 text-[11px] text-[#4B566B] mb-4 truncate">
                        <FiMapPin className="text-[#0E9B00] shrink-0" size={14} />
                        {builder.location || builder.operatingCities?.[0] || 'Bengaluru, Karnataka'}
                      </div>
                      
                      <div className="flex gap-6 text-[11px] text-[#4B566B] font-medium">
                        <div className="flex items-center gap-1.5"><MdOutlineBusiness className="text-slate-400" size={14} /> Projects: {builder.projectsCompleted || builder.totalProjectsCompleted || 134}</div>
                        <div className="flex items-center gap-1.5"><FiActivity className="text-slate-400" size={14} /> Ongoing: {builder.ongoingProjects?.length || builder.ongoingProjects || 27}</div>
                      </div>
                    </div>
                    
                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center">
                      <div className="px-3 py-1 bg-[#ECFCE6] text-[#0E9B00] border border-[#0E9B00]/20 rounded-full text-[10px] font-bold flex items-center gap-1">
                        <FiCheckCircle size={12} /> RERA Registered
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
