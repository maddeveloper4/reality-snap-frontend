import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI, savedSearchAPI, searchAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';
import toast from 'react-hot-toast';
import { CITY } from '@/utils/locations';
import PropertyCard from '@/components/property/PropertyCard';
import { FiGrid, FiMap, FiFilter, FiChevronDown, FiMapPin } from 'react-icons/fi';

import MainSearchBar from '@/components/search/MainSearchBar';
import PropertyHero from '@/components/property/PropertyHero';
import PropertyFiltersPanel from '@/components/property/PropertyFiltersPanel';
import PropertyMapView from '@/components/property/PropertyMapView';
import MapFiltersSubheader from '@/components/property/MapFiltersSubheader';
import MapPropertyCard from '@/components/property/MapPropertyCard';

const filterOptions = {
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
  const [view, setView] = useState('grid');       
  const [activeMapDropdown, setActiveMapDropdown] = useState(null); 
  const [filters, setFilters] = useState({
    listingType: 'sale', 
    propertyType: '',
    locality: '',
    search: '',
    minPrice: '', maxPrice: '', bedrooms: '', furnishing: '',
    possessionStatus: '', isVerified: '', sort: 'newest', page: 1,
  });
  const [frequentSearches, setFrequentSearches] = useState(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const [polygonPoints, setPolygonPoints] = useState([]);
  const [isDrawingMode, setIsDrawingMode] = useState(false);

  const [userLocation, setUserLocation] = useState(null);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [nearbyPlacesLoading, setNearbyPlacesLoading] = useState(false);

  useEffect(() => {
    if (!userLocation) return;
    const [userLng, userLat] = userLocation;
    
    const deg2rad = (deg) => deg * (Math.PI / 180);
    const getDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371;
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

  useEffect(() => {
    if (!router.isReady) return;
    const hasLocality = !!(router.query.locality || router.query.city);
    if (router.query.view === 'map') setView('map');

    let qListingType = router.query.listingType;
    if (qListingType === 'buy') qListingType = 'sale';
    let qSort = router.query.sort;
    if (qSort === '-createdAt') qSort = 'newest';
    else if (qSort === 'price') qSort = 'price_asc';
    else if (qSort === '-price') qSort = 'price_desc';
    else if (qSort === '-views') qSort = 'views';
    let qPropertyType = router.query.propertyType;
    if (qPropertyType === 'residential') qPropertyType = '';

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
    searchAPI.getFrequent().then(res => setFrequentSearches(res.data?.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (!ready) return;
    fetchProperties();
  }, [ready, filters.page, filters.sort, filters.listingType, filters.propertyType, filters.locality, filters.search]);

  const fetchProperties = async (currentFilters = filters, currentPolygon = polygonPoints) => {
    setLoading(true);
    try {
      const { sort, page, ...rest } = currentFilters;
      const params = Object.fromEntries(Object.entries({ ...rest, city: CITY, sort, page }).filter(([_, v]) => v));

      let res;
      if (currentPolygon && currentPolygon.length >= 3) {
        const geoJsonPolygon = currentPolygon.map(p => [p[1], p[0]]);
        const first = geoJsonPolygon[0];
        const last = geoJsonPolygon[geoJsonPolygon.length - 1];
        if (first[0] !== last[0] || first[1] !== last[1]) geoJsonPolygon.push(first);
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
      checkAuth();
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
          listingType: filters.listingType, propertyType: filters.propertyType,
          locality: filters.locality, city: CITY, priceMin: filters.minPrice,
          priceMax: filters.maxPrice, bedrooms: filters.bedrooms, furnishing: filters.furnishing,
          possessionStatus: filters.possessionStatus, isVerified: filters.isVerified === 'true'
        },
        alertEnabled: true, alertFrequency: 'daily'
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

  const changeView = (next) => {
    setView(next);
    const query = { ...router.query };
    if (next === 'map') query.view = 'map';
    else delete query.view;
    router.replace({ pathname: router.pathname, query }, undefined, { shallow: true });
  };

  const mapPoints = useMemo(() =>
      (Array.isArray(properties) ? properties : []).map((p) => {
        const c = p.location?.coordinates;
        if (!Array.isArray(c) || c.length < 2) return null;
        const [lng, lat] = c;
        if (typeof lat !== 'number' || typeof lng !== 'number' || (lat === 0 && lng === 0)) return null;
        return { ...p, coords: { lat, lng } };
      }).filter(Boolean),
    [properties]
  );

  const isRent = filters.listingType === 'rent';
  const getHeroText = () => {
    if (filters.propertyType === 'commercial') return { title: 'Commercial Properties', subtitle: 'Find top commercial spaces, offices, and retail locations for your business.' };
    if (filters.propertyType === 'land') return { title: 'Plots & Land', subtitle: 'Find the perfect plot to build your dream home or for secure investment.' };
    if (filters.possessionStatus === 'ready_to_move') return { title: 'New Homes', subtitle: 'Discover newly built, ready-to-move homes with modern amenities.' };
    if (isRent) return { title: 'Properties for Rent', subtitle: 'Find rental housing that suits you.' };
    return { title: 'Properties for Sale', subtitle: 'Fulfill your dream home, step in the achievement of the city center and luxury housing to the fullest.' };
  };
  const heroData = getHeroText();
  const heading = `Propert${pagination?.total === 1 ? 'y' : 'ies'} ${isRent ? 'for Rent' : 'for Sale'}${filters.locality ? ` in ${filters.locality}` : ' in Hyderabad'}`;

  return (
    <>
      <Head>
        <title>{`${isRent ? 'Properties for Rent' : 'Properties for Sale'} · Reality Snap`}</title>
      </Head>


      {view === 'map' ? (
        <div className="flex flex-col h-[calc(100vh-72px)] -mt-[24px] -mx-4 lg:-mx-8 overflow-hidden bg-slate-50 dark:bg-slate-900">
          <MapFiltersSubheader 
            filters={filters} setFilters={setFilters} handleFilter={handleFilter} 
            activeMapDropdown={activeMapDropdown} setActiveMapDropdown={setActiveMapDropdown} 
            handleSaveSearch={handleSaveSearch} 
          />
          <div className="flex flex-1 overflow-hidden">
            <div className="w-1/2 relative h-full">
              <PropertyMapView 
                inline={true}
                mapPoints={mapPoints} isDrawingMode={isDrawingMode} setIsDrawingMode={setIsDrawingMode} 
                polygonPoints={polygonPoints} setPolygonPoints={setPolygonPoints} 
                userLocation={userLocation} setUserLocation={setUserLocation} 
                filters={filters} setFilters={setFilters} handleFilter={handleFilter} 
                fetchProperties={fetchProperties} activeMapDropdown={activeMapDropdown} 
                setActiveMapDropdown={setActiveMapDropdown} nearbyPlacesLoading={nearbyPlacesLoading} 
                nearbyPlaces={nearbyPlaces} handleSaveSearch={handleSaveSearch} changeView={changeView} 
              />
            </div>
            <div className="w-1/2 overflow-y-auto p-6 bg-[#F4F6F9] custom-scrollbar">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-[#1D293D]">{heading}</h2>
                  <p className="text-sm text-slate-500 font-semibold mt-1">{(pagination.total || 0).toLocaleString('en-IN')} results</p>
                </div>
                <div className="flex gap-2 items-center">
                  {/* View Toggle */}
                  <div className="flex items-center border border-slate-200 rounded-lg bg-white overflow-hidden shadow-sm">
                    <button
                      onClick={() => changeView('map')}
                      title="Map View"
                      className={`px-3 py-2 flex items-center gap-1.5 text-[12px] font-bold transition-colors ${view === 'map' ? 'bg-[#1D293D] text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>
                      Map
                    </button>
                    <button
                      onClick={() => changeView('grid')}
                      title="Grid View"
                      className={`px-3 py-2 flex items-center gap-1.5 text-[12px] font-bold transition-colors ${view === 'grid' ? 'bg-[#1D293D] text-white' : 'text-slate-500 hover:bg-slate-50'}`}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>
                      Grid
                    </button>
                  </div>
                  <div className="relative border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900">
                    <select value={filters.sort} onChange={(e) => { setFilters({ ...filters, sort: e.target.value }); fetchProperties(); }} className="appearance-none pl-4 pr-9 py-2 bg-transparent text-sm font-bold text-[#4B566B] focus:outline-none cursor-pointer">
                      {filterOptions.sort.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                    <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>
              
              {loading ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-white rounded-[20px] overflow-hidden animate-pulse border border-slate-200">
                      <div className="h-48 bg-slate-200"></div>
                      <div className="p-4 space-y-3"><div className="h-4 bg-slate-200 rounded w-3/4"></div></div>
                    </div>
                  ))}
                </div>
              ) : properties.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl border border-slate-200">
                  <FiMapPin className="mx-auto text-slate-300 mb-4" size={48} />
                  <h3 className="text-lg font-bold text-[#1D293D]">No properties found</h3>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {properties.map((property) => (
                    <MapPropertyCard
                      key={property._id}
                      property={{ ...property, area: property.area ?? property.size, approvalLabel: property.isVerified ? 'RERA' : undefined, listingType: filters.listingType }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <>
          <PropertyHero 
            isRent={isRent}
            heroData={heroData}
            filters={filters}
            setFilters={setFilters}
            handleTabClick={handleTabClick}
            handleFilter={handleFilter}
            isSearchFocused={isSearchFocused}
            setIsSearchFocused={setIsSearchFocused}
            frequentSearches={frequentSearches}
            setShowFilters={setShowFilters}
          />

      <div className="relative z-10 bg-slate-50 dark:bg-[var(--background)] w-full pt-12 pb-20">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {(pagination.total || 0).toLocaleString('en-IN')} results <span className="text-slate-300 mx-1">|</span> <span className="font-medium text-slate-500 dark:text-slate-400">{heading}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 p-0.5" role="group">
                <button onClick={() => changeView('grid')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition ${view === 'grid' ? 'bg-[#0E9B00] text-white shadow-sm' : 'text-[#626A78] hover:bg-slate-50 dark:bg-slate-800/50'}`}><FiGrid size={15} /> Grid</button>
                <button onClick={() => changeView('split')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition ${view === 'split' ? 'bg-[#0E9B00] text-white shadow-sm' : 'text-[#626A78] hover:bg-slate-50 dark:bg-slate-800/50'}`}><FiGrid size={15} /> Split</button>
                <button onClick={() => changeView('map')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition ${view === 'map' ? 'bg-[#0E9B00] text-white shadow-sm' : 'text-[#626A78] hover:bg-slate-50 dark:bg-slate-800/50'}`}><FiMap size={15} /> Map</button>
              </div>
              <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-2 px-4 py-1.5 border rounded-lg text-sm font-bold transition-colors ${showFilters ? 'bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00]' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[#4B566B] hover:bg-slate-50 dark:bg-slate-800/50'}`}><FiFilter size={16} /> Filters</button>
              <div className="relative border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900">
                <select value={filters.sort} onChange={(e) => { setFilters({ ...filters, sort: e.target.value }); fetchProperties(); }} className="appearance-none pl-4 pr-9 py-1.5 bg-transparent text-sm font-bold text-[#4B566B] focus:outline-none cursor-pointer">
                  {filterOptions.sort.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
                <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Sticky Filter Card */}
            {showFilters && (
              <div className="w-full lg:w-[260px] shrink-0 lg:sticky top-6 self-start">
                <PropertyFiltersPanel filters={filters} setFilters={setFilters} handleFilter={handleFilter} showFilters={showFilters} />
              </div>
            )}

            {/* Property Grid */}
            <div className="flex-1 min-w-0 w-full">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden animate-pulse border border-slate-200 dark:border-slate-800">
                  <div className="h-48 bg-slate-200 dark:bg-slate-700"></div>
                  <div className="p-4 space-y-3"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div><div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div></div>
                </div>
              ))}
            </div>
          ) : view === 'split' ? (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-2">
                <div>
                  <h2 className="text-3xl font-bold text-[#1D293D] dark:text-white mb-2">Find Home on the Maps</h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Pan and zoom across the map to explore listings with live price pins - tap a pin to preview the home.</p>
                </div>
                <button onClick={() => changeView('map')} className="shrink-0 inline-flex items-center gap-2 px-5 py-2.5 bg-[#0E9B00] text-white rounded-full text-sm font-bold shadow hover:bg-[#0F7715] transition-colors">
                  <FiMap size={16} /> Open full map search
                </button>
              </div>
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="lg:w-1/2 xl:w-[55%] h-[500px] lg:h-[calc(100vh-250px)] sticky top-24 rounded-2xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-800 relative z-0">
                  <PropertyMapView 
                    inline={true}
                    mapPoints={mapPoints} isDrawingMode={isDrawingMode} setIsDrawingMode={setIsDrawingMode} polygonPoints={polygonPoints} setPolygonPoints={setPolygonPoints} userLocation={userLocation} setUserLocation={setUserLocation} filters={filters} setFilters={setFilters} handleFilter={handleFilter} fetchProperties={fetchProperties} activeMapDropdown={activeMapDropdown} setActiveMapDropdown={setActiveMapDropdown} nearbyPlacesLoading={nearbyPlacesLoading} nearbyPlaces={nearbyPlaces} handleSaveSearch={handleSaveSearch} changeView={changeView} 
                  />
                </div>
                <div className="lg:w-1/2 xl:w-[45%] space-y-4 overflow-y-auto max-h-[calc(100vh-250px)] custom-scrollbar pr-2">
                  {properties.length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                      <FiMapPin className="mx-auto text-slate-300 mb-4" size={48} />
                      <h3 className="text-lg font-bold text-[#1D293D] dark:text-white">No properties found</h3>
                    </div>
                  ) : (
                    <div className="grid sm:grid-cols-2 gap-4">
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
                  )}
                </div>
              </div>
            </div>
          ) : properties.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
              <FiMapPin className="mx-auto text-slate-300 mb-4" size={48} />
              <h3 className="text-lg font-bold text-[#1D293D]">No properties found</h3>
              <p className="text-[#626A78] mt-1 text-sm">Try adjusting your filters or search in a different area</p>
              <button onClick={() => { setFilters({ ...filters, propertyType: '', locality: '', minPrice: '', maxPrice: '', bedrooms: '', furnishing: '', possessionStatus: '', isVerified: '' }); }} className="mt-4 px-6 py-2 border border-[#0E9B00] text-[#0E9B00] rounded-lg text-sm font-bold">Clear All Filters</button>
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

              <div className="flex justify-center items-center gap-2 mt-12 mb-8">
                <button
                  onClick={() => { const f = { ...filters, page: Math.max(1, filters.page - 1) }; setFilters(f); fetchProperties(f); }}
                  disabled={filters.page === 1}
                  className="px-4 py-2 rounded-lg text-sm font-bold transition flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed"
                >&lt;</button>
                {Array.from({ length: Math.max(1, Math.min(pagination.pages || 1, 10)) }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => { const f = { ...filters, page: i + 1 }; setFilters(f); fetchProperties(f); }}
                    className={`w-10 h-10 rounded-lg text-sm font-bold transition flex items-center justify-center ${filters.page === i + 1 ? 'bg-[#0E9B00] text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00]'}`}
                  >{i + 1}</button>
                ))}
                <button
                  onClick={() => { const f = { ...filters, page: Math.min(pagination.pages || 1, filters.page + 1) }; setFilters(f); fetchProperties(f); }}
                  disabled={filters.page >= (pagination.pages || 1)}
                  className="px-4 py-2 rounded-lg text-sm font-bold transition flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed"
                >&gt;</button>
              </div>
            </>
          )}
            </div>
          </div>
        </div>
      </div>
      </>
      )}
    </>
  );
}
