import { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI, savedSearchAPI, searchAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';
import toast from 'react-hot-toast';
import { HYDERABAD_LOCALITIES, CITY } from '@/utils/locations';
import PropertyCard from '@/components/property/PropertyCard';
import FloatingSearchBar from '@/components/common/FloatingSearchBar';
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
  propertyType: [{ value: 'apartment', label: 'Apartment' }, { value: 'villa', label: 'Villa' }, { value: 'house', label: 'House' }, { value: 'commercial', label: 'Commercial' }, { value: 'land', label: 'Land' }],
  bedrooms: [{ value: '1', label: '1 BHK' }, { value: '2', label: '2 BHK' }, { value: '3', label: '3 BHK' }, { value: '4', label: '4 BHK' }, { value: '5', label: '5+ BHK' }],
  furnishing: [{ value: 'furnished', label: 'Furnished' }, { value: 'fully-furnished', label: 'Fully Furnished' }, { value: 'semi-furnished', label: 'Semi Furnished' }, { value: 'unfurnished', label: 'Unfurnished' }],
  possessionStatus: [{ value: 'ready_to_move', label: 'Ready to Move' }, { value: 'under_construction', label: 'Under Construction' }],
  sort: [{ value: 'newest', label: 'Newest First' }, { value: 'price_asc', label: 'Price: Low to High' }, { value: 'price_desc', label: 'Price: High to Low' }, { value: 'views', label: 'Most Popular' }],
};

