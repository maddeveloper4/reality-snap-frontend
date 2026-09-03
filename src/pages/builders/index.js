import { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { builderAPI } from '@/services/api';

import FloatingSearchBar from '@/components/common/FloatingSearchBar';
import {
  FiSearch, FiMapPin, FiStar, FiChevronDown, FiCheckCircle, FiActivity, FiFilter, FiX
} from 'react-icons/fi';
import { MdLocationOn } from 'react-icons/md';

export default function BuildersPage() {
  const [builders, setBuilders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState('');

  useEffect(() => { fetchBuilders(); }, []);

  const fetchBuilders = async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedCity) params.city = selectedCity;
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
      <div className="bg-white dark:bg-slate-950 min-h-screen pb-20 xl:pl-20">
        
        <div className="max-w-[1100px] mx-auto px-6 md:px-16 lg:px-24 pt-8">
          {/* Hero Section */}
          <div className="relative w-full h-[320px] rounded-[24px] overflow-hidden flex flex-col items-center justify-center">
            <div className="absolute inset-0">
              <img src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/builders-hero.jpg" alt="Builders Hero" className="w-full h-full object-cover" onError={(e) => e.target.src = 'https://via.placeholder.com/1200x500'} />
            </div>
            <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: 'rgba(0, 44, 27, 0.43)' }}></div>
            
            <div className="relative z-40 text-center px-4 w-full flex flex-col items-center">
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 drop-shadow-md">Builder Directory</h1>
              <p className="text-[14px] text-white/90 drop-shadow-sm max-w-2xl leading-relaxed">
                Research verified builder profiles with completed, ongoing, and upcoming projects. Check RERA credentials and buyer reviews before investing.
              </p>
              
              {/* Integrated Search Bar */}
              <form onSubmit={(e) => { e.preventDefault(); fetchBuilders(); }} className="bg-white dark:bg-slate-900 p-2 rounded-[12px] shadow-lg w-full max-w-[700px] flex items-center mt-8">
                
                {/* City Dropdown */}
                <div className="w-[140px] relative border-r border-slate-200 dark:border-slate-800 shrink-0">
                  <select
                    value={selectedCity}
                    onChange={(e) => setSelectedCity(e.target.value)}
                    className="w-full appearance-none pl-4 pr-8 py-2.5 bg-transparent text-[14px] text-[#4B566B] dark:text-slate-300 font-medium focus:outline-none cursor-pointer"
                  >
                    <option value="" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">City</option>
                    <option value="Hyderabad" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">Hyderabad</option>
                    <option value="Bengaluru" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">Bengaluru</option>
                    <option value="Mumbai" className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">Mumbai</option>
                  </select>
                  <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                </div>

                {/* Search Input */}
                <div className="flex-1 flex items-center px-4 relative">
                  <FiMapPin className="text-slate-400 mr-2 shrink-0" size={16} />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by locality, landmark or project..."
                    className="w-full bg-transparent text-[14px] focus:outline-none text-[#1D293D] dark:text-white placeholder-[#999999]"
                  />
                  {search && (
                    <button type="button" onClick={() => setSearch('')} className="absolute right-2 text-slate-400 hover:text-slate-600 focus:outline-none">
                      <FiX size={16} />
                    </button>
                  )}
                </div>

                {/* Search Button */}
                <button type="submit" className="px-6 py-2.5 bg-[#0E9B00] text-white text-[14px] font-bold rounded-[8px] hover:bg-[#0F7715] transition-colors flex items-center gap-2 shrink-0">
                  <FiSearch size={16} /> Search
                </button>
                
              </form>
            </div>
          </div>

          {/* Top Builders Grid */}
          <div className="mt-12">
            <h2 className="text-[22px] font-bold text-[#091638] dark:text-white mb-6">Top Builders</h2>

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
                      <img src={builder.logo} alt={builder.name} className="w-full h-full object-contain p-1" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }} />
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
                        <span className="font-bold text-[#1D293D] dark:text-white">{builder.rating?.toFixed(1) || '0.0'}</span>
                        <span>({builder.reviewCount || 0} Reviews)</span>
                      </div>

                      <div className="flex items-center gap-2 text-[13px] text-[#1D293D] dark:text-white font-semibold mb-4 truncate">
                        <MdLocationOn className="text-[#0E9B00] shrink-0" size={16} />
                        {builder.city || 'Location not specified'}
                      </div>

                      <div className="flex gap-2 text-[12px] text-[#1D293D] font-medium">
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#ECFCE6] rounded-[8px]">
                          <FiCheckCircle className="fill-[#1D293D] text-white" size={16} />
                          Projects: {builder.completedProjects || 0}
                        </div>
                        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#ECFCE6] rounded-[8px]">
                          <FiCheckCircle className="fill-[#1D293D] text-white" size={16} />
                          Ongoing: {builder.ongoingProjects || 0}
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex items-center h-[28px]">
                      {builder.isVerified && (
                        <div className="px-3 py-1.5 bg-[#ECFCE6] text-[#0E9B00] rounded-[8px] text-[12px] font-bold flex items-center">
                          RERA Registered
                        </div>
                      )}
                    </div>
                  </div>

                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      </div>
    </>
  );
}
