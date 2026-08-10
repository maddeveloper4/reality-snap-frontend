import { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { propertyAPI } from '@/services/api';
import { formatPrice, formatArea, timeAgo } from '@/utils/cn';
import { HYDERABAD_LOCALITIES, CITY } from '@/utils/locations';
import PropertyCard from '@/components/property/PropertyCard';
import { FiFilter, FiGrid, FiMap, FiMapPin, FiHeart, FiChevronDown, FiX, FiCheck, FiHome, FiLock, FiList, FiSearch } from 'react-icons/fi';

// Google Maps needs `window`, so it can only load client-side.
const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center bg-ink-50 dark:bg-ink-900 animate-pulse">
      <span className="text-sm text-ink-400">Loading map…</span>
    </div>
  ),
});

const filterOptions = {
  propertyType: [{ value: 'residential', label: 'Residential' }, { value: 'commercial', label: 'Commercial' }, { value: 'land', label: 'Land' }],
  bedrooms: [{ value: '1', label: '1 BHK' }, { value: '2', label: '2 BHK' }, { value: '3', label: '3 BHK' }, { value: '4', label: '4 BHK' }, { value: '5', label: '5+ BHK' }],
  furnishing: [{ value: 'furnished', label: 'Furnished' }, { value: 'semi_furnished', label: 'Semi Furnished' }, { value: 'unfurnished', label: 'Unfurnished' }],
  possessionStatus: [{ value: 'ready_to_move', label: 'Ready to Move' }, { value: 'under_construction', label: 'Under Construction' }],
  sort: [{ value: '-createdAt', label: 'Newest First' }, { value: 'price', label: 'Price: Low to High' }, { value: '-price', label: 'Price: High to Low' }, { value: '-views', label: 'Most Popular' }],
};

