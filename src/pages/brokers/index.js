import { Search, MapPin, Star, ChevronDown, Filter, X, Home, TrendingUp, Gavel } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { agentAPI } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { CITY } from '@/utils/locations';
import FloatingSearchBar from '@/components/common/FloatingSearchBar';

export default function BrokersPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [brokers, setBrokers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [sort, setSort] = useState('rating');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    if (!router.isReady) return;
    if (router.query.search) setSearch(router.query.search);
    if (router.query.specialization) setSpecialization(router.query.specialization);
    if (router.query.sort) setSort(router.query.sort);
  }, [router.isReady]);

  const fetchBrokers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { city: CITY, page, limit: 12 };
      if (search) params.search = search;
      if (specialization) params.specialization = specialization;
      if (sort) params.sort = sort;
      const { data } = await agentAPI.getAll(params);
      setBrokers(data.data || []);
      setTotalPages(data.meta?.totalPages || 1);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  }, [search, specialization, sort, page]);

  useEffect(() => { setPage(1); }, [search, specialization, sort]);
  useEffect(() => { fetchBrokers(); }, [fetchBrokers]);

  const onSubmit = (e) => { e.preventDefault(); setPage(1); fetchBrokers(); };

  return (
    <>
      <Head>
        <title>Find Expert Agents · Realto</title>
        <meta name="description" content="Connect with verified agents who can help you buy, sell or rent property." />
      </Head>

      <div className="bg-[#F4F6F9] dark:bg-[#0B162B] min-h-screen pb-20">

        {/* Hero Section */}
        <div className="relative w-full h-[280px] md:h-[320px] overflow-hidden flex flex-col items-center justify-center">
          <div className="absolute inset-0">
            <img src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/agents-hero.png" alt="Agents Hero" className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/1200x500'; }} />
          </div>
          <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: 'rgba(0, 44, 27, 0.43)' }}></div>

          <div className="relative z-40 text-center px-4 w-full max-w-5xl flex flex-col items-center">
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-2 drop-shadow-md">Find Expert Agents</h1>
            <p className="text-sm md:text-base text-white/90 drop-shadow mb-6">Connect with verified agents who can help you buy, rent or sell perfect property.</p>

            {/* Integrated Search Bar */}
            <FloatingSearchBar>
              <form onSubmit={onSubmit} className="bg-white dark:bg-[#14223A] p-2 rounded-xl shadow-2xl w-full max-w-4xl flex flex-col md:flex-row items-center divide-y md:divide-y-0 md:divide-x divide-slate-200 mt-2">
                <div className="flex-1 w-full flex items-center px-4 relative h-[53px] min-h-[53px]">
                  <MapPin className="text-slate-400 absolute left-4" />
                  <input
                    type="text"
                    placeholder="Search by location"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-transparent text-sm focus:outline-none pl-8 pr-10 h-full text-[#1D293D] placeholder-slate-400"
                  />
                  {search && (
                    <button type="button" onClick={() => setSearch('')} className="absolute right-4 text-slate-400 hover:text-slate-600 dark:text-[#B4BFBA] focus:outline-none flex items-center justify-center p-1">
                      <X size={16} />
                    </button>
                  )}
                </div>

                <div className="w-full md:w-56 relative px-2 h-[53px] flex items-center">
                  <select 
                    value={specialization} 
                    onChange={(e) => setSpecialization(e.target.value)} 
                    className="w-full appearance-none pl-4 pr-10 py-3 bg-transparent text-sm text-[#1D293D] dark:text-[#F5F7F6] focus:outline-none cursor-pointer"
                  >
                    <option value="" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">All Specializations</option>
                    <option value="apartment" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Apartments</option>
                    <option value="villa" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">House / Villa</option>
                    <option value="builder_floor" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Builder Floor</option>
                    <option value="residential" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Residential</option>
                    <option value="commercial" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Commercial</option>
                    <option value="plot" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Plot / Land</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>

                <div className="w-full md:w-48 relative px-2 h-[53px] flex items-center">
                  <select 
                    value={sort} 
                    onChange={(e) => setSort(e.target.value)} 
                    className="w-full appearance-none pl-4 pr-10 py-3 bg-transparent text-sm text-[#1D293D] dark:text-[#F5F7F6] focus:outline-none cursor-pointer"
                  >
                    <option value="rating" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Top Rated</option>
                    <option value="deals" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Most Deals</option>
                    <option value="experience" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Most Experienced</option>
                    <option value="newest" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Newest Agents</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>

                <div className="p-2 w-full md:w-auto shrink-0 flex gap-2">

                  <button type="submit" className="flex-1 md:w-auto px-8 py-2.5 bg-transparent border-2 border-[#0E9B00] text-[#0E9B00] font-bold rounded-lg hover:bg-[#ECFCE6] transition-colors flex items-center justify-center gap-2">
                    <Search /> Search
                  </button>
                </div>
              </form>
            </FloatingSearchBar>
          </div>
        </div>

        {/* All Agents Grid */}
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 mt-8 flex flex-col gap-10">

          {/* Top Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href={
                user
                  ? "/post-requirement?purpose=sell"
                  : `/auth/login?redirect=${encodeURIComponent('/post-requirement?purpose=sell')}`
              }
              className="bg-white dark:bg-[#14223A] rounded-[20px] shadow-[0px_2px_8px_rgba(11,32,71,0.04)] border border-slate-100 dark:border-white/5 hover:border-[#0E9B00] dark:hover:border-[#0E9B00] hover:shadow-lg transition-all p-6 flex flex-col items-center text-center justify-center group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-[#ECFCE6] text-[#0E9B00] group-hover:scale-110 transition-transform flex items-center justify-center mb-3">
                <Home size={22} />
              </div>
              <p className="font-bold text-[14px] text-[#1D293D] dark:text-[#F5F7F6] leading-snug group-hover:text-[#0E9B00] transition-colors">Looking to sell?<br />Get a free appraisal</p>
            </Link>
            <Link href="/ai/valuation" className="bg-white dark:bg-[#14223A] rounded-[20px] shadow-[0px_2px_8px_rgba(11,32,71,0.04)] border border-slate-100 dark:border-white/5 hover:border-[#0E9B00] dark:hover:border-[#0E9B00] hover:shadow-lg transition-all p-6 flex flex-col items-center text-center justify-center group cursor-pointer">
              <div className="w-12 h-12 rounded-full bg-[#ECFCE6] text-[#0E9B00] group-hover:scale-110 transition-transform flex items-center justify-center mb-3">
                <TrendingUp size={22} />
              </div>
              <p className="font-bold text-[14px] text-[#1D293D] dark:text-[#F5F7F6] leading-snug group-hover:text-[#0E9B00] transition-colors">Follow your property<br />to understand its value</p>
            </Link>
            <Link href="/properties?status=sold" className="bg-white dark:bg-[#14223A] rounded-[20px] shadow-[0px_2px_8px_rgba(11,32,71,0.04)] border border-slate-100 dark:border-white/5 hover:border-[#0E9B00] dark:hover:border-[#0E9B00] hover:shadow-lg transition-all p-6 flex flex-col items-center text-center justify-center group cursor-pointer">
              <div className="w-12 h-12 rounded-full bg-[#ECFCE6] text-[#0E9B00] group-hover:scale-110 transition-transform flex items-center justify-center mb-3">
                <Gavel size={22} />
              </div>
              <p className="font-bold text-[14px] text-[#1D293D] dark:text-[#F5F7F6] leading-snug group-hover:text-[#0E9B00] transition-colors">See recently sold<br />properties in your area</p>
            </Link>
          </div>

          <h2 className="text-[32px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-2">All Agents</h2>

          {loading ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => <div key={i} className="h-80 bg-slate-200 dark:bg-slate-700 rounded-2xl animate-pulse"></div>)}
            </div>
          ) : brokers.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-[#14223A] rounded-2xl border border-slate-100 dark:border-white/5 shadow-sm">
              <p className="text-lg font-bold text-[#1D293D] mb-2">No agents found</p>
              <p className="text-sm text-[#626A78]">Try adjusting your search filters or try a different location.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full">
              {brokers.map((agent) => (
                <Link key={agent._id} href={`/brokers/${agent._id}`} className="w-full bg-white dark:bg-[#14223A] rounded-[20px] border border-[#E6E9ED] dark:border-white/5 overflow-hidden hover:shadow-lg transition-shadow group flex flex-col">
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
                    <div className="flex items-center gap-1.5 text-[14px] text-[#626A78] dark:text-[#B4BFBA]">
                      <Star className="text-[#FEB823] fill-[#FEB823]" size={14} />
                      <span className="font-bold text-[16px] text-[#1D293D] dark:text-[#F5F7F6]">
                        {(agent.reviewCount || 0) > 0 ? agent.rating?.toFixed(1) || '0.0' : '0.0'}
                      </span>
                      <span>({agent.reviewCount || 0} Reviews)</span>
                    </div>
                    <p className="text-[14px] text-[#222222] dark:text-[#B4BFBA] font-medium truncate">{agent.city || 'Hyderabad'}, {agent.state || 'Telangana'}</p>
                    <p className="text-[12px] text-[#626A78] dark:text-[#B4BFBA] truncate">Specialization: {agent.specialization || 'Residential Sales'}</p>
                    <p className="text-[12px] text-[#626A78] dark:text-[#B4BFBA] truncate">Deals Closed: {agent.dealsClosed || '320'}+</p>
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
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-white/5 text-[#4B566B] dark:text-[#B4BFBA] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-[#14223A]"
              >&lt;</button>
              {Array.from({ length: Math.max(1, Math.min(totalPages, 10)) }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`w-10 h-10 rounded-lg text-sm font-bold flex items-center justify-center ${page === i + 1 ? 'bg-[#0E9B00] text-white border-[#0E9B00]' : 'bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 text-[#4B566B] dark:text-[#B4BFBA] hover:border-[#0E9B00] hover:text-[#0E9B00]'}`}
                >{i + 1}</button>
              ))}
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-white/5 text-[#4B566B] dark:text-[#B4BFBA] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-[#14223A]"
              >&gt;</button>
            </div>
          )}
        </div>

      </div>
    </>
  );
}
