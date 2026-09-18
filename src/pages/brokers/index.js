import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { agentAPI } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { CITY } from '@/utils/locations';
import FloatingSearchBar from '@/components/common/FloatingSearchBar';
import {
  FiSearch, FiMapPin, FiStar, FiChevronDown, FiFilter, FiX, FiHome, FiTrendingUp
} from 'react-icons/fi';
import { TbGavel } from 'react-icons/tb';

export default function BrokersPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [brokers, setBrokers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchBrokers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { city: CITY, page, limit: 12 };
      if (search) params.search = search;
      const { data } = await agentAPI.getAll(params);
      setBrokers(data.data || []);
      setTotalPages(data.meta?.totalPages || 1);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  }, [search, page]);

  useEffect(() => { setPage(1); }, [search]);
  useEffect(() => { fetchBrokers(); }, [fetchBrokers]);

  const onSubmit = (e) => { e.preventDefault(); setPage(1); fetchBrokers(); };

  return (
    <>
      <Head>
        <title>Find Expert Agents · Realto</title>
        <meta name="description" content="Connect with verified agents who can help you buy, sell or rent property." />
      </Head>

      <div className="bg-[#F4F6F9] dark:bg-[#0B1120] min-h-screen pb-20">

        {/* Hero Section */}
        <div className="relative w-full h-[calc(100vh-60px)] lg:h-[calc(100vh-80px)] overflow-hidden flex flex-col items-center justify-center pt-8">
          <div className="absolute inset-0">
            <img src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/agents-hero.png" alt="Agents Hero" className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/1200x500'; }} />
          </div>
          <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: 'rgba(0, 44, 27, 0.43)' }}></div>

          <div className="relative z-40 text-center px-4 w-full max-w-5xl flex flex-col items-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-md">Find Expert Agents</h1>
            <p className="text-lg text-white/90 drop-shadow mb-8">Connect with verified agents who can help you buy, rent or sell perfect property.</p>

            {(!user || user.role === 'user') && (
              <Link href="/auth/register" className="px-6 py-2.5 bg-transparent border-2 border-white text-white font-bold rounded-full hover:bg-white dark:bg-[#112240] hover:text-slate-900 dark:text-[#F5F7F6] transition-colors mb-12">
                Become an Agent
              </Link>
            )}

            {/* Integrated Search Bar */}
            <FloatingSearchBar>
              <form onSubmit={onSubmit} className="bg-white dark:bg-[#112240] p-2 rounded-xl shadow-2xl w-full max-w-4xl flex flex-col md:flex-row items-center divide-y md:divide-y-0 md:divide-x divide-slate-200 mt-4">
                <div className="flex-1 w-full flex items-center px-4 relative">
                  <FiMapPin className="text-slate-400 absolute left-4" />
                  <input
                    type="text"
                    placeholder="Search by location"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-transparent text-sm focus:outline-none pl-8 pr-10 py-3 text-[#1D293D] placeholder-slate-400"
                  />
                  {search && (
                    <button type="button" onClick={() => setSearch('')} className="absolute right-4 text-slate-400 hover:text-slate-600 dark:text-[#B8CDF4] focus:outline-none flex items-center justify-center p-1">
                      <FiX size={16} />
                    </button>
                  )}
                </div>

                <div className="w-full md:w-56 relative px-2">
                  <select className="w-full appearance-none pl-4 pr-10 py-3 bg-transparent text-sm text-[#1D293D] dark:text-[#F5F7F6] focus:outline-none cursor-pointer">
                    <option value="" className="bg-white dark:bg-[#112240] text-slate-900 dark:text-[#F5F7F6]">Property Type</option>
                    <option value="residential" className="bg-white dark:bg-[#112240] text-slate-900 dark:text-[#F5F7F6]">Residential</option>
                    <option value="commercial" className="bg-white dark:bg-[#112240] text-slate-900 dark:text-[#F5F7F6]">Commercial</option>
                  </select>
                  <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>

                <div className="w-full md:w-48 relative px-2">
                  <select className="w-full appearance-none pl-4 pr-10 py-3 bg-transparent text-sm text-[#1D293D] dark:text-[#F5F7F6] focus:outline-none cursor-pointer">
                    <option value="" className="bg-white dark:bg-[#112240] text-slate-900 dark:text-[#F5F7F6]">Price</option>
                    <option value="0-50L" className="bg-white dark:bg-[#112240] text-slate-900 dark:text-[#F5F7F6]">Under 50L</option>
                    <option value="50L-1Cr" className="bg-white dark:bg-[#112240] text-slate-900 dark:text-[#F5F7F6]">50L - 1Cr</option>
                  </select>
                  <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>

                <div className="p-2 w-full md:w-auto shrink-0 flex gap-2">

                  <button type="submit" className="flex-1 md:w-auto px-8 py-2.5 bg-transparent border-2 border-[#0E9B00] text-[#0E9B00] font-bold rounded-lg hover:bg-[#ECFCE6] transition-colors flex items-center justify-center gap-2">
                    <FiSearch /> Search
                  </button>
                </div>
              </form>
            </FloatingSearchBar>
          </div>
        </div>

        {/* All Agents Grid */}
        <div className="w-full px-[80px] pb-[70px] mt-8 flex flex-col gap-[50px]">

          {/* Top Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#112240] rounded-[20px] shadow-[0px_2px_8px_rgba(11,32,71,0.04)] border border-slate-100 dark:border-white/5 p-6 flex flex-col items-center text-center justify-center">
              <div className="w-12 h-12 rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center mb-3">
                <FiHome size={22} />
              </div>
              <p className="font-bold text-[14px] text-[#1D293D] dark:text-[#F5F7F6] leading-snug">Looking to sell?<br />Get a free appraisal</p>
            </div>
            <div className="bg-white dark:bg-[#112240] rounded-[20px] shadow-[0px_2px_8px_rgba(11,32,71,0.04)] border border-slate-100 dark:border-white/5 p-6 flex flex-col items-center text-center justify-center">
              <div className="w-12 h-12 rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center mb-3">
                <FiTrendingUp size={22} />
              </div>
              <p className="font-bold text-[14px] text-[#1D293D] dark:text-[#F5F7F6] leading-snug">Follow your property<br />to understand its value</p>
            </div>
            <div className="bg-white dark:bg-[#112240] rounded-[20px] shadow-[0px_2px_8px_rgba(11,32,71,0.04)] border border-slate-100 dark:border-white/5 p-6 flex flex-col items-center text-center justify-center">
              <div className="w-12 h-12 rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center mb-3">
                <TbGavel size={22} />
              </div>
              <p className="font-bold text-[14px] text-[#1D293D] dark:text-[#F5F7F6] leading-snug">See recently sold<br />properties in your area</p>
            </div>
          </div>

          <h2 className="text-[32px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-6">All Agents</h2>

          {loading ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => <div key={i} className="h-80 bg-slate-200 dark:bg-slate-700 rounded-2xl animate-pulse"></div>)}
            </div>
          ) : brokers.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-[#112240] rounded-2xl border border-slate-100 dark:border-white/5 shadow-sm">
              <p className="text-lg font-bold text-[#1D293D] mb-2">No agents found</p>
              <p className="text-sm text-[#626A78]">Try adjusting your search filters or try a different location.</p>
            </div>
          ) : (
            <div className="flex flex-wrap gap-[20px]">
              {brokers.map((agent) => (
                <Link key={agent._id} href={`/brokers/${agent._id}`} className="w-[290px] shrink-0 bg-white dark:bg-[#112240] rounded-[20px] border border-[#E6E9ED] dark:border-white/5 overflow-hidden hover:shadow-lg transition-shadow group flex flex-col">
                  {/* Photo with padding */}
                  <div className="p-[12px] pb-0">
                    <div className="h-44 bg-slate-200 dark:bg-slate-700 relative overflow-hidden rounded-[12px] shrink-0">
                      {agent.user?.avatar ? (
                        <img src={agent.user.avatar} alt={agent.user?.name || 'Agent'} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/300'; }} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[#1D293D] text-white text-4xl font-bold">
                          {agent.user?.name?.[0]?.toUpperCase() || 'A'}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Info Bottom Half */}
                  <div className="p-4 flex flex-col gap-[4px]">
                    <h3 className="font-bold text-[#1D293D] dark:text-[#F5F7F6] text-[18px] truncate">{agent.user?.name || 'Agent'}</h3>
                    <div className="flex items-center gap-1.5 text-[14px] text-[#626A78] dark:text-[#B8CDF4]">
                      <FiStar className="text-[#FEB823] fill-[#FEB823]" size={14} />
                      <span className="font-bold text-[16px] text-[#1D293D] dark:text-[#F5F7F6]">
                        {(agent.reviewCount || 0) > 0 ? agent.rating?.toFixed(1) || '0.0' : '0.0'}
                      </span>
                      <span>({agent.reviewCount || 0} Reviews)</span>
                    </div>
                    <p className="text-[14px] text-[#222222] dark:text-[#B8CDF4] font-medium truncate">{agent.city || 'Hyderabad'}, {agent.state || 'Telangana'}</p>
                    <p className="text-[12px] text-[#626A78] dark:text-[#B8CDF4] truncate">Specialization: {agent.specialization || 'Residential Sales'}</p>
                    <p className="text-[12px] text-[#626A78] dark:text-[#B8CDF4] truncate">Deals Closed: {agent.dealsClosed || '320'}+</p>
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
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-white/5 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed bg-white"
              >&lt;</button>
              {Array.from({ length: Math.max(1, Math.min(totalPages, 10)) }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-10 h-10 rounded-lg text-sm font-bold flex items-center justify-center ${page === i + 1 ? 'bg-[#0E9B00] text-white border-[#0E9B00]' : 'bg-white border border-slate-200 dark:border-white/5 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00]'}`}
                >{i + 1}</button>
              ))}
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-white/5 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed bg-white"
              >&gt;</button>
            </div>
          )}
        </div>

      </div>
    </>
  );
}