export default function PropertiesPage() {
  const router = useRouter();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState('grid');       // 'grid' | 'map'
  const [mobileMap, setMobileMap] = useState(false); // map view: which pane shows below lg
  const [filters, setFilters] = useState({
    listingType: 'buy', // Default to buy
    propertyType: '',
    locality: '',
    minPrice: '', maxPrice: '', bedrooms: '', furnishing: '',
    possessionStatus: '', isVerified: '', sort: '-createdAt', page: 1,
  });

  // Hydrate filters from the URL once the router is ready
  useEffect(() => {
    if (!router.isReady) return;
    const hasLocality = !!(router.query.locality || router.query.city);
    if (router.query.view === 'map') setView('map');
    
    setFilters((f) => ({
      ...f,
      listingType: router.query.listingType || (hasLocality ? '' : f.listingType),
      propertyType: router.query.propertyType || f.propertyType,
      locality: router.query.locality || router.query.city || f.locality,
    }));
    setReady(true);
  }, [router.isReady, router.query]);

  useEffect(() => {
    if (!ready) return;
    fetchProperties();
  }, [ready, filters.page, filters.sort, filters.listingType]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const { sort, page, ...rest } = filters;
      const params = Object.fromEntries(Object.entries({ ...rest, city: CITY, sort, page }).filter(([_, v]) => v));
      const { data } = await propertyAPI.getAll(params);
      setProperties(data.data);
      setPagination(data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (e) => {
    if(e) e.preventDefault();
    setFilters({ ...filters, page: 1 });
    fetchProperties();
    setShowFilters(false);
  };

  // Switch view and keep the URL shareable/back-navigable.
  const changeView = (next) => {
    setView(next);
    const query = { ...router.query };
    if (next === 'map') query.view = 'map';
    else delete query.view;
    router.replace({ pathname: router.pathname, query }, undefined, { shallow: true });
  };

  const mapPoints = useMemo(
    () =>
      properties
        .map((p) => {
          const c = p.location?.coordinates;
          if (!Array.isArray(c) || c.length < 2) return null;
          const [lng, lat] = c;
          if (typeof lat !== 'number' || typeof lng !== 'number') return null;
          if (lat === 0 && lng === 0) return null;
          return { ...p, coords: { lat, lng } };
        })
        .filter(Boolean),
    [properties]
  );

  const isRent = filters.listingType === 'rent';
  
  const heading = `Propert${pagination.total === 1 ? 'y' : 'ies'} ${
    isRent ? 'for Rent' : 'for Sale'
  }${filters.locality ? ` in ${filters.locality}` : ' in Hyderabad'}`;

  return (
    <>
      <Head>
        <title>{isRent ? 'Properties for Rent' : 'Properties for Sale'} · Reality Snap</title>
      </Head>

      {/* Dynamic Hero Section */}
      <div className="relative w-full h-[400px] bg-[#183129] flex flex-col items-center justify-center mb-16">
        <div className="absolute inset-0 opacity-60 mix-blend-overlay">
          <img 
            src={isRent ? "/images/rent-hero.png" : "/images/buy-hero.png"} 
            alt="Hero" 
            className="w-full h-full object-cover" 
            onError={(e) => e.target.src='https://via.placeholder.com/1440x500'} 
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#183129]/90 via-[#183129]/40 to-transparent"></div>
        
        <div className="relative z-10 text-center px-4 w-full flex flex-col items-center pt-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-md">
            {isRent ? 'Properties for Rent' : 'Properties for Sale'}
          </h1>
          <p className="text-sm md:text-base text-white/90 drop-shadow mb-12 max-w-2xl leading-relaxed">
            {isRent 
              ? 'Find rental housing that suits you.' 
              : 'Fulfill your dream home, step in the achievement of the city center and luxury housing to the fullest.'}
          </p>
          
          {/* Integrated Search Widget */}
          <div className="w-[95%] max-w-[1000px] absolute -bottom-10 left-1/2 -translate-x-1/2">
            
            {/* Tabs */}
            <div className="flex px-4 md:px-6">
               <button 
                onClick={() => setFilters({...filters, listingType: 'buy'})}
                className={`px-6 py-2.5 font-bold rounded-t-xl transition-colors ${!isRent ? 'bg-[#0E9B00] text-white' : 'bg-white/90 hover:bg-white text-[#1D293D]'}`}>
                 Buy
               </button>
               <button 
                onClick={() => setFilters({...filters, listingType: 'rent'})}
                className={`px-6 py-2.5 font-bold rounded-t-xl transition-colors ${isRent ? 'bg-[#0E9B00] text-white' : 'bg-white/90 hover:bg-white text-[#1D293D]'}`}>
                 Rent
               </button>
               <button className="hidden sm:block px-6 py-2.5 bg-white/90 hover:bg-white text-[#1D293D] font-bold rounded-t-xl transition-colors">Commercial</button>
               <button className="hidden sm:block px-6 py-2.5 bg-white/90 hover:bg-white text-[#1D293D] font-bold rounded-t-xl transition-colors">New Homes</button>
               {!isRent && <button className="hidden md:block px-6 py-2.5 bg-white/90 hover:bg-white text-[#1D293D] font-bold rounded-t-xl transition-colors">Plot/Land</button>}
            </div>
            
            {/* Search Bar */}
            <form onSubmit={handleFilter} className="bg-white rounded-2xl shadow-xl p-2.5 flex flex-col md:flex-row gap-2 relative z-20">
              <div className="w-full md:w-[220px] relative border border-slate-200 rounded-xl bg-slate-50 shrink-0">
                <select 
                  value={filters.propertyType}
                  onChange={(e) => setFilters({...filters, propertyType: e.target.value})}
                  className="w-full appearance-none pl-5 pr-10 py-3.5 bg-transparent text-sm text-[#1D293D] font-bold focus:outline-none cursor-pointer"
                >
                  <option value="">Property Types</option>
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                  <option value="land">Land</option>
                </select>
                <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
              
              <div className="flex-1 flex items-center px-4 border border-slate-200 rounded-xl bg-slate-50 relative">
                <FiMapPin className="text-[#0E9B00] absolute left-4" />
                <input 
                  type="text" 
                  value={filters.locality} 
                  onChange={(e) => setFilters({...filters, locality: e.target.value})}
                  placeholder="Search by location, landmark or project..." 
                  className="w-full pl-8 py-3.5 bg-transparent text-sm focus:outline-none text-[#1D293D]" 
                />
              </div>
              
              <button type="submit" className="w-full md:w-[140px] py-3.5 bg-[#0E9B00] text-white font-bold rounded-xl hover:bg-[#0F7715] transition-colors flex items-center justify-center gap-2 shrink-0">
                <FiSearch /> Search
              </button>
            </form>
          </div>
        </div>
      </div>


      {/* Page Content */}
      <div className={view === 'map' ? 'max-w-[1440px] mx-auto px-4 py-6 mt-8' : 'max-w-[1200px] mx-auto px-4 pt-12 pb-20'}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <p className="text-sm font-bold text-[#1D293D]">
              {(pagination.total || 0).toLocaleString('en-IN')} results <span className="text-slate-300 mx-1">|</span> <span className="font-medium text-[#626A78]">{heading}</span>
            </p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5" role="group">
              <button
                onClick={() => changeView('grid')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition ${view === 'grid' ? 'bg-[#0E9B00] text-white shadow-sm' : 'text-[#626A78] hover:bg-slate-50'}`}
              >
                <FiGrid size={15} /> Grid
              </button>
              <button
                onClick={() => changeView('map')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition ${view === 'map' ? 'bg-[#0E9B00] text-white shadow-sm' : 'text-[#626A78] hover:bg-slate-50'}`}
              >
                <FiMap size={15} /> Map
              </button>
            </div>
            
            <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-2 px-4 py-1.5 border rounded-lg text-sm font-bold transition-colors ${showFilters ? 'bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00]' : 'border-slate-200 bg-white text-[#4B566B] hover:bg-slate-50'}`}>
              <FiFilter size={16} /> Filters
            </button>
            
            <div className="relative border border-slate-200 rounded-lg bg-white">
              <select value={filters.sort} onChange={(e) => { setFilters({ ...filters, sort: e.target.value }); fetchProperties(); }} className="appearance-none pl-4 pr-9 py-1.5 bg-transparent text-sm font-bold text-[#4B566B] focus:outline-none cursor-pointer">
                {filterOptions.sort.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
              <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8 animate-slide-up">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              <div>
                <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Property Type</label>
                <select value={filters.propertyType} onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#0E9B00]">
                  <option value="">All Types</option>
                  {filterOptions.propertyType.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Locality</label>
                <select value={filters.locality} onChange={(e) => setFilters({ ...filters, locality: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#0E9B00]">
                  <option value="">All Localities</option>
                  {HYDERABAD_LOCALITIES.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Min Price</label>
                <input type="number" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} placeholder="Min" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#0E9B00]" />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Max Price</label>
                <input type="number" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} placeholder="Max" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#0E9B00]" />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Bedrooms</label>
                <select value={filters.bedrooms} onChange={(e) => setFilters({ ...filters, bedrooms: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#0E9B00]">
                  <option value="">Any</option>
                  {filterOptions.bedrooms.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Furnishing</label>
                <select value={filters.furnishing} onChange={(e) => setFilters({ ...filters, furnishing: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#0E9B00]">
                  <option value="">Any</option>
                  {filterOptions.furnishing.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Possession</label>
                <select value={filters.possessionStatus} onChange={(e) => setFilters({ ...filters, possessionStatus: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-[#0E9B00]">
                  <option value="">Any</option>
                  {filterOptions.possessionStatus.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-sm font-bold text-[#1D293D] cursor-pointer">
                  <div className={`w-4 h-4 rounded border flex items-center justify-center ${filters.isVerified === 'true' ? 'bg-[#0E9B00] border-[#0E9B00]' : 'border-slate-300'}`}>
                    {filters.isVerified === 'true' && <FiCheck className="text-white size-3" />}
                  </div>
                  <input type="checkbox" checked={filters.isVerified === 'true'} onChange={(e) => setFilters({ ...filters, isVerified: e.target.checked ? 'true' : '' })} className="hidden" />
                  Verified Only
                </label>
              </div>
            </div>
            
            <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-slate-100">
              <button onClick={() => { setFilters({ ...filters, propertyType: '', locality: '', minPrice: '', maxPrice: '', bedrooms: '', furnishing: '', possessionStatus: '', isVerified: '' }); }} className="px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold text-[#4B566B] hover:bg-slate-50">
                Clear Filters
              </button>
              <button onClick={handleFilter} className="px-6 py-2.5 bg-[#0E9B00] text-white rounded-xl text-sm font-bold hover:bg-[#0F7715]">
                Apply Filters
              </button>
            </div>
          </div>
        )}

        {/* Property Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden animate-pulse border border-slate-200">
                <div className="h-48 bg-slate-200"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                  <div className="h-6 bg-slate-200 rounded w-1/2"></div>
                  <div className="h-4 bg-slate-200 rounded w-full"></div>
                </div>
              </div>
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
            <FiMapPin className="mx-auto text-slate-300 mb-4" size={48} />
            <h3 className="text-lg font-bold text-[#1D293D]">No properties found</h3>
            <p className="text-[#626A78] mt-1 text-sm">Try adjusting your filters or search in a different area</p>
            <button onClick={() => { setFilters({ ...filters, propertyType: '', locality: '', minPrice: '', maxPrice: '', bedrooms: '', furnishing: '', possessionStatus: '', isVerified: '' }); }} className="mt-4 px-6 py-2 border border-[#0E9B00] text-[#0E9B00] rounded-lg text-sm font-bold">
              Clear All Filters
            </button>
          </div>
        ) : view === 'map' ? (
          /* MAP SEARCH */
          <div className="grid lg:grid-cols-[minmax(0,1fr)_1.1fr] gap-5">
            <div
              className={`${mobileMap ? 'hidden' : 'block'} lg:block lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto lg:pr-2 space-y-4`}
            >
              {properties.map((property) => (
                <PropertyCard
                  key={property._id}
                  property={{ ...property, area: property.area ?? property.size, approvalLabel: property.isVerified ? 'RERA' : undefined }}
                  href={`/properties/${property.slug || property._id}`}
                  postedAgo={timeAgo(property.createdAt)}
                />
              ))}
            </div>

            <div className={`${mobileMap ? 'block' : 'hidden'} lg:block`}>
              <div className="relative lg:sticky lg:top-20 h-[65vh] lg:h-[calc(100vh-11rem)] rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
                <PropertyMap properties={mapPoints} />
                {mapPoints.length === 0 && (
                  <div className="absolute inset-x-0 bottom-0 bg-white/95 px-4 py-3 text-center text-sm font-bold text-slate-500">
                    None of these listings have map coordinates yet.
                  </div>
                )}
              </div>
            </div>

            {/* Mobile pane toggle */}
            <button
              onClick={() => setMobileMap((v) => !v)}
              className="lg:hidden fixed bottom-20 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-2 rounded-full bg-[#1D293D] px-5 py-3 text-sm font-bold text-white shadow-lg"
            >
              {mobileMap ? <><FiList size={16} /> Show list</> : <><FiMap size={16} /> Show map</>}
            </button>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {properties.map((property) => (
                <PropertyCard
                  key={property._id}
                  property={{ ...property, area: property.area ?? property.size, approvalLabel: property.isVerified ? 'RERA' : undefined, listingType: filters.listingType }}
                  href={`/properties/${property.slug || property._id}`}
                  postedAgo={timeAgo(property.createdAt)}
                />
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex justify-center gap-2 mt-12">
                {Array.from({ length: Math.min(pagination.pages, 10) }, (_, i) => (
                  <button key={i} onClick={() => { setFilters({ ...filters, page: i + 1 }); fetchProperties(); }} className={`w-10 h-10 rounded-lg text-sm font-bold transition flex items-center justify-center ${filters.page === i + 1 ? 'bg-[#0E9B00] text-white' : 'bg-white border border-slate-200 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00]'}`}>
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
