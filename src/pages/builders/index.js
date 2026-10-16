import { Search, MapPin, Star, ChevronDown, CheckCircle, Activity, Filter, X, Info } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import FloatingSearchBar from '@/components/common/FloatingSearchBar';
import AdvertisementBlock from '@/components/ad/AdvertisementBlock';
import { builderAPI, contentAPI, adAPI } from '@/services/api';

export default function BuildersPage() {
  const [builders, setBuilders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => { setPage(1); }, [search, selectedCity]);
  useEffect(() => { fetchBuilders(); }, [search, selectedCity, page]);

  // Fetch dynamic city suggestions on mount
  useEffect(() => {
    contentAPI.getCities()
      .then(res => {
        const uniqueCities = res.data?.data || [];
        setCitySuggestions(uniqueCities);
      })
      .catch(err => console.error(err));
  }, []);

  const fetchBuilders = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (selectedCity) params.city = selectedCity;
      if (search) params.search = search;
      
      const buildersRes = await builderAPI.getAll(params);
      
      setBuilders(buildersRes.data?.data || []);
      setTotalPages(buildersRes.data?.meta?.totalPages || 1);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const displayBuilders = builders;

  return (
    <>
      <Head>
        <title>Builder Directory · Realto</title>
        <meta name="description" content="Research verified builder profiles with completed, ongoing, and upcoming projects." />
      </Head>
      <div className="bg-white dark:bg-[var(--rt-bg-page)] min-h-screen pb-20">

        <div className="w-full">
          {/* Hero Section (Generous screen-covering height) */}
          <div className="relative w-full min-h-[540px] md:min-h-[580px] py-16 md:py-20 overflow-hidden flex flex-col items-center justify-center">
            <div className="absolute inset-0">
              <img src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/builders-hero.jpg" alt="Builders Hero" className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/1200x500/e2e8f0/64748b?text=Builders'; }} />
            </div>
            <div className="absolute inset-0 pointer-events-none" style={{ backgroundColor: 'rgba(0, 44, 27, 0.43)' }}></div>

            <div className="relative z-40 text-center px-4 w-full flex flex-col items-center">
              <h1 className="text-3xl md:text-5xl font-bold text-white mb-3 drop-shadow-md leading-tight">Builder Directory</h1>
              <p className="text-sm md:text-base text-white/90 drop-shadow-sm max-w-3xl leading-relaxed mb-6">
                Research verified builder profiles with completed, ongoing, and upcoming projects. Check RERA credentials and buyer reviews before investing.
              </p>

              {/* Integrated Search Bar */}
              <FloatingSearchBar>
              <form onSubmit={(e) => { e.preventDefault(); setPage(1); fetchBuilders(); }} className="bg-white dark:bg-[#14223A] p-4 md:p-[20px] rounded-[16px] shadow-lg w-full max-w-[896px] flex flex-col md:flex-row items-center gap-4 mt-2">

                {/* Inputs Container */}
                <div className="flex-1 flex items-center border border-slate-300 dark:border-white/5 rounded-[8px] h-[54px] w-full">
                  {/* City Dropdown (Dynamic) */}
                  <div className="w-[140px] h-full relative border-r border-slate-300 dark:border-white/5 shrink-0">
                    <select
                      value={selectedCity}
                      onChange={(e) => setSelectedCity(e.target.value)}
                      className="w-full h-full appearance-none pl-6 pr-8 bg-transparent text-[16px] text-[#4B566B] dark:text-[#B4BFBA] font-bold focus:outline-none cursor-pointer"
                    >
                      <option value="" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">City</option>
                      {citySuggestions.map((city, idx) => (
                        <option key={idx} value={city} className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">{city}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-[#4B566B] dark:text-[#B4BFBA] pointer-events-none" size={20} />
                  </div>

                  {/* Search Input */}
                  <div className="flex-1 flex items-center px-4 relative h-full">
                    <MapPin className="text-[#999999] mr-3 shrink-0" size={20} />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search by locality, landmark or project..."
                      className="w-full h-full bg-transparent text-[16px] focus:outline-none text-[#1D293D] dark:text-[#F5F7F6] placeholder-[#999999]"
                    />
                    {search && (
                      <button type="button" onClick={() => setSearch('')} className="absolute right-4 text-slate-400 hover:text-slate-600 focus:outline-none">
                        <X size={20} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Search Button */}
                <button type="submit" className="px-8 h-[54px] bg-[#0E9B00] text-white text-[16px] font-bold rounded-[8px] hover:bg-[#0F7715] transition-colors flex items-center justify-center gap-2 shrink-0 w-full md:w-auto">
                  <Search size={20} strokeWidth={2.5} /> Search
                </button>

              </form>
              </FloatingSearchBar>
            </div>
          </div>
        </div>

        {/* Top Builders Grid */}
        <div className="w-full pl-4 md:pl-6 pr-4 md:pr-24 lg:pr-28 mt-10">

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

          <h2 className="text-[22px] font-bold text-[#091638] dark:text-[#F5F7F6] mb-6">Top Builders</h2>

          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => <div key={i} className="h-[400px] bg-slate-200 dark:bg-slate-700 rounded-2xl animate-pulse"></div>)}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <AdvertisementBlock 
                placement="sponsored_feed" 
                sponsoredType="builder" 
                className="h-[400px]" 
                interval={4}
                page={page || 1}
                items={displayBuilders}
                renderItem={(builder) => (
                  <Link key={builder._id} href={`/builders/${builder._id}`} className="bg-white dark:bg-[#14223A] rounded-[24px] border border-slate-200 dark:border-white/5 shadow-sm hover:shadow-xl transition-shadow flex flex-col group overflow-hidden">

                    {/* Top Half: Project Image & Logo */}
                    <div className="h-[220px] relative shrink-0 w-full rounded-b-[24px] overflow-hidden z-20">
                      {builder.isSponsored && (
                        <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 text-[10px] uppercase font-bold px-2 py-1 rounded-md flex items-center gap-1 z-20 shadow-sm">
                          <Info size={12} /> Ad: Builder
                        </div>
                      )}
                      <img
                        src={builder.coverImage || builder.projectImage || builder.images?.[0]?.url || `https://placehold.co/600x400/e2e8f0/64748b?text=${encodeURIComponent(builder.name || 'Builder')}`}
                        alt={builder.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = `https://placehold.co/600x400/e2e8f0/64748b?text=${encodeURIComponent(builder.name || 'Builder')}`;
                        }}
                      />

                      {/* Builder Logo (Inside the image) */}
                      <div className="absolute bottom-4 left-4 w-[76px] h-[76px] bg-white dark:bg-[#14223A] rounded-[16px] shadow-sm flex items-center justify-center overflow-hidden z-30">
                        <img src={builder.logo} alt={builder.name} className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }} />
                        <span className="hidden w-full h-full items-center justify-center bg-[#F4F6F9] text-[#1D293D] font-bold text-2xl dark:bg-[var(--rt-bg-page)]">
                          {builder.name?.[0]?.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Bottom Half: Builder Info */}
                    <div className="px-5 pt-6 pb-5 flex-1 flex flex-col justify-between bg-white dark:bg-[#14223A] relative z-10">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-[20px] font-bold text-[#091638] dark:text-[#F5F7F6] mb-2 truncate">{builder.name}</h3>

                        <div className="flex items-center gap-2 text-[14px] text-[#091638] dark:text-[#B4BFBA] mb-4">
                          <Star className="text-[#FFB800] fill-[#FFB800]" size={18} />
                          <span className="font-bold">{builder.rating?.toFixed(1) || '0.0'}</span>
                          <span className="text-[#626A78]">({builder.reviewCount || 0} Reviews)</span>
                        </div>

                        <div className="flex items-center gap-2 text-[15px] text-[#091638] dark:text-[#F5F7F6] font-semibold mb-5 truncate">
                          <MapPin className="text-[#0E9B00] shrink-0" size={20} />
                          {builder.city || 'Location not specified'}
                        </div>

                        <div className="flex gap-2 text-[14px] text-[#091638] font-medium">
                          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F2FCEE] rounded-full">
                            <CheckCircle className="fill-[#1D293D] text-white" size={18} />
                            Projects: {builder.completedProjects || 0}
                          </div>
                          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F2FCEE] rounded-full">
                            <CheckCircle className="fill-[#1D293D] text-white" size={18} />
                            Ongoing: {builder.ongoingProjects || 0}
                          </div>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center h-[32px]">
                        {builder.isVerified && (
                          <div className="px-4 py-1.5 bg-[#F2FCEE] text-[#0E9B00] rounded-full text-[13px] font-bold flex items-center">
                            RERA Registered
                          </div>
                        )}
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
