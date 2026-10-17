import { MapPin, Heart, Home, ChevronDown, Bed, Bath } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI } from '@/services/api';
import { formatPrice, timeAgo } from '@/utils/cn';
import { getImageUrl } from '@/utils/media';
import toast from 'react-hot-toast';

export default function SavedPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, buy: 0, rent: 0, newProjects: 0, commercial: 0 });
  const [meta, setMeta] = useState({ page: 1, limit: 12, total: 0, totalPages: 0 });

  const [activeTab, setActiveTab] = useState('All');
  const [sortOption, setSortOption] = useState('Recently Added');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    // Only fetch saved properties on filter changes, search is handled by button click
  }, [searchQuery]);

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth/login');
    if (user) fetchSaved(1); // Reset to page 1 on filter changes
  }, [user, authLoading, activeTab, sortOption, debouncedSearch]);

  const mapCategory = (tab) => {
    if (tab === 'Buy') return 'buy';
    if (tab === 'Rent') return 'rent';
    if (tab === 'New Projects') return 'new_projects';
    if (tab === 'Commercial') return 'commercial';
    return 'all';
  };

  const mapSortBy = (sort) => {
    if (sort === 'Price (Low to High)') return 'price_asc';
    if (sort === 'Price (High to Low)') return 'price_desc';
    if (sort === 'Most Viewed') return 'views';
    return 'newest';
  };

  const fetchSaved = async (pageToFetch = meta.page) => {
    setLoading(true);
    try {
      const params = {
        page: pageToFetch,
        limit: 12,
        category: mapCategory(activeTab),
        sortBy: mapSortBy(sortOption),
      };
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();

      const { data } = await propertyAPI.getSaved(params);

      // If loading page 1, replace. If loading more, append.
      if (pageToFetch === 1) {
        setProperties(data.data || []);
      } else {
        setProperties(prev => [...prev, ...(data.data || [])]);
      }

      if (data.stats) setStats(data.stats);
      if (data.meta) setMeta(data.meta);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadMore = () => {
    if (meta.page < meta.totalPages) {
      fetchSaved(meta.page + 1);
    }
  };

  const handleUnsave = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await propertyAPI.save(id);
      setProperties((prev) => prev.filter((p) => p._id !== id));
      toast.success('Removed from saved');
      // Ideally, we'd refetch stats, but for immediate UI response, it's fine.
    } catch (err) { toast.error('Failed to remove'); }
  };

  if (authLoading || !user) return null;

  const tabs = [
    { name: 'All', count: stats.total || 0 },
    { name: 'Buy', count: stats.buy || 0 },
    { name: 'Rent', count: stats.rent || 0 },
    { name: 'New Projects', count: stats.newProjects || 0 },
    { name: 'Commercial', count: stats.commercial || 0 },
  ];

  const sortOptionsList = ['Recently Added', 'Price (Low to High)', 'Price (High to Low)', 'Most Viewed'];

  return (
    <div className="bg-white dark:bg-[#14223A] min-h-screen pb-12">
      {/* Hero Section */}
      <div className="w-full overflow-hidden">
        <img
          src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/hero-banner.png"
          alt="Skyline Residences - Live Elevated. Life Redefined."
          className="w-full h-[700px] object-cover"
        />
      </div>

      {/* Filter Tabs and Main Content */}
      <div className="w-full px-4 lg:pl-0 lg:pr-[80px] mt-10">
        <div className="flex flex-wrap items-center justify-between mb-6 gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {tabs.map(tab => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={`px-6 py-2.5 rounded-full text-base font-semibold transition-colors ${activeTab === tab.name
                    ? 'bg-[#0E9B00] text-white shadow-sm'
                    : 'bg-[#F4F6F9] dark:bg-[#14223A] text-[#4B566B] hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
              >
                {tab.name} {tab.count !== undefined ? `(${tab.count})` : ''}
              </button>
            ))}
          </div>

          <div className="relative flex items-center gap-3 z-20">
            <span className="text-base font-medium text-[#4B566B]">Sort by:</span>
            <button
              onClick={() => setIsSortOpen(!isSortOpen)}
              className="flex items-center justify-between gap-2 bg-[#F4F6F9] dark:bg-[#14223A] px-4 py-2.5 rounded-xl text-base text-[#626A78] font-semibold min-w-[180px]"
            >
              {sortOption} <ChevronDown />
            </button>

            {isSortOpen && (
              <div className="absolute right-0 top-full mt-2 w-[200px] bg-white dark:bg-[#14223A] rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] border border-slate-100 dark:border-white/5 overflow-hidden py-2 z-30">
                {['Recently Added', 'Oldest Added', 'Alphabetical (A-Z)'].map(option => (
                  <button
                    key={option}
                    onClick={() => { setSortOption(option); setIsSortOpen(false); }}
                    className={`w-full text-left px-5 py-2 text-sm hover:bg-slate-50 dark:bg-[#14223A]/50 transition-colors ${sortOption === option ? 'font-bold text-[#1D293D]' : 'font-medium text-[#1D293D]'}`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Search Bar Row - Commented out as requested */}
        {/* <div className="mb-8 flex gap-2 max-w-md">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-slate-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search saved properties by name or locality..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && setDebouncedSearch(searchQuery)}
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 dark:border-white/5 rounded-lg leading-5 bg-white dark:bg-[#14223A] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 sm:text-sm transition-colors"
            />
          </div>
          <button 
            onClick={() => setDebouncedSearch(searchQuery)}
            className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
          >
            Search
          </button>
        </div> */}

        <h2 className="text-[18px] font-semibold text-[#4B566B] dark:text-[#B4BFBA] tracking-[-0.72px] mb-4">{stats.total || properties.length} Saved Properties</h2>

        {loading && properties.length === 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-[#14223A] rounded-xl overflow-hidden animate-pulse border border-[#E6E9ED]">
                <div className="h-56 bg-slate-200 dark:bg-slate-700"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                  <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-[#14223A] rounded-xl shadow-sm border border-[#E6E9ED] dark:border-white/5">
            <div className="w-16 h-16 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-4">
              <Heart size={28} />
            </div>
            <h3 className="text-lg font-medium text-[#1D293D] dark:text-[#F5F7F6]">No saved properties yet</h3>
            <p className="text-slate-500 dark:text-[#B4BFBA] mt-1 mb-6">Tap the heart on any listing to save it here for later.</p>
            <Link href="/properties?listingType=sale" className="inline-block px-6 py-3 bg-[#0E9B00] text-white rounded-lg font-medium hover:bg-[#0F7715] transition">Browse Properties</Link>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
                <Link href={`/properties/${property._id}`} key={property._id} className="block bg-white dark:bg-[#14223A] rounded-[20px] overflow-hidden border border-[#E6E9ED] dark:border-white/5 hover:shadow-lg transition-all duration-300">
                  <div className="relative h-56">
                    {(() => {
                      const first = property.media?.[0] || property.images?.[0];
                      const rawUrl = typeof first === 'string' ? first : first?.url;
                      const coverUrl = getImageUrl(rawUrl);
                      return coverUrl ? (
                        <img
                          src={coverUrl}
                          alt={property.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&q=80';
                          }}
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full bg-slate-100 dark:bg-[#14223A] text-slate-400"><Home size={32} /></div>
                      );
                    })()}
                    <div className="absolute top-[16px] left-[16px]">
                      <span className="w-[60px] h-[33px] px-[14px] py-[6px] bg-[#ECFCE6] dark:bg-[#0A2A07] text-[#1D293D] dark:text-[#F5F7F6] text-[12px] font-bold rounded-[28px] shadow-sm flex items-center justify-center">RERA</span>
                    </div>
                    <button
                      onClick={(e) => handleUnsave(e, property._id)}
                      className="absolute top-[16px] right-[16px] drop-shadow-md hover:scale-110 transition-transform"
                    >
                      <svg width="37" height="33" viewBox="0 0 24 24" fill="#FF1F2A" stroke="white" strokeWidth="2" strokeLinejoin="round">
                        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                      </svg>
                    </button>
                  </div>

                  <div className="p-[20px] flex flex-col gap-[12px]">
                    <h3 className="text-[20px] font-semibold text-[#000000] dark:text-[#F5F7F6] leading-[1.5] truncate">{property.title}</h3>
                    <div className="flex items-center gap-1.5 text-[16px] font-semibold text-[#222222] dark:text-[#B4BFBA] leading-[1.5]">
                      <svg width="16" height="20" viewBox="0 0 16 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[14px] h-auto shrink-0">
                        <path d="M16 8C16 12.418 8 20 8 20C8 20 0 12.418 0 8C0 5.87827 0.842855 3.84344 2.34315 2.34315C3.84344 0.842855 5.87827 0 8 0C10.1217 0 12.1566 0.842855 13.6569 2.34315C15.1571 3.84344 16 5.87827 16 8Z" fill="#0E9B00"/>
                        <path d="M8.00078 8.80039C8.31904 8.80039 8.62426 8.67396 8.84931 8.44892C9.07435 8.22388 9.20078 7.91865 9.20078 7.60039C9.20078 7.28213 9.07435 6.97691 8.84931 6.75186C8.62426 6.52682 8.31904 6.40039 8.00078 6.40039C7.68252 6.40039 7.3773 6.52682 7.15225 6.75186C6.92721 6.97691 6.80078 7.28213 6.80078 7.60039C6.80078 7.91865 6.92721 8.22388 7.15225 8.44892C7.3773 8.67396 7.68252 8.80039 8.00078 8.80039Z" fill="white" stroke="white" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span className="truncate">{property.address?.locality}, {property.address?.city}</span>
                    </div>

                    <div className="flex gap-2">
                      {typeof property.bedrooms === 'number' ? (
                        <span className="flex items-center gap-[5px] px-[14px] py-[6px] h-[33px] bg-[#ECFCE6] dark:bg-[#14223A] text-[#222222] dark:text-[#F5F7F6] rounded-full text-[15px] font-semibold leading-none">
                          <span className="text-black dark:text-[#F5F7F6] flex items-center">
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[12px] h-auto shrink-0">
                              <path d="M5.83398 5.46516V7.24849C6.36668 7.39357 6.91606 7.46837 7.46815 7.47099C8.042 7.47415 8.61362 7.3993 9.16732 7.24849V5.46516C8.07129 5.20627 6.93001 5.20627 5.83398 5.46516ZM10.834 7.24849V5.46516C11.9299 5.20562 13.0714 5.20562 14.1673 5.46516V7.24849C13.6136 7.3993 13.042 7.47415 12.4682 7.47099C11.9161 7.46837 11.3667 7.39357 10.834 7.24849Z" fill="currentColor"/>
                              <path fillRule="evenodd" clipRule="evenodd" d="M17.5007 8.4865V1.6665H2.50065V8.4865C2.01456 8.65772 1.59338 8.97521 1.29497 9.39538C0.996546 9.81556 0.835515 10.3178 0.833984 10.8332V15.8332H2.93648L1.93648 18.3332H3.73148L4.73148 15.8332H15.2698L16.2698 18.3332H18.0648L17.0648 15.8332H19.1673V10.8332C19.1658 10.3178 19.0048 9.81556 18.7063 9.39538C18.4079 8.97521 17.9867 8.65772 17.5007 8.4865ZM4.16732 3.33317H15.834V8.33317H4.16732V3.33317ZM17.5007 14.1665H2.50065V10.8332C2.50065 10.374 2.87482 9.99984 3.33398 9.99984H16.6673C17.1265 9.99984 17.5007 10.374 17.5007 10.8332V14.1665Z" fill="currentColor"/>
                            </svg>
                          </span>
                          <span className="ml-1">{property.bedrooms}</span>
                        </span>
                      ) : null}
                      {typeof property.bathrooms === 'number' ? (
                        <span className="flex items-center gap-[5px] px-[14px] py-[6px] h-[33px] bg-[#ECFCE6] dark:bg-[#14223A] text-[#222222] dark:text-[#F5F7F6] rounded-full text-[15px] font-semibold leading-none">
                          <span className="text-black dark:text-[#F5F7F6] flex items-center">
                            <svg width="20" height="19" viewBox="0 0 20 19" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[12px] h-auto shrink-0">
                              <path d="M14.04 6.66667C14.3758 7.13917 14.5783 7.71167 14.5817 8.33333H17.1208C17.0753 8.45369 17.039 8.5774 17.0125 8.70333L16.0067 14.3117C15.9233 14.71 15.515 15 15.0367 15H4.96333C4.485 15 4.0775 14.71 3.99833 14.335L2.9825 8.67917C2.95725 8.56161 2.92355 8.44604 2.88167 8.33333H9.22417C9.655 8.36417 10 8.7125 10 9.15333V10.8333H13.3333V8.33333C13.3333 7.89131 13.1577 7.46738 12.8452 7.15482C12.5326 6.84226 12.1087 6.66667 11.6667 6.66667H7.5V2.7375C7.5 2.07667 7.98083 1.66667 8.75417 1.66667C9.5225 1.66667 10 2.07667 10 2.7375V3.3275H11.6667V2.7375C11.6667 1.15 10.4417 0 8.75417 0C7.0625 0 5.83333 1.15083 5.83333 2.7375V6.66667H0V8.33333H0.381667C0.86 8.33333 1.2675 8.62333 1.34667 8.99833L2.3625 14.6533C2.50917 15.3533 2.965 15.9333 3.57583 16.2892L2.76083 18.3333H4.555L5.22 16.6667H14.7808L15.445 18.3333H17.2392L16.4233 16.2883C17.035 15.93 17.4925 15.3442 17.6425 14.63L18.6483 9.0225C18.7325 8.6225 19.14 8.33333 19.6183 8.33333H20V6.66667H14.04Z" fill="currentColor"/>
                            </svg>
                          </span>
                          <span className="ml-1">{property.bathrooms}</span>
                        </span>
                      ) : null}
                      <span className={`flex items-center gap-[5px] px-[14px] py-[6px] h-[33px] rounded-full text-[15px] font-semibold leading-none bg-[#ECFCE6] dark:bg-[#14223A] text-[#222222] dark:text-[#F5F7F6]`}>
                        <span className="flex items-center text-black dark:text-[#F5F7F6]">
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-[12px] h-auto shrink-0">
                            <path d="M1.66666 18.3335H18.3333" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                            <path d="M2.45834 18.3334L2.50001 8.30836C2.50001 7.80003 2.74168 7.31674 3.14168 7.00008L8.97501 2.4584C9.57501 1.99173 10.4167 1.99173 11.025 2.4584L16.8583 6.99173C17.2667 7.3084 17.5 7.7917 17.5 8.30836V18.3334" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10" strokeLinejoin="round"/>
                            <path d="M10.8333 14.1665H9.16666C8.47499 14.1665 7.91666 14.7248 7.91666 15.4165V18.3332H12.0833V15.4165C12.0833 14.7248 11.525 14.1665 10.8333 14.1665Z" stroke="currentColor" strokeWidth="1.5" strokeMiterlimit="10" strokeLinejoin="round"/>
                            <path d="M7.91666 11.4582H6.24999C5.79166 11.4582 5.41666 11.0832 5.41666 10.6248V9.37484C5.41666 8.9165 5.79166 8.5415 6.24999 8.5415H7.91666C8.37499 8.5415 8.74999 8.9165 8.74999 9.37484V10.6248C8.74999 11.0832 8.37499 11.4582 7.91666 11.4582Z" stroke="currentColor" strokeWidth="1.3" strokeMiterlimit="10" strokeLinejoin="round"/>
                            <path d="M13.75 11.4582H12.0833C11.625 11.4582 11.25 11.0832 11.25 10.6248V9.37484C11.25 8.9165 11.625 8.5415 12.0833 8.5415H13.75C14.2083 8.5415 14.5833 8.9165 14.5833 9.37484V10.6248C14.5833 11.0832 14.2083 11.4582 13.75 11.4582Z" stroke="currentColor" strokeWidth="1.3" strokeMiterlimit="10" strokeLinejoin="round"/>
                            <path d="M15.8333 5.8335L15.8083 3.3335H12.1417" stroke="currentColor" strokeWidth="1.2" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </span>
                        <span className="ml-1">{property.propertyType || 'Property'}</span>
                      </span>
                    </div>

                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mb-0.5">Price</p>
                        <p className="text-lg font-bold text-[#1D293D] dark:text-[#F5F7F6]">{formatPrice(property.price)}</p>
                      </div>
                      <span className="text-xs text-slate-400 font-medium">{timeAgo(property.createdAt)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {meta.page < meta.totalPages && (
              <div className="mt-10 text-center">
                <button
                  onClick={loadMore}
                  disabled={loading}
                  className="px-8 py-3 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 text-[#1D293D] dark:text-[#F5F7F6] rounded-full font-medium hover:bg-slate-50 dark:hover:bg-[#112240]/50 transition-colors shadow-sm disabled:opacity-50"
                >
                  {loading ? 'Loading...' : 'Load More Saved Properties'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
