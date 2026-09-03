import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI } from '@/services/api';
import { formatPrice, formatArea, timeAgo } from '@/utils/cn';
import toast from 'react-hot-toast';
import { FiMapPin, FiHeart, FiCheck, FiHome, FiGitMerge, FiChevronDown } from 'react-icons/fi';
import { FaBed, FaBath, FaHome } from 'react-icons/fa';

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
    <div className="bg-white dark:bg-slate-900 min-h-screen pb-12">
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
                className={`px-6 py-2.5 rounded-full text-base font-semibold transition-colors ${
                  activeTab === tab.name 
                    ? 'bg-[#0E9B00] text-white shadow-sm' 
                    : 'bg-[#F4F6F9] dark:bg-slate-800 text-[#4B566B] hover:bg-slate-200 dark:hover:bg-slate-700'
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
               className="flex items-center justify-between gap-2 bg-[#F4F6F9] dark:bg-slate-800 px-4 py-2.5 rounded-xl text-base text-[#626A78] font-semibold min-w-[180px]"
             >
               {sortOption} <FiChevronDown />
             </button>
             
             {isSortOpen && (
               <div className="absolute right-0 top-full mt-2 w-[200px] bg-white dark:bg-slate-900 rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.08)] border border-slate-100 dark:border-slate-800/50 overflow-hidden py-2 z-30">
                 {['Recently Added', 'Oldest Added', 'Alphabetical (A-Z)'].map(option => (
                   <button
                     key={option}
                     onClick={() => { setSortOption(option); setIsSortOpen(false); }}
                     className={`w-full text-left px-5 py-2 text-sm hover:bg-slate-50 dark:bg-slate-800/50 transition-colors ${sortOption === option ? 'font-bold text-[#1D293D]' : 'font-medium text-[#1D293D]'}`}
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
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 dark:border-slate-800 rounded-lg leading-5 bg-white dark:bg-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-500 focus:border-brand-500 sm:text-sm transition-colors"
            />
          </div>
          <button 
            onClick={() => setDebouncedSearch(searchQuery)}
            className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
          >
            Search
          </button>
        </div> */}

         <h2 className="text-xl font-semibold text-[#1D293D] mb-4">{stats.total || properties.length} Saved Properties</h2>

        {loading && properties.length === 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 rounded-xl overflow-hidden animate-pulse border border-[#E6E9ED]">
                <div className="h-56 bg-slate-200 dark:bg-slate-700"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                  <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-[#E6E9ED]">
            <div className="w-16 h-16 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center mx-auto mb-4">
              <FiHeart size={28} />
            </div>
            <h3 className="text-lg font-medium text-[#1D293D]">No saved properties yet</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-1 mb-6">Tap the heart on any listing to save it here for later.</p>
            <Link href="/properties?listingType=sale" className="inline-block px-6 py-3 bg-[#0E9B00] text-white rounded-lg font-medium hover:bg-[#0F7715] transition">Browse Properties</Link>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {properties.map((property) => (
                <Link href={`/properties/${property._id}`} key={property._id} className="block bg-white dark:bg-slate-900 rounded-xl overflow-hidden border border-[#E6E9ED] hover:shadow-lg transition-all duration-300">
                  <div className="relative h-56">
                    {property.media?.[0] ? (
                      <img src={property.media[0].url} alt={property.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex items-center justify-center h-full bg-slate-100 dark:bg-slate-800 text-slate-400"><FiHome size={32} /></div>
                    )}
                    <div className="absolute top-3 left-3">
                      <span className="px-3 py-1 bg-white dark:bg-slate-900/90 text-[#1D293D] text-xs font-semibold rounded-full shadow-sm">RERA</span>
                    </div>
                    <button
                      onClick={(e) => handleUnsave(e, property._id)}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white dark:bg-slate-900/90 flex items-center justify-center text-[#FF1F2A] hover:bg-white dark:bg-slate-900 shadow-sm"
                    >
                      <FiHeart size={18} className="fill-[#FF1F2A]" />
                    </button>
                  </div>
                  
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-[#1D293D] truncate">{property.title}</h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-2 mb-4">
                      <FiMapPin size={12} className="text-[#0E9B00]" />
                      <span className="truncate">{property.address?.locality}, {property.address?.city}</span>
                    </div>
                    
                    <div className="flex gap-2 mb-4">
                      {typeof property.bedrooms === 'number' ? (
                        <span className="flex items-center gap-1 px-3 py-1 bg-[#ECFCE6] dark:bg-slate-800 text-[#1D293D] dark:text-slate-200 rounded-full text-xs font-medium">
                          <FaBed size={12} className="text-[#4B566B] dark:text-slate-400" /> {property.bedrooms}
                        </span>
                      ) : null}
                      {typeof property.bathrooms === 'number' ? (
                        <span className="flex items-center gap-1 px-3 py-1 bg-[#ECFCE6] dark:bg-slate-800 text-[#1D293D] dark:text-slate-200 rounded-full text-xs font-medium">
                          <FaBath size={12} className="text-[#4B566B] dark:text-slate-400" /> {property.bathrooms}
                        </span>
                      ) : null}
                      <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-[#ECFCE6] dark:bg-slate-800 ${property.bedrooms ? 'text-[#1D293D] dark:text-slate-200' : 'text-[#0E9B00]'}`}>
                        <FaHome size={12} className={property.bedrooms ? 'text-[#4B566B] dark:text-slate-400' : ''} /> {property.propertyType || 'Property'}
                      </span>
                    </div>
                    
                    <div className="flex items-end justify-between mt-2 pt-2">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mb-0.5">Price</p>
                        <p className="text-lg font-bold text-[#1D293D]">{formatPrice(property.price)}</p>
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
                  className="px-8 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[#1D293D] rounded-full font-medium hover:bg-slate-50 dark:bg-slate-800/50 transition-colors shadow-sm disabled:opacity-50"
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
