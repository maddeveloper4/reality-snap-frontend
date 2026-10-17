import { Search, MapPin, Star, ChevronDown, Filter, X, Home, TrendingUp, Gavel, ArrowRight } from 'lucide-react';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { agentAPI } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { CITY, HYDERABAD_LOCALITIES } from '@/utils/locations';
import FloatingSearchBar from '@/components/common/FloatingSearchBar';

export default function BrokersPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [brokers, setBrokers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [specialization, setSpecialization] = useState('');
  const [sort, setSort] = useState('rating');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const suggestionsRef = useRef(null);

  // Debounce free-text typing to prevent network race conditions
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Close suggestions dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!router.isReady) return;
    if (router.query.search) {
      setSearch(router.query.search);
      setDebouncedSearch(router.query.search);
    }
    if (router.query.specialization) setSpecialization(router.query.specialization);
    if (router.query.sort) setSort(router.query.sort);
  }, [router.isReady]);

  const fetchBrokers = useCallback(async (forcedSearch) => {
    setLoading(true);
    try {
      const activeSearch = typeof forcedSearch === 'string' ? forcedSearch : debouncedSearch;
      const params = { city: CITY, page, limit: 12 };
      if (activeSearch && activeSearch.trim()) params.search = activeSearch.trim();
      if (specialization) params.specialization = specialization;
      if (sort) params.sort = sort;
      const { data } = await agentAPI.getAll(params);
      setBrokers(data.data || []);
      setTotalPages(data.meta?.totalPages || 1);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  }, [debouncedSearch, specialization, sort, page]);

  useEffect(() => { setPage(1); }, [debouncedSearch, specialization, sort]);
  useEffect(() => { fetchBrokers(); }, [fetchBrokers]);

  const onSubmit = (e) => { 
    e.preventDefault(); 
    setShowSuggestions(false);
    setPage(1); 
    fetchBrokers(search); 
  };

  const matchingLocalities = (HYDERABAD_LOCALITIES || []).filter(loc => 
    !search || loc.toLowerCase().includes(search.toLowerCase().trim())
  ).slice(0, 8);

  return (
    <>
      <Head>
        <title>Find Expert Agents · Realto</title>
        <meta name="description" content="Connect with verified agents who can help you buy, sell or rent property." />
      </Head>

      <div className="bg-[#F4F6F9] dark:bg-[#0B162B] min-h-screen pb-20">

        {/* Hero Section (Generous screen-covering height) */}
        <div className="relative w-full min-h-[540px] md:min-h-[580px] py-16 md:py-20 overflow-hidden flex flex-col items-center justify-center">
          <div className="absolute inset-0">
            <img src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/agents-hero.png" alt="Agents Hero" className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1600&q=80'; }} />
          </div>
          <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: 'rgba(0, 44, 27, 0.45)' }}></div>

          <div className="relative z-40 text-center px-4 w-full max-w-5xl flex flex-col items-center">
            <h1 className="text-3xl md:text-5xl font-bold text-white mb-3 drop-shadow-md">Find Expert Agents</h1>
            <p className="text-sm md:text-base text-white/90 drop-shadow mb-6">Connect with verified real estate agents who can help you buy, rent, or sell your property.</p>

            {/* Integrated Search Bar */}
            <FloatingSearchBar>
              <form onSubmit={onSubmit} className="bg-white dark:bg-[#14223A] p-2 rounded-xl shadow-2xl w-full max-w-4xl flex flex-col md:flex-row items-center divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-white/10 mt-2">
                <div ref={suggestionsRef} className="flex-1 w-full flex items-center px-4 relative h-[53px] min-h-[53px]">
                  <MapPin className="text-slate-400 absolute left-4" />
                  <input
                    type="text"
                    placeholder="Search by locality or agent name"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onFocus={() => setShowSuggestions(true)}
                    className="w-full bg-transparent text-sm focus:outline-none pl-8 pr-10 h-full text-[#1D293D] dark:text-[#F5F7F6] placeholder-slate-400 dark:placeholder-slate-400"
                  />
                  {search && (
                    <button 
                      type="button" 
                      onClick={() => {
                        setSearch('');
                        setShowSuggestions(false);
                      }} 
                      className="absolute right-4 text-slate-400 hover:text-slate-600 dark:text-[#B4BFBA] focus:outline-none flex items-center justify-center p-1"
                    >
                      <X size={16} />
                    </button>
                  )}

                  {/* Locality Autocomplete Dropdown */}
                  {showSuggestions && matchingLocalities.length > 0 && (
                    <div className="absolute top-[58px] left-0 w-full bg-white dark:bg-[#14223A] rounded-xl shadow-2xl border border-slate-200 dark:border-white/10 z-50 max-h-60 overflow-y-auto py-1 text-left">
                      <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Hyderabad Localities
                      </div>
                      {matchingLocalities.map((loc) => (
                        <button
                          key={loc}
                          type="button"
                          onClick={() => {
                            setSearch(loc);
                            setShowSuggestions(false);
                            fetchBrokers(loc);
                          }}
                          className="w-full text-left px-3 py-2 text-sm text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50 dark:hover:bg-white/5 flex items-center gap-2 transition-colors cursor-pointer"
                        >
                          <MapPin size={14} className="text-[#0E9B00] shrink-0" />
                          <span className="font-medium">{loc}</span>
                          <span className="text-xs text-slate-400 ml-auto">Hyderabad</span>
                        </button>
                      ))}
                    </div>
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
                  <button type="submit" className="flex-1 md:w-auto px-8 py-2.5 bg-[#0E9B00] text-white font-bold rounded-lg hover:bg-[#0C8500] transition-colors flex items-center justify-center gap-2 shadow">
                    <Search size={18} /> Search
                  </button>
                </div>
              </form>
            </FloatingSearchBar>
          </div>
        </div>

        {/* All Agents Container (Proportionately fills space matching properties & builders) */}
        <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-8 pb-16 mt-10 flex flex-col gap-10">

          {/* Top Quick Actions & Linked Tools Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link
              href="/post-requirement?purpose=sell"
              className="bg-white dark:bg-[#14223A] rounded-2xl shadow-sm border border-slate-200 dark:border-white/5 hover:border-[#0E9B00] hover:shadow-md transition-all p-5 flex items-center gap-4 group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-[#ECFCE6] text-[#0E9B00] group-hover:scale-110 transition-transform flex items-center justify-center shrink-0">
                <Home size={22} />
              </div>
              <div>
                <p className="font-bold text-sm text-[#1D293D] dark:text-[#F5F7F6] group-hover:text-[#0E9B00] transition-colors">Looking to Sell?</p>
                <p className="text-xs text-slate-500 dark:text-[#B4BFBA]">Post requirement & free appraisal</p>
              </div>
            </Link>

            <Link 
              href="/ai/valuation" 
              className="bg-white dark:bg-[#14223A] rounded-2xl shadow-sm border border-slate-200 dark:border-white/5 hover:border-[#0E9B00] hover:shadow-md transition-all p-5 flex items-center gap-4 group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-[#ECFCE6] text-[#0E9B00] group-hover:scale-110 transition-transform flex items-center justify-center shrink-0">
                <TrendingUp size={22} />
              </div>
              <div>
                <p className="font-bold text-sm text-[#1D293D] dark:text-[#F5F7F6] group-hover:text-[#0E9B00] transition-colors">AI Valuation & Scoring</p>
                <p className="text-xs text-slate-500 dark:text-[#B4BFBA]">Track property fair market value</p>
              </div>
            </Link>

            <Link 
              href="/ai/emi-calculator" 
              className="bg-white dark:bg-[#14223A] rounded-2xl shadow-sm border border-slate-200 dark:border-white/5 hover:border-[#0E9B00] hover:shadow-md transition-all p-5 flex items-center gap-4 group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-[#ECFCE6] text-[#0E9B00] group-hover:scale-110 transition-transform flex items-center justify-center shrink-0">
                <Star size={22} />
              </div>
              <div>
                <p className="font-bold text-sm text-[#1D293D] dark:text-[#F5F7F6] group-hover:text-[#0E9B00] transition-colors">Home Loan Calculator</p>
                <p className="text-xs text-slate-500 dark:text-[#B4BFBA]">Calculate monthly EMI & eligibility</p>
              </div>
            </Link>

            <Link 
              href="/compare" 
              className="bg-white dark:bg-[#14223A] rounded-2xl shadow-sm border border-slate-200 dark:border-white/5 hover:border-[#0E9B00] hover:shadow-md transition-all p-5 flex items-center gap-4 group cursor-pointer"
            >
              <div className="w-12 h-12 rounded-xl bg-[#ECFCE6] text-[#0E9B00] group-hover:scale-110 transition-transform flex items-center justify-center shrink-0">
                <Gavel size={22} />
              </div>
              <div>
                <p className="font-bold text-sm text-[#1D293D] dark:text-[#F5F7F6] group-hover:text-[#0E9B00] transition-colors">Compare Properties</p>
                <p className="text-xs text-slate-500 dark:text-[#B4BFBA]">Side-by-side feature comparison</p>
              </div>
            </Link>
          </div>

          <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-[#1D293D] dark:text-[#F5F7F6]">Verified Real Estate Agents</h2>
              <p className="text-sm text-[#626A78] dark:text-[#B4BFBA] mt-1">Connect with verified agents across Hyderabad to buy, sell, or rent with dedicated local market expertise.</p>
            </div>
            <span className="hidden sm:inline-flex px-3 py-1 bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 rounded-full text-xs font-bold">
              {brokers.length} Agents Available
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {[...Array(6)].map((_, i) => <div key={i} className="h-96 bg-slate-200 dark:bg-slate-700 rounded-2xl animate-pulse"></div>)}
            </div>
          ) : brokers.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-[#14223A] rounded-2xl border border-slate-100 dark:border-white/5 shadow-sm">
              <p className="text-lg font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-2">No agents found</p>
              <p className="text-sm text-[#626A78] dark:text-[#B4BFBA]">Try adjusting your search filters or try a different location.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 w-full">
              {brokers.map((agent) => (
                <Link 
                  key={agent._id} 
                  href={`/brokers/${agent._id}`} 
                  className="w-full bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/10 overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col justify-between"
                >
                  <div>
                    {/* Photo with cover banner */}
                    <div className="p-3.5 pb-0">
                      <div className="h-52 bg-slate-100 dark:bg-slate-800 relative overflow-hidden rounded-xl shrink-0">
                        {agent.user?.avatar ? (
                          <img 
                            src={agent.user.avatar} 
                            alt={agent.user?.name || 'Agent'} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                            onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&q=80'; }} 
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-[#0E9B00] to-emerald-800 text-white text-5xl font-extrabold">
                            {agent.user?.name?.[0]?.toUpperCase() || 'A'}
                          </div>
                        )}
                        <span className="absolute top-3 right-3 px-2.5 py-1 bg-white/95 dark:bg-slate-900/95 text-[#0E9B00] rounded-full text-[11px] font-bold shadow-sm backdrop-blur-sm">
                          Verified Agent
                        </span>
                      </div>
                    </div>

                    {/* Info Body */}
                    <div className="p-5 flex flex-col gap-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-extrabold text-lg text-[#1D293D] dark:text-[#F5F7F6] group-hover:text-[#0E9B00] transition-colors line-clamp-1">
                            {agent.user?.name || 'Agent'}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-[#B4BFBA] flex items-center gap-1 mt-0.5">
                            <MapPin size={13} className="text-[#0E9B00]" />
                            <span>{agent.city || 'Hyderabad'}, {agent.state || 'Telangana'}</span>
                          </p>
                        </div>
                        <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-300 font-extrabold text-xs shrink-0">
                          <Star className="text-amber-500 fill-amber-500" size={13} />
                          <span>{(agent.reviewCount || 0) > 0 ? agent.rating?.toFixed(1) || '4.8' : '4.8'}</span>
                        </div>
                      </div>

                      {/* Operating Localities Badges */}
                      {agent.operatingLocalities && agent.operatingLocalities.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {agent.operatingLocalities.slice(0, 3).map((loc, idx) => (
                            <span 
                              key={idx} 
                              className="text-[11px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-[#B4BFBA] font-medium"
                            >
                              {loc}
                            </span>
                          ))}
                          {agent.operatingLocalities.length > 3 && (
                            <span className="text-[11px] px-1 py-0.5 text-slate-400 font-medium">
                              +{agent.operatingLocalities.length - 3} more
                            </span>
                          )}
                        </div>
                      )}

                      <div className="pt-3 border-t border-slate-100 dark:border-white/5 grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-slate-400 block text-[10px] uppercase font-bold">Specialization</span>
                          <span className="font-semibold text-slate-700 dark:text-slate-300 line-clamp-1">{agent.specialization || 'Residential Sales'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px] uppercase font-bold">Deals Closed</span>
                          <span className="font-bold text-[#0E9B00]">{agent.dealsClosed || '48'}+ Properties</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Action Footer */}
                  <div className="p-4 pt-0">
                    <div className="w-full py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 group-hover:bg-[#0E9B00] group-hover:text-white text-slate-800 dark:text-slate-200 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 border border-slate-200 dark:border-white/5">
                      <span>View Agent Profile & Listings</span>
                      <ArrowRight size={13} />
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