export default function PropertiesPage() {
  const router = useRouter();
  const { user, checkAuth } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState('grid');       // 'grid' | 'map'
  const [mobileMap, setMobileMap] = useState(false); // map view: which pane shows below lg
  const [activeMapDropdown, setActiveMapDropdown] = useState(null); // 'beds', 'type', 'more'
  const [filters, setFilters] = useState({
    listingType: 'sale', // Default to sale
    propertyType: '',
    locality: '',
    search: '',
    minPrice: '', maxPrice: '', bedrooms: '', furnishing: '',
    possessionStatus: '', isVerified: '', sort: 'newest', page: 1,
  });
  const [frequentSearches, setFrequentSearches] = useState(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  // Polygon Search State
  const [polygonPoints, setPolygonPoints] = useState([]);
  const [isDrawingMode, setIsDrawingMode] = useState(false);

  // Map & Location State
  const [userLocation, setUserLocation] = useState(null);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [nearbyPlacesLoading, setNearbyPlacesLoading] = useState(false);

  // Compute actual distance and fetch nearby places when userLocation changes
  useEffect(() => {
    if (!userLocation) return;
    const [userLng, userLat] = userLocation;
    
    const deg2rad = (deg) => deg * (Math.PI / 180);
    const getDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371; // km
      const dLat = deg2rad(lat2 - lat1);
      const dLon = deg2rad(lon2 - lon1);
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
                Math.sin(dLon/2) * Math.sin(dLon/2); 
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
      return R * c;
    };

    const fetchPlaces = async () => {
      setNearbyPlacesLoading(true);
      try {
        const res = await searchAPI.getNearbyPlaces({ lat: userLat, lng: userLng, radius: 5000 });
        if (res.data && res.data.data) {
          const placesWithDist = res.data.data.map(p => ({
            ...p,
            actualDist: getDistance(userLat, userLng, p.lat, p.lng)
          })).sort((a, b) => a.actualDist - b.actualDist)
          .map(p => ({
            ...p,
            dist: p.actualDist.toFixed(1) + ' km'
          }));
          setNearbyPlaces(placesWithDist);
        }
      } catch (err) {
        console.error('Failed to fetch nearby places', err);
      } finally {
        setNearbyPlacesLoading(false);
      }
    };

    fetchPlaces();
  }, [userLocation]);

  // Hydrate filters from the URL once the router is ready
  useEffect(() => {
    if (!router.isReady) return;
    const hasLocality = !!(router.query.locality || router.query.city);
    if (router.query.view === 'map') setView('map');

    // Sanitize old query parameters from bookmarks/history
    let qListingType = router.query.listingType;
    if (qListingType === 'buy') qListingType = 'sale';

    let qSort = router.query.sort;
    if (qSort === '-createdAt') qSort = 'newest';
    else if (qSort === 'price') qSort = 'price_asc';
    else if (qSort === '-price') qSort = 'price_desc';
    else if (qSort === '-views') qSort = 'views';

    let qPropertyType = router.query.propertyType;
    if (qPropertyType === 'residential') qPropertyType = ''; // Sanitize old invalid type

    setFilters((f) => ({
      ...f,
      listingType: qListingType || (hasLocality ? '' : f.listingType),
      propertyType: qPropertyType || f.propertyType,
      locality: router.query.locality || router.query.city || f.locality,
      sort: qSort || f.sort,
      search: router.query.search || f.search,
    }));
    setReady(true);
  }, [router.isReady, router.query]);

  useEffect(() => {
    fetchFrequentSearches();
  }, []);

  const fetchFrequentSearches = async () => {
    try {
      const { data } = await searchAPI.getFrequent();
      setFrequentSearches(data.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (!ready) return;
    fetchProperties();
  }, [ready, filters.page, filters.sort, filters.listingType]);

  const fetchProperties = async (currentFilters = filters, currentPolygon = polygonPoints) => {
    setLoading(true);
    try {
      const { sort, page, ...rest } = currentFilters;
      const params = Object.fromEntries(Object.entries({ ...rest, city: CITY, sort, page }).filter(([_, v]) => v));

      let res;
      if (currentPolygon && currentPolygon.length >= 3) {
        // Map Leaflet [lat, lng] to MongoDB [lng, lat]
        const geoJsonPolygon = currentPolygon.map(p => [p[1], p[0]]);
        const first = geoJsonPolygon[0];
        const last = geoJsonPolygon[geoJsonPolygon.length - 1];
        if (first[0] !== last[0] || first[1] !== last[1]) {
          geoJsonPolygon.push(first);
        }
        res = await propertyAPI.searchPolygon({ ...params, polygon: geoJsonPolygon });
      } else {
        res = await propertyAPI.getAll(params);
      }

      setProperties(res.data?.data || []);
      setPagination(res.data?.meta || {});
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSave = async (property) => {
    if (!user) {
      toast.error('Please log in to save properties');
      router.push('/auth/login');
      return;
    }
    try {
      await propertyAPI.save(property._id);
      checkAuth(); // Refresh user state to update saved properties
      toast.success('Saved properties updated');
    } catch (err) {
      toast.error('Failed to save property');
    }
  };

  const handleSaveSearch = async () => {
    if (!user) {
      toast.error('Please log in to save searches');
      router.push('/auth/login');
      return;
    }
    try {
      const searchTitle = filters.locality
        ? `${filters.locality} ${filters.listingType === 'rent' ? 'Rentals' : 'Properties'}`
        : `${filters.listingType === 'rent' ? 'Rentals' : 'Properties'} in ${CITY}`;

      await savedSearchAPI.create({
        title: searchTitle,
        filters: {
          listingType: filters.listingType,
          propertyType: filters.propertyType,
          locality: filters.locality,
          city: CITY,
          priceMin: filters.minPrice,
          priceMax: filters.maxPrice,
          bedrooms: filters.bedrooms,
          furnishing: filters.furnishing,
          possessionStatus: filters.possessionStatus,
          isVerified: filters.isVerified === 'true'
        },
        alertEnabled: true,
        alertFrequency: 'daily'
      });
      toast.success('Search saved successfully');
    } catch (err) {
      toast.error('Failed to save search');
    }
  };

  const handleFilter = (e) => {
    if (e) e.preventDefault();
    const newFilters = { ...filters, page: 1 };
    setFilters(newFilters);
    fetchProperties(newFilters);
    setShowFilters(false);
  };

  const handleTabClick = (updates) => {
    const newFilters = { ...filters, ...updates, page: 1 };
    setFilters(newFilters);
    fetchProperties(newFilters);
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
      (Array.isArray(properties) ? properties : [])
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

  const getHeroText = () => {
    if (filters.propertyType === 'commercial') {
      return {
        title: 'Commercial Properties',
        subtitle: 'Find top commercial spaces, offices, and retail locations for your business.'
      };
    }
    if (filters.propertyType === 'land') {
      return {
        title: 'Plots & Land',
        subtitle: 'Find the perfect plot to build your dream home or for secure investment.'
      };
    }
    if (filters.possessionStatus === 'ready_to_move') {
      return {
        title: 'New Homes',
        subtitle: 'Discover newly built, ready-to-move homes with modern amenities.'
      };
    }
    if (isRent) {
      return {
        title: 'Properties for Rent',
        subtitle: 'Find rental housing that suits you.'
      };
    }
    return {
      title: 'Properties for Sale',
      subtitle: 'Fulfill your dream home, step in the achievement of the city center and luxury housing to the fullest.'
    };
  };

  const heroData = getHeroText();

  const heading = `Propert${pagination?.total === 1 ? 'y' : 'ies'} ${isRent ? 'for Rent' : 'for Sale'
    }${filters.locality ? ` in ${filters.locality}` : ' in Hyderabad'}`;

  return (
    <>
      <Head>
        <title>{`${isRent ? 'Properties for Rent' : 'Properties for Sale'} · Reality Snap`}</title>
      </Head>

      {/* Dynamic Hero Section (Full Page + Sticky Search) */}
      {view !== 'map' && (
        <div className="absolute top-0 left-0 right-0 h-[calc(100vh-64px)] z-0">
          <img
            src={isRent ? "/images/rent-hero.jpg" : "/images/banners/hero-bg.png"}
            alt="Hero"
            className="w-full h-full object-cover"
            onError={(e) => e.target.src = 'https://via.placeholder.com/1440x500'}
          />
          {/* Slight dark overlay for text readability */}
          <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0, 44, 27, 0.43)' }}></div>
        </div>
      )}

      {/* Content Wrapper */}
      <div className="relative z-40 w-full flex flex-col">

        {view !== 'map' && (
          <>
            {/* Hero Text Spacer */}
            <div className="h-[calc(50vh-32px)] flex flex-col items-center justify-end px-4 text-center pb-8">
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-md">
                {heroData.title}
              </h1>
              <p className="text-sm md:text-base text-white/90 drop-shadow max-w-2xl leading-relaxed">
                {heroData.subtitle}
              </p>
            </div>
            {/* Integrated Search Widget (Floating) */}
            <div className="relative z-50">
              <FloatingSearchBar>
                {(isFloating) => (
                  <div className={`w-full max-w-[1000px] mx-auto bg-white dark:bg-slate-900 transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.12)] ${isFloating ? 'p-3 md:p-4 rounded-xl border border-slate-200 dark:border-slate-800' : 'p-6 md:p-8 rounded-2xl w-[95%]'}`}>

                    {/* Tabs */}
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() => handleTabClick({ listingType: 'sale', propertyType: '', possessionStatus: '' })}
                        className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${!isRent && !filters.propertyType && !filters.possessionStatus ? 'bg-brand-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'}`}>
                        Buy
                      </button>
                      <button
                        onClick={() => handleTabClick({ listingType: 'rent', propertyType: '', possessionStatus: '' })}
                        className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${isRent && !filters.propertyType && !filters.possessionStatus ? 'bg-brand-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'}`}>
                        Rent
                      </button>
                      <button
                        onClick={() => handleTabClick({ propertyType: 'commercial', possessionStatus: '' })}
                        className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${filters.propertyType === 'commercial' ? 'bg-brand-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'}`}>
                        Commercial
                      </button>
                      <button
                        onClick={() => handleTabClick({ propertyType: '', possessionStatus: 'ready_to_move' })}
                        className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${filters.possessionStatus === 'ready_to_move' ? 'bg-brand-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'}`}>
                        New Homes
                      </button>
                      <button
                        onClick={() => handleTabClick({ propertyType: 'land', possessionStatus: '' })}
                        className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${filters.propertyType === 'land' ? 'bg-brand-600 text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'}`}>
                        Plot/Land
                      </button>
                    </div>

                    {/* Search Bar */}
                    <form onSubmit={handleFilter} className="flex flex-col md:flex-row gap-4 relative z-20 mt-6">
                      <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full md:w-auto shrink-0 border border-slate-200 dark:border-slate-700">
                        <button
                          type="button"
                          onClick={() => setFilters({ ...filters, propertyType: '' })}
                          className={`flex-1 md:flex-none px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${(!filters.propertyType || ['apartment', 'villa', 'house', 'residential'].includes(filters.propertyType)) ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                        >
                          Residential
                        </button>
                        <button
                          type="button"
                          onClick={() => setFilters({ ...filters, propertyType: 'commercial' })}
                          className={`flex-1 md:flex-none px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${filters.propertyType === 'commercial' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                        >
                          Commercial
                        </button>
                        <button
                          type="button"
                          onClick={() => setFilters({ ...filters, propertyType: 'land' })}
                          className={`flex-1 md:flex-none px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${filters.propertyType === 'land' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                        >
                          Land Plots
                        </button>
                      </div>

                      <div className="flex-1 flex items-center px-4 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 relative">
                        <FiMapPin className="text-slate-400 absolute left-4" />
                        <input
                          type="text"
                          value={filters.search || filters.locality || ''}
                          onChange={(e) => setFilters({ ...filters, search: e.target.value, locality: '' })}
                          onFocus={() => setIsSearchFocused(true)}
                          onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                          placeholder="Search by location, landmark or project..."
                          className={`w-full pl-8 pr-10 bg-transparent text-sm focus:outline-none text-slate-900 dark:text-white py-3.5 placeholder:text-slate-400`}
                        />
                        {(filters.search || filters.locality) && (
                          <button type="button" onClick={() => setFilters({ ...filters, search: '', locality: '' })} className="absolute right-4 text-slate-400 hover:text-slate-600 focus:outline-none flex items-center justify-center p-1">
                            <FiX size={16} />
                          </button>
                        )}

                        {/* Smart Autocomplete Dropdown */}
                        {isSearchFocused && frequentSearches && (
                          <div className="absolute top-[110%] left-0 w-full md:w-[450px] bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-slate-100 p-4 z-[60] flex flex-col gap-4 text-left max-h-[350px] overflow-y-auto">

                            {frequentSearches.trendingLocalities?.length > 0 && (
                              <div>
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Trending Localities</h4>
                                <div className="flex flex-wrap gap-2">
                                  {frequentSearches.trendingLocalities.map((loc, i) => (
                                    <button key={i} type="button" onClick={() => { setFilters({ ...filters, locality: loc.locality }); setIsSearchFocused(false); }} className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-lg text-sm text-slate-700 transition-colors">
                                      <FiMapPin className="inline mr-1 text-slate-400" size={12} /> {loc.locality}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                            {frequentSearches.popularCategories?.length > 0 && (
                              <div>
                                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Popular Searches</h4>
                                <div className="flex flex-col gap-1">
                                  {frequentSearches.popularCategories.map((cat, i) => (
                                    <button key={i} type="button" onClick={() => { setFilters({ ...filters, [cat.type]: cat.query }); setIsSearchFocused(false); }} className="px-3 py-2 text-left hover:bg-slate-50 rounded-lg text-sm text-slate-700 transition-colors flex items-center justify-between">
                                      <span><FiSearch className="inline mr-2 text-slate-400" size={14} /> {cat.label}</span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}

                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 w-full md:w-auto shrink-0 mt-4 md:mt-0">
                        <button type="button" onClick={() => { setShowFilters(true); window.scrollTo({ top: 500, behavior: 'smooth' }); }} className="flex-1 md:w-auto px-6 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-colors py-3.5 border border-slate-200 flex items-center justify-center gap-2">
                          <FiFilter size={16} /> Filters
                        </button>
                        <button type="submit" className={`flex-1 md:w-auto px-8 bg-[#0E9B00] text-white font-bold rounded-xl hover:bg-[#0F7715] transition-colors py-3.5 flex items-center justify-center gap-2`}>
                          <FiSearch size={16} /> Search
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </FloatingSearchBar>
            </div>
            {/* Spacer to complete hero height */}
            <div className="h-[calc(50vh-160px)]"></div>
          </>
        )}

        {/* Main Content Area */}
        <div className={`relative z-10 bg-slate-50 dark:bg-[var(--background)] ${view === 'map' ? 'max-w-[1440px] mx-auto px-4 py-6 mt-8' : 'w-full pt-12 pb-20'}`}>
          <div className={view === 'map' ? 'w-full' : 'max-w-[1200px] mx-auto px-4'}>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {(pagination.total || 0).toLocaleString('en-IN')} results <span className="text-slate-300 mx-1">|</span> <span className="font-medium text-slate-500 dark:text-slate-400">{heading}</span>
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
            ) : view === 'map' ? (
              /* FULL SCREEN MAP SEARCH */
              <div className="fixed inset-0 md:left-[80px] top-[72px] z-10 bg-slate-100 flex">
                {/* The Map Background */}
                <div className="absolute inset-0">
                  <PropertyMap 
                    properties={mapPoints} 
                    isDrawingMode={isDrawingMode}
                    onPolygonChange={setPolygonPoints}
                    polygonPoints={polygonPoints}
                    searchQuery={filters.search}
                    userLocation={userLocation}
                    setUserLocation={setUserLocation}
                  />
                  {mapPoints.length === 0 && (
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/95 px-6 py-4 rounded-xl shadow-lg text-center text-sm font-bold text-slate-500 z-[400]">
                      None of these listings have map coordinates yet.
                    </div>
                  )}
                </div>

                {/* Floating UI Elements Over Map */}
                <div className="relative z-[400] w-full h-full pointer-events-none">

                  {/* Polygon Draw Controls */}
                  <div className="absolute top-24 left-4 pointer-events-auto flex flex-col gap-2 z-50">
                    <button
                      onClick={() => {
                        const newDrawingMode = !isDrawingMode;
                        setIsDrawingMode(newDrawingMode);
                        if (!newDrawingMode && polygonPoints.length >= 3) {
                          fetchProperties(filters, polygonPoints);
                        } else if (newDrawingMode && polygonPoints.length > 0) {
                          setPolygonPoints([]);
                        }
                      }}
                      className={`px-4 py-2.5 rounded-xl shadow-lg border text-sm font-bold transition-colors ${isDrawingMode ? 'bg-[#0E9B00] text-white border-[#0E9B00]' : 'bg-white text-[#1D293D] border-slate-200 hover:bg-slate-50'}`}
                    >
                      {isDrawingMode ? 'Finish Drawing' : 'Draw Area'}
                    </button>

                    {polygonPoints.length > 0 && !isDrawingMode && (
                      <button
                        onClick={() => {
                          setPolygonPoints([]);
                          setIsDrawingMode(false);
                          setTimeout(() => fetchProperties(filters, []), 0);
                        }}
                        className="px-4 py-2.5 bg-white text-red-600 border border-slate-200 rounded-xl shadow-lg hover:bg-slate-50 text-sm font-bold"
                      >
                        Clear Area
                      </button>
                    )}
                  </div>

                  {/* Top Controls Overlay (Search & Filters) */}
                  <div className="absolute top-4 left-4 right-4 pointer-events-none flex justify-center z-50">
                    <div className="bg-white rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] border border-slate-100 p-2 flex flex-col md:flex-row gap-2 max-w-[1100px] w-full pointer-events-auto">

                      <div className="flex-[1.5] flex items-center px-4 border border-slate-200 rounded-lg bg-slate-50 relative">
                        <FiMapPin className="text-[#0E9B00] absolute left-4" />
                        <input
                          type="text"
                          value={filters.search || filters.locality || ''}
                          onChange={(e) => setFilters({ ...filters, search: e.target.value, locality: '' })}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleFilter();
                          }}
                          placeholder="Search property, location, area..."
                          className="w-full pl-8 py-2.5 bg-transparent text-sm font-bold focus:outline-none text-[#1D293D]"
                        />
                        {(filters.search || filters.locality) && (
                          <button onClick={() => setFilters({ ...filters, search: '', locality: '' })} className="absolute right-4 text-slate-400 hover:text-slate-600"><FiX size={16} /></button>
                        )}
                      </div>

                      <div className="w-[100px] relative border border-slate-200 rounded-lg bg-slate-50">
                        <select
                          value={filters.listingType}
                          onChange={(e) => setFilters({ ...filters, listingType: e.target.value })}
                          className="w-full appearance-none pl-3 pr-8 py-2.5 bg-transparent text-xs font-bold text-[#1D293D] focus:outline-none cursor-pointer"
                        >
                          <option value="sale">Buy</option>
                          <option value="rent">Rent</option>
                        </select>
                        <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none size-3" />
                      </div>

                      <div className="w-[100px] relative border border-slate-200 rounded-lg bg-slate-50">
                        <select
                          onChange={(e) => {
                            const val = e.target.value;
                            if (!val) { setFilters({ ...filters, minPrice: '', maxPrice: '' }); return; }
                            const [min, max] = val.split('-');
                            setFilters({ ...filters, minPrice: min, maxPrice: max });
                          }}
                          className="w-[110px] appearance-none pl-3 pr-8 py-2.5 bg-transparent text-xs font-bold text-[#1D293D] focus:outline-none cursor-pointer"
                        >
                          <option value="">Price (Any)</option>
                          <option value="0-5000000">Under ₹50L</option>
                          <option value="5000000-10000000">₹50L - ₹1Cr</option>
                          <option value="10000000-20000000">₹1Cr - ₹2Cr</option>
                          <option value="20000000-">Above ₹2Cr</option>
                        </select>
                        <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none size-3" />
                      </div>

                      {/* Beds & Baths Dropdown */}
                      <div className="relative">
                        <button
                          onClick={() => setActiveMapDropdown(activeMapDropdown === 'beds' ? null : 'beds')}
                          className={`w-[130px] h-full px-3 py-2.5 border rounded-lg text-xs font-bold flex justify-between items-center transition-colors ${activeMapDropdown === 'beds' ? 'bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00]' : 'border-slate-200 bg-slate-50 text-[#1D293D] hover:bg-slate-100'}`}
                        >
                          Beds & baths <FiChevronDown className="size-3 text-slate-400" />
                        </button>

                        {activeMapDropdown === 'beds' && (
                          <div className="absolute top-full left-0 mt-2 w-[280px] bg-white rounded-xl shadow-2xl border border-slate-100 p-5 z-[500]">
                            <div className="mb-5">
                              <label className="block text-sm font-bold text-[#1D293D] mb-3">Bedrooms</label>
                              <div className="flex items-center gap-2">
                                <button className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50">-</button>
                                <div className="flex-1 flex gap-1">
                                  {['Any', '1', '2', '3', '4', '5+'].map(b => (
                                    <button key={b} className={`flex-1 py-1.5 rounded-full text-xs font-bold ${b === '3' ? 'bg-[#1D293D] text-white' : 'bg-slate-50 text-[#626A78] hover:bg-slate-100'}`}>{b}</button>
                                  ))}
                                </div>
                                <button className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50">+</button>
                              </div>
                            </div>
                            <div className="mb-6">
                              <label className="block text-sm font-bold text-[#1D293D] mb-3">Bathrooms</label>
                              <div className="flex items-center gap-2">
                                <button className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50">-</button>
                                <div className="flex-1 flex gap-1">
                                  {['Any', '1', '2', '3', '4', '5+'].map(b => (
                                    <button key={b} className={`flex-1 py-1.5 rounded-full text-xs font-bold ${b === '2' ? 'bg-[#1D293D] text-white' : 'bg-slate-50 text-[#626A78] hover:bg-slate-100'}`}>{b}</button>
                                  ))}
                                </div>
                                <button className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-slate-50">+</button>
                              </div>
                            </div>
                            <button onClick={() => setActiveMapDropdown(null)} className="w-full py-2.5 bg-[#0E9B00] text-white rounded-lg text-sm font-bold hover:bg-[#0F7715]">Apply</button>
                          </div>
                        )}
                      </div>

                      {/* Property Type Dropdown */}
                      <div className="relative">
                        <button
                          onClick={() => setActiveMapDropdown(activeMapDropdown === 'type' ? null : 'type')}
                          className={`w-[130px] h-full px-3 py-2.5 border rounded-lg text-xs font-bold flex justify-between items-center transition-colors ${activeMapDropdown === 'type' ? 'bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00]' : 'border-slate-200 bg-slate-50 text-[#1D293D] hover:bg-slate-100'}`}
                        >
                          Property type <FiChevronDown className="size-3 text-slate-400" />
                        </button>

                        {activeMapDropdown === 'type' && (
                          <div className="absolute top-full left-0 mt-2 w-[220px] bg-white rounded-xl shadow-2xl border border-slate-100 p-5 z-[500]">
                            <div className="space-y-3 mb-5">
                              {[
                                { label: 'House/Villa', checked: true },
                                { label: 'Apartments', checked: true },
                                { label: 'Builder Floor', checked: false },
                                { label: 'Farm House', checked: false },
                                { label: 'Studio', checked: false },
                                { label: 'Plot/Land', checked: false }
                              ].map((pt, i) => (
                                <label key={i} className="flex items-center gap-3 cursor-pointer group">
                                  <div className={`w-4 h-4 rounded-sm border flex items-center justify-center ${pt.checked ? 'bg-[#0E9B00] border-[#0E9B00]' : 'border-slate-300 group-hover:border-[#0E9B00]'}`}>
                                    {pt.checked && <FiCheck className="text-white size-3" />}
                                  </div>
                                  <span className="text-sm text-[#1D293D]">{pt.label}</span>
                                </label>
                              ))}
                            </div>
                            <button onClick={() => setActiveMapDropdown(null)} className="w-full py-2.5 bg-[#0E9B00] text-white rounded-lg text-sm font-bold hover:bg-[#0F7715]">Apply</button>
                          </div>
                        )}
                      </div>

                      {/* More Filters Modal/Dropdown */}
                      <div className="relative">
                        <button
                          onClick={() => setActiveMapDropdown(activeMapDropdown === 'more' ? null : 'more')}
                          className={`px-4 py-2.5 border rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${activeMapDropdown === 'more' ? 'bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00]' : 'border-slate-200 bg-white text-[#1D293D] hover:bg-slate-50'}`}
                        >
                          <FiFilter size={14} /> 3 Filters
                        </button>

                        {activeMapDropdown === 'more' && (
                          <div className="absolute top-full right-0 mt-2 w-[380px] bg-white rounded-xl shadow-2xl border border-slate-100 p-6 z-[500] max-h-[70vh] overflow-y-auto custom-scrollbar">

                            <div className="space-y-6 mb-8">
                              <div>
                                <label className="block text-xs font-bold text-[#1D293D] mb-3">Sale Type</label>
                                <div className="flex gap-2">
                                  <button className="px-4 py-2 bg-[#1D293D] text-white rounded-full text-[11px] font-bold">New Properties</button>
                                  <button className="px-4 py-2 bg-slate-50 text-[#626A78] rounded-full text-[11px] font-bold border border-slate-100">Resale Properties</button>
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-bold text-[#1D293D] mb-3">Possession</label>
                                <div className="flex flex-wrap gap-2">
                                  {filterOptions.possessionStatus.map((status) => (
                                    <button 
                                      key={status.value} 
                                      onClick={() => setFilters({ ...filters, possessionStatus: filters.possessionStatus === status.value ? '' : status.value })}
                                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold border ${filters.possessionStatus === status.value ? 'bg-[#1D293D] text-white border-[#1D293D]' : 'bg-slate-50 text-[#626A78] border-slate-100'}`}
                                    >
                                      {status.label}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-bold text-[#1D293D] mb-3">BHK Type</label>
                                <div className="flex gap-1.5">
                                  {['1 RK', '1 BHK', '2 BHK', '3 BHK', '3+ BHK'].map((b, i) => (
                                    <button key={b} className={`flex-1 py-1.5 rounded-md text-[10px] font-bold border flex items-center justify-center gap-1 ${i === 0 ? 'bg-[#1D293D] text-white border-[#1D293D]' : 'bg-white text-[#626A78] border-slate-200'}`}>
                                      {i === 0 && <FiCheck size={10} />} {b}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-bold text-[#1D293D] mb-3">Property Age</label>
                                <div className="grid grid-cols-3 gap-2">
                                  <button className="py-2 bg-[#1D293D] text-white rounded-lg text-[10px] font-bold">Less than 1 year</button>
                                  <button className="py-2 bg-slate-50 text-[#626A78] rounded-lg text-[10px] font-bold border border-slate-100">Less than 3 years</button>
                                  <button className="py-2 bg-slate-50 text-[#626A78] rounded-lg text-[10px] font-bold border border-slate-100">Less than 5 years</button>
                                  <button className="py-2 bg-slate-50 text-[#626A78] rounded-lg text-[10px] font-bold border border-slate-100">Less than 10 years</button>
                                  <button className="py-2 bg-slate-50 text-[#626A78] rounded-lg text-[10px] font-bold border border-slate-100">More than 10 years</button>
                                </div>
                              </div>

                              <div>
                                <div className="flex justify-between items-center mb-3">
                                  <label className="block text-xs font-bold text-[#1D293D]">Square feet</label>
                                  <span className="text-xs font-bold text-[#1D293D]">0 - 4500 sqft <FiChevronDown className="inline size-3" /></span>
                                </div>
                                <div className="w-full h-1 bg-slate-200 rounded-full relative mt-4">
                                  <div className="absolute left-0 right-[20%] top-0 bottom-0 bg-[#334155] rounded-full"></div>
                                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-[#334155] rounded-full shadow cursor-grab"></div>
                                  <div className="absolute right-[20%] top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-[#334155] rounded-full shadow cursor-grab translate-x-1/2"></div>
                                </div>
                              </div>

                              <div>
                                <div className="flex justify-between items-center mb-3">
                                  <label className="block text-xs font-bold text-[#1D293D]">Built-up Area</label>
                                  <span className="text-xs font-bold text-[#1D293D]">600 - 3000 sqft <FiChevronDown className="inline size-3" /></span>
                                </div>
                                <div className="w-full h-1 bg-slate-200 rounded-full relative mt-4">
                                  <div className="absolute left-[10%] right-[30%] top-0 bottom-0 bg-[#334155] rounded-full"></div>
                                  <div className="absolute left-[10%] top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-[#334155] rounded-full shadow cursor-grab -translate-x-1/2"></div>
                                  <div className="absolute right-[30%] top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-[#334155] rounded-full shadow cursor-grab translate-x-1/2"></div>
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-bold text-[#1D293D] mb-3">Amenities</label>
                                <div className="flex flex-wrap gap-2">
                                  {['Parking', 'Lift', 'Gas Pipeline', 'Gym', 'Gated Community', 'Swimming Pool', 'Security'].map((am, i) => (
                                    <button key={am} className={`px-3 py-1.5 rounded-full text-[11px] font-bold border flex items-center gap-1 ${i === 0 ? 'bg-[#1D293D] text-white border-[#1D293D]' : 'bg-white text-[#626A78] border-slate-200'}`}>
                                      {i === 0 && <FiCheck size={10} />} {am}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-bold text-[#1D293D] mb-3">Furnishing Status</label>
                                <div className="flex flex-wrap gap-2">
                                  {filterOptions.furnishing.map((furnish) => (
                                    <button 
                                      key={furnish.value}
                                      onClick={() => setFilters({ ...filters, furnishing: filters.furnishing === furnish.value ? '' : furnish.value })}
                                      className={`px-4 py-2 rounded-full text-[11px] font-bold flex items-center gap-1 border ${filters.furnishing === furnish.value ? 'bg-[#1D293D] text-white border-[#1D293D]' : 'bg-white text-[#626A78] border-slate-200'}`}
                                    >
                                      {filters.furnishing === furnish.value && <FiCheck size={12} />} {furnish.label}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <label className="block text-xs font-bold text-[#1D293D] mb-3">Listed By</label>
                                <div className="flex gap-2">
                                  <button className="px-4 py-2 bg-[#1D293D] text-white rounded-full text-[11px] font-bold flex items-center gap-1"><FiCheck size={12} /> Dealer</button>
                                  <button className="px-4 py-2 bg-white text-[#626A78] rounded-full text-[11px] font-bold border border-slate-200">Owner</button>
                                  <button className="px-4 py-2 bg-white text-[#626A78] rounded-full text-[11px] font-bold border border-slate-200">Builder</button>
                                  <button className="px-4 py-2 bg-white text-[#626A78] rounded-full text-[11px] font-bold border border-slate-200">Agent</button>
                                </div>
                              </div>

                              <label className="flex items-center gap-2 cursor-pointer group mt-2 border-t border-slate-100 pt-6" onClick={() => setFilters({ ...filters, isVerified: !filters.isVerified })}>
                                <div className={`w-8 h-4 rounded-full relative transition-colors ${filters.isVerified ? 'bg-[#0E9B00]' : 'bg-slate-300'}`}>
                                  <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${filters.isVerified ? 'right-1' : 'left-1'}`}></div>
                                </div>
                                <span className="text-sm font-bold text-[#1D293D]">Verified Properties Only</span>
                              </label>

                            </div>

                            <button onClick={() => setActiveMapDropdown(null)} className="w-full py-3 bg-[#0E9B00] text-white rounded-xl text-sm font-bold hover:bg-[#0F7715] sticky bottom-0">Apply</button>
                          </div>
                        )}
                      </div>

                      <div className="ml-auto flex items-center gap-2 shrink-0">
                        <button onClick={handleFilter} className="px-5 py-2.5 bg-[#0E9B00] text-white rounded-lg text-xs font-bold hover:bg-[#0F7715]">
                          Search
                        </button>
                        <button onClick={handleSaveSearch} className="px-4 py-2.5 bg-[#1D293D] text-white rounded-lg text-xs font-bold hover:bg-black">
                          Save search
                        </button>
                      </div>

                    </div>
                  </div>

                  {/* Nearby Places Floating Panel */}
                  <div className="absolute top-24 right-4 pointer-events-auto bg-white rounded-xl shadow-lg border border-slate-200 w-[300px] overflow-hidden">
                    <div className="p-4 border-b border-slate-100">
                      <h3 className="font-bold text-[#1D293D] mb-3">Nearby Places</h3>
                      <div className="flex items-center px-3 border border-slate-200 rounded-lg bg-slate-50 relative">
                        <FiSearch className="text-slate-400" size={14} />
                        <input type="text" placeholder="Search locations..." className="w-full pl-2 py-2 bg-transparent text-xs focus:outline-none text-[#1D293D]" />
                      </div>
                    </div>
                    <div className="p-2 max-h-[300px] overflow-y-auto">
                      {nearbyPlacesLoading ? (
                        <div className="flex justify-center items-center py-8">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#0E9B00]"></div>
                        </div>
                      ) : nearbyPlaces.length > 0 ? (
                        <ul className="space-y-1 text-sm">
                          {nearbyPlaces.map((place, i) => (
                            <li key={i} className="flex justify-between items-center py-2 px-3 hover:bg-slate-50 rounded-lg cursor-pointer">
                              <span className="flex items-center gap-2 font-bold text-[#1D293D] text-xs"><div className="w-1.5 h-1.5 bg-[#0E9B00] rounded-full"></div> {place.name}</span>
                              <span className="text-[10px] text-[#626A78] font-bold">{place.dist}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-center py-6 text-xs font-bold text-slate-400">
                          {userLocation ? 'No nearby places found.' : 'Click "Locate Me" to see nearby places.'}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Close Map Button (Return to Grid) */}
                  <button onClick={() => changeView('grid')} className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-auto px-6 py-3 bg-[#1D293D] text-white rounded-full font-bold text-sm shadow-xl flex items-center gap-2 hover:bg-black transition-colors">
                    <FiList size={16} /> Return to Grid View
                  </button>
                </div>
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
            ) : (
              <>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {properties.map((property) => (
                    <PropertyCard
                      key={property._id}
                      property={{ ...property, area: property.area ?? property.size, approvalLabel: property.isVerified ? 'RERA' : undefined, listingType: filters.listingType }}
                      href={`/properties/${property.slug || property._id}`}
                      postedAgo={timeAgo(property.createdAt)}
                      saved={!!property.isSaved}
                      onToggleSave={handleToggleSave}
                    />
                  ))}
                </div>

                {/* Pagination */}
                <div className="flex justify-center items-center gap-2 mt-12 mb-8">
                  <button
                    onClick={() => { setFilters({ ...filters, page: Math.max(1, filters.page - 1) }); fetchProperties(); }}
                    disabled={filters.page === 1}
                    className="px-4 py-2 rounded-lg text-sm font-bold transition flex items-center justify-center bg-white border border-slate-200 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>

                  {Array.from({ length: Math.max(1, Math.min(pagination.pages || 1, 10)) }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => { setFilters({ ...filters, page: i + 1 }); fetchProperties(); }}
                      className={`w-10 h-10 rounded-lg text-sm font-bold transition flex items-center justify-center ${filters.page === i + 1 ? 'bg-[#0E9B00] text-white' : 'bg-white border border-slate-200 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00]'}`}
                    >
                      {i + 1}
                    </button>
                  ))}

                  <button
                    onClick={() => { setFilters({ ...filters, page: Math.min(pagination.pages || 1, filters.page + 1) }); fetchProperties(); }}
                    disabled={filters.page >= (pagination.pages || 1)}
                    className="px-4 py-2 rounded-lg text-sm font-bold transition flex items-center justify-center bg-white border border-slate-200 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
