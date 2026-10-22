import { Grid, Map, Filter, ChevronDown, MapPin, X } from 'lucide-react';
import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI, savedSearchAPI, searchAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';
import toast from 'react-hot-toast';
import { CITY, HYDERABAD_LOCALITIES } from '@/utils/locations';
import PropertyCard from '@/components/property/PropertyCard';
import PropertyHero from '@/components/property/PropertyHero';
import PropertyFiltersPanel from '@/components/property/PropertyFiltersPanel';
import PropertyMapView from '@/components/property/PropertyMapView';
import MapFiltersSubheader from '@/components/property/MapFiltersSubheader';
import MapPropertyCard from '@/components/property/MapPropertyCard';
import AdvertisementBlock from '@/components/ad/AdvertisementBlock';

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
    minPrice: '', maxPrice: '', bedrooms: '', bathrooms: '', furnishing: '',
    possessionStatus: '', isVerified: '', sort: 'views', page: 1,
    nearLat: '', nearLng: '', radiusKm: '', city: '',
    minAreaSqFt: '', maxAreaSqFt: '',
    reraApproved: false, bhkType: '', furnishingStatus: '',
  });
  const [frequentSearches, setFrequentSearches] = useState(null);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const lastQueriedRef = useRef(null);
  const hasMountedSortPageRef = useRef(false);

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

    // Skip duplicate fetch if this router.query update was already triggered and fetched by handleTabClick
    const currentQueryStr = JSON.stringify(router.query);
    if (lastQueriedRef.current && lastQueriedRef.current === currentQueryStr) {
      return;
    }
    lastQueriedRef.current = currentQueryStr;

    const hasLocality = !!(router.query.locality || router.query.city);
    if (router.query.view === 'map') setView('map');

    let qListingType = router.query.listingType;
    if (qListingType === 'buy') qListingType = 'sale';
    let qSort = router.query.sort;
    if (qSort === '-createdAt') qSort = 'newest';
    else if (qSort === 'price') qSort = 'price_asc';
    else if (qSort === '-price') qSort = 'price_desc';
    else if (qSort === '-views') qSort = 'views';
    let qPropertyType = router.query.propertyType || router.query.type || '';
    if (qPropertyType === 'residential') qPropertyType = '';
    else if (qPropertyType === 'land') qPropertyType = 'plot';
    else if (qPropertyType === 'builder_floor' || qPropertyType === 'builder-floor' || qPropertyType === 'builderfloor') qPropertyType = 'builder_floor';

    let qLocality = router.query.locality ? String(router.query.locality).trim() : '';
    let qCity = router.query.city ? String(router.query.city).trim() : '';
    if (!qLocality && qCity) {
      if (qCity.toLowerCase() === CITY.toLowerCase()) {
        qLocality = '';
      } else {
        qLocality = qCity;
      }
    }

    const initialListingType = qListingType || (hasLocality ? '' : (filters.listingType || 'sale'));
    let initialPossession = initialListingType === 'rent' ? '' : (router.query.possessionStatus || '');
    if (router.query.tab === 'new_projects' || router.query.tab === 'projects' || router.query.newProjects === 'true') {
      initialPossession = 'new_projects';
    }

    const initialFilters = {
      ...filters,
      listingType: initialListingType,
      propertyType: qPropertyType,
      locality: qLocality,
      sort: qSort || filters.sort || 'views',
      search: router.query.search || '',
      isVerified: router.query.isVerified !== undefined ? router.query.isVerified : '',
      furnishing: router.query.furnishing || '',
      possessionStatus: initialPossession,
      bedrooms: router.query.bedrooms || '',
      bathrooms: router.query.bathrooms || '',
      minAreaSqFt: router.query.minAreaSqFt || '',
      maxAreaSqFt: router.query.maxAreaSqFt || '',
      minPrice: router.query.minPrice || '',
      maxPrice: router.query.maxPrice || '',
      city: qCity || '',
      page: 1,
    };
    setFilters(initialFilters);
    setReady(true);
    fetchProperties(initialFilters);
  }, [router.isReady, router.query]);

  useEffect(() => {
    searchAPI.getFrequent().then(res => setFrequentSearches(res.data?.data)).catch(console.error);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!hasMountedSortPageRef.current) {
      hasMountedSortPageRef.current = true;
      return;
    }
    fetchProperties();
  }, [ready, filters.page, filters.sort]);

  const fetchProperties = async (currentFilters = filters, currentPolygon = polygonPoints) => {
    setLoading(true);
    try {
      const { sort, page, city, ...rest } = { ...currentFilters };

      // Map verified filter from reraApproved or isVerified
      if (rest.reraApproved || rest.isVerified === 'true' || rest.isVerified === true) {
        rest.isVerified = true;
      } else if (rest.isVerified === 'false' || rest.isVerified === false) {
        rest.isVerified = false;
      }
      delete rest.reraApproved;

      // Map furnishing from furnishingStatus if not already defined
      if (rest.furnishingStatus && !rest.furnishing) {
        rest.furnishing = rest.furnishingStatus.toLowerCase();
      }
      if (rest.furnishing) {
        rest.furnishing = rest.furnishing.toLowerCase();
      }
      delete rest.furnishingStatus;

      // Map bedrooms from bhkType if not already defined
      if (rest.bhkType && !rest.bedrooms) {
        if (rest.bhkType.includes('1')) rest.bedrooms = 1;
        else if (rest.bhkType.includes('2')) rest.bedrooms = 2;
        else if (rest.bhkType.includes('3+')) rest.bedrooms = 4;
        else if (rest.bhkType.includes('3')) rest.bedrooms = 3;
      }
      delete rest.bhkType;

      // Strip non-backend schema keys
      delete rest.saleType;
      delete rest.propertyAge;
      delete rest.amenities;

      // Never filter rent by possessionStatus / New Homes
      if (rest.listingType === 'rent') {
        delete rest.possessionStatus;
      }

      // Handle area filters
      if (rest.minAreaSqFt !== undefined && rest.minAreaSqFt !== '') {
        const minArea = Number(rest.minAreaSqFt);
        if (minArea > 0) rest.minAreaSqFt = minArea;
        else delete rest.minAreaSqFt;
      }
      if (rest.maxAreaSqFt !== undefined && rest.maxAreaSqFt !== '') {
        const maxArea = Number(rest.maxAreaSqFt);
        if (maxArea < 10000 && maxArea > 0) rest.maxAreaSqFt = maxArea;
        else delete rest.maxAreaSqFt;
      }

      let searchParam = rest.search ? String(rest.search).trim() : undefined;
      let localityParam = rest.locality ? String(rest.locality).trim() : undefined;
      let cityParam = city ? String(city).trim() : undefined;

      // If locality was set to platform city name (Hyderabad), map to city
      if (localityParam && localityParam.toLowerCase() === CITY.toLowerCase()) {
        cityParam = CITY;
        localityParam = undefined;
      }

      // If search text is the city name, map to city
      if (searchParam && searchParam.toLowerCase() === CITY.toLowerCase()) {
        cityParam = CITY;
        searchParam = undefined;
      }

      // If search text matches locality, remove redundant search
      if (searchParam && localityParam && searchParam.toLowerCase() === localityParam.toLowerCase()) {
        searchParam = undefined;
      }

      // If search text matches one of the HYDERABAD_LOCALITIES, map it to locality
      if (searchParam && !localityParam) {
        const matchedLoc = HYDERABAD_LOCALITIES.find(
          (loc) => loc.toLowerCase() === searchParam.toLowerCase()
        );
        if (matchedLoc) {
          localityParam = matchedLoc;
          searchParam = undefined;
        }
      }

      // If propertyType is already explicitly filtered and search text is purely a popular category label (e.g. "Apartments in Hyderabad", "Luxury Villas"), clear searchParam so it doesn't overly restrict property title matching
      if (rest.propertyType && searchParam) {
        const lowerSearch = searchParam.toLowerCase();
        if (
          lowerSearch.includes('apartment') ||
          lowerSearch.includes('villa') ||
          lowerSearch.includes('builder floor') ||
          lowerSearch.includes('plot') ||
          lowerSearch.includes('commercial')
        ) {
          searchParam = undefined;
        }
      }

      const queryCity = cityParam || (localityParam ? CITY : undefined);
      const params = Object.fromEntries(
        Object.entries({
          ...rest,
          locality: localityParam,
          search: searchParam,
          city: queryCity,
          sort,
          page,
        }).filter(([_, v]) => v !== undefined && v !== null && v !== '')
      );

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

  const handleFilter = (e, override = null) => {
    if (e && e.preventDefault) e.preventDefault();
    const activeFilters = override || filters;
    if (activeFilters.minPrice !== '' && Number(activeFilters.minPrice) < 0) {
      toast.error('Min price cannot be negative.');
      return;
    }
    if (activeFilters.maxPrice !== '' && Number(activeFilters.maxPrice) < 0) {
      toast.error('Max price cannot be negative.');
      return;
    }
    if (activeFilters.minPrice !== '' && activeFilters.maxPrice !== '' && Number(activeFilters.maxPrice) < Number(activeFilters.minPrice)) {
      toast.error('Max price must be greater than or equal to Min price.');
      return;
    }
    const newFilters = { ...activeFilters, page: 1 };
    setFilters(newFilters);

    // Sync router query with search and filters
    const nextQuery = { ...router.query };
    ['search', 'locality', 'propertyType', 'listingType'].forEach((k) => {
      if (newFilters[k]) {
        nextQuery[k] = newFilters[k];
      } else {
        delete nextQuery[k];
      }
    });
    delete nextQuery.page;
    lastQueriedRef.current = JSON.stringify(nextQuery);
    router.replace(
      { pathname: router.pathname, query: nextQuery },
      undefined,
      { shallow: true }
    );

    fetchProperties(newFilters);
  };

  const handleTabClick = (updates) => {
    const newFilters = { ...filters, ...updates, page: 1 };
    setFilters(newFilters);

    const nextQuery = { ...router.query };
    Object.entries(updates).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        nextQuery[key] = val;
      } else {
        delete nextQuery[key];
      }
    });

    if (!newFilters.propertyType) {
      delete nextQuery.propertyType;
      delete nextQuery.type;
    }
    if (newFilters.listingType) {
      nextQuery.listingType = newFilters.listingType;
    }
    delete nextQuery.page;

    lastQueriedRef.current = JSON.stringify(nextQuery);

    router.replace(
      { pathname: router.pathname, query: nextQuery },
      undefined,
      { shallow: true }
    );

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
    if (filters.propertyType === 'builder_floor') {
      return { 
        title: isRent ? 'Builder Floors for Rent' : 'Builder Floors for Sale', 
        subtitle: 'Browse exclusive independent builder floors with dedicated parking and private access.' 
      };
    }
    if (filters.propertyType === 'commercial') {
      return { 
        title: isRent ? 'Commercial Properties for Rent' : 'Commercial Properties for Sale', 
        subtitle: 'Find top commercial spaces, offices, and retail locations for your business.' 
      };
    }
    if (filters.propertyType === 'land' || filters.propertyType === 'plot' || filters.propertyType === 'plot_land') {
      return { 
        title: 'Plots & Land', 
        subtitle: 'Find the perfect plot to build your dream home or for secure investment.' 
      };
    }
    if (!isRent && (filters.possessionStatus === 'new_projects' || filters.possessionStatus === 'under_construction')) {
      return { 
        title: 'New Projects & Developments', 
        subtitle: 'Explore newly launched gated communities, luxury projects, and high-growth developments.' 
      };
    }
    if (!isRent && filters.possessionStatus === 'ready_to_move') {
      return { 
        title: 'New Homes', 
        subtitle: 'Discover newly built, ready-to-move homes with modern amenities.' 
      };
    }
    if (isRent) {
      return { 
        title: 'Properties for Rent', 
        subtitle: 'Find rental housing, apartments, villas, and independent floors that suit you.' 
      };
    }
    return { 
      title: 'Properties for Sale', 
      subtitle: 'Fulfill your dream home, step in the achievement of the city center and luxury housing to the fullest.' 
    };
  };
  const heroData = getHeroText();
  const searchLoc = filters.locality || filters.city || '';
  const actionText = isRent ? 'For Rent' : 'For Sale';
  const heading = searchLoc ? `${searchLoc} Real Estate & Homes ${actionText}` : `Real Estate & Homes ${actionText}`;

  return (
    <>
      <Head>
        <title>{`${isRent ? 'Properties for Rent' : 'Properties for Sale'} · Realto`}</title>
      </Head>

      {view === 'map' || view === 'split' || view === 'fullmap' ? (
        <div className="flex flex-col h-[calc(100vh-100px)] overflow-hidden bg-slate-50 dark:bg-[#14223A]">
          <MapFiltersSubheader 
            filters={filters} setFilters={setFilters} handleFilter={handleFilter} 
            activeMapDropdown={activeMapDropdown} setActiveMapDropdown={setActiveMapDropdown} 
            handleSaveSearch={handleSaveSearch} 
          />
          <div className="flex flex-1 overflow-hidden relative">
            <div className={`relative h-full transition-all duration-300 ${view === 'split' ? 'w-1/2' : 'w-full'}`}>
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
              <div className="absolute top-4 left-4 z-[400] flex items-center border border-slate-200 dark:border-white/5 rounded-full bg-white dark:bg-[#14223A] overflow-hidden shadow-md p-0.5">
                <button
                  onClick={() => changeView('grid')}
                  title="Grid View"
                  className="px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-bold transition-colors text-slate-600 dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Grid
                </button>
                <button
                  onClick={() => changeView('map')}
                  title="Full Map View"
                  className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-bold transition-colors ${view !== 'split' ? 'bg-[#1D293D] text-white' : 'text-slate-600 dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                >
                  Map
                </button>
                <button
                  onClick={() => changeView('split')}
                  title="Split View"
                  className={`px-3 py-1.5 rounded-full flex items-center gap-1.5 text-xs font-bold transition-colors ${view === 'split' ? 'bg-[#1D293D] text-white' : 'text-slate-600 dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                >
                  Split
                </button>
              </div>
            </div>
            {view === 'split' && (
              <div className="w-1/2 overflow-y-auto p-6 bg-white dark:bg-[#14223A] custom-scrollbar border-l border-slate-200 dark:border-white/5 relative">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <h2 className="text-[20px] font-semibold text-[#2A2A33] dark:text-[#F5F7F6] leading-[24px] tracking-normal font-['Inter']">{heading}</h2>
                  <p className="text-[13px] font-semibold text-[#626A78] dark:text-[#B4BFBA] mt-1">{(pagination.total || properties.length || 0).toLocaleString('en-IN')} results</p>
                </div>
                <div className="flex gap-2 items-center shrink-0">
                  <div className="relative border border-slate-200 dark:border-white/5 rounded-full bg-white dark:bg-[#14223A] px-3 py-1.5 flex items-center gap-1 text-sm font-bold text-[#4B566B]">
                    <span className="text-slate-400 text-xs font-semibold">Sort:</span>
                    <select 
                      value={filters.sort} 
                      onChange={(e) => { const newFilters = { ...filters, sort: e.target.value, page: 1 }; setFilters(newFilters); fetchProperties(newFilters); }} 
                      className="appearance-none bg-transparent pr-5 text-xs md:text-sm font-bold text-[#1D293D] dark:text-[#F5F7F6] focus:outline-none cursor-pointer"
                    >
                      <option value="views">Homes for You</option>
                      <option value="newest">Newest First</option>
                      <option value="price_asc">Price: Low to High</option>
                      <option value="price_desc">Price: High to Low</option>
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-white dark:bg-[#14223A] rounded-[20px] overflow-hidden animate-pulse border border-slate-200 dark:border-white/5">
                      <div className="h-48 bg-slate-200 dark:bg-slate-700"></div>
                      <div className="p-4 space-y-3"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div></div>
                    </div>
                  ))}
                </div>
              ) : properties.length === 0 ? (
                <div className="text-center py-20 bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5">
                  <MapPin className="mx-auto text-slate-300 mb-4" size={48} />
                  <h3 className="text-lg font-bold text-[#1D293D] dark:text-[#F5F7F6]">No properties found</h3>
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
            )}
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
        <div className="w-full mx-auto px-4 lg:px-6 xl:px-8">
          <div className="w-full mb-6">
            <AdvertisementBlock placement="hero_banner" sponsoredType="banner" />
            {filters.locality && (
              <div className="mt-6">
                <AdvertisementBlock placement="locality_top" sponsoredType="banner" />
              </div>
            )}
          </div>

          {/* Quick Hub Links: AI Scoring, Auction, Agents, EMI, Compare & Sell */}
          <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">Quick Tools:</span>
            <Link href="/ai/valuation" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/10 hover:border-[#0E9B00] text-slate-700 dark:text-slate-200 transition-colors shrink-0 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#0E9B00]"></span>
              AI Scoring & Valuation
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
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-[#F5F7F6]">
                {(pagination.total || 0).toLocaleString('en-IN')} results <span className="text-slate-300 mx-1">|</span> <span className="font-medium text-slate-500 dark:text-[#B4BFBA]">{heading}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 dark:border-white/10 p-0.5 bg-slate-50 dark:bg-[#14223A]" role="group">
                <button onClick={() => changeView('grid')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-semibold transition ${view === 'grid' ? 'bg-[#0E9B00] text-white shadow-sm' : 'text-[#626A78] dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-800'}`}><Grid size={15} /> Grid</button>
                <button onClick={() => changeView('split')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-semibold transition ${view === 'split' ? 'bg-[#0E9B00] text-white shadow-sm' : 'text-[#626A78] dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-800'}`}><Grid size={15} /> Split</button>
                <button onClick={() => changeView('map')} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-semibold transition ${view === 'map' ? 'bg-[#0E9B00] text-white shadow-sm' : 'text-[#626A78] dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-800'}`}><Map size={15} /> Map</button>
              </div>
              <button onClick={() => setShowFilters(!showFilters)} className={`flex items-center gap-2 px-4 py-1.5 border rounded-lg text-sm font-bold transition-colors ${showFilters ? 'bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00] dark:bg-[#0E9B00]/15 dark:text-[#0FB500]' : 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#14223A] text-[#4B566B] dark:text-[#B4BFBA] hover:bg-slate-50 dark:hover:bg-slate-800'}`}><Filter size={16} /> Filters</button>
              <div className="relative border border-slate-200 dark:border-white/10 rounded-lg bg-white dark:bg-[#14223A]">
                <select value={filters.sort} onChange={(e) => { const newFilters = { ...filters, sort: e.target.value, page: 1 }; setFilters(newFilters); fetchProperties(newFilters); }} className="appearance-none pl-4 pr-9 py-1.5 bg-transparent text-sm font-bold text-[#4B566B] dark:text-[#F5F7F6] focus:outline-none cursor-pointer">
                  {filterOptions.sort.map((opt) => <option key={opt.value} value={opt.value} className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">{opt.label}</option>)}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Sticky Filter Card */}
            {showFilters && (
              <div className="w-full lg:w-[260px] shrink-0 lg:sticky top-6 self-start flex flex-col gap-6">
                <PropertyFiltersPanel filters={filters} setFilters={setFilters} handleFilter={handleFilter} showFilters={showFilters} />
              </div>
            )}

            {/* Property Grid */}
            <div className="flex-1 min-w-0 w-full">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-[#14223A] rounded-2xl overflow-hidden animate-pulse border border-slate-200 dark:border-white/5">
                  <div className="h-48 bg-slate-200 dark:bg-slate-700"></div>
                  <div className="p-4 space-y-3"><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div><div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div><div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div></div>
                </div>
              ))}
            </div>
          ) : properties.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5">
              <MapPin className="mx-auto text-slate-300 mb-4" size={48} />
              <h3 className="text-lg font-bold text-[#1D293D] dark:text-[#F5F7F6]">No properties found</h3>
              <p className="text-[#626A78] dark:text-[#B4BFBA] mt-1 text-sm">Try adjusting your filters or search in a different area</p>
              <button onClick={() => { setFilters({ ...filters, propertyType: '', locality: '', minPrice: '', maxPrice: '', bedrooms: '', furnishing: '', possessionStatus: '', isVerified: '' }); }} className="mt-4 px-6 py-2 border border-[#0E9B00] text-[#0E9B00] rounded-lg text-sm font-bold">Clear All Filters</button>
            </div>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6">
                <AdvertisementBlock 
                  placement="sponsored_feed" 
                  sponsoredType="property"
                  className="h-full min-h-[350px]" 
                  interval={4}
                  page={filters.page || 1}
                  items={properties}
                  renderItem={(property) => (
                    <PropertyCard
                      key={property._id}
                      property={{ ...property, area: property.area ?? property.size, approvalLabel: property.isVerified ? 'RERA' : undefined, listingType: filters.listingType }}
                      href={`/properties/${property.slug || property._id}`}
                      postedAgo={timeAgo(property.createdAt)}
                      saved={!!property.isSaved}
                      onToggleSave={handleToggleSave}
                    />
                  )}
                />
                <AdvertisementBlock placement="search_sidebar" className="h-full min-h-[350px]" sponsoredType="property" />
              </div>

              <div className="flex justify-center items-center gap-2 mt-12 mb-8">
                <button
                  onClick={() => { const f = { ...filters, page: Math.max(1, filters.page - 1) }; setFilters(f); fetchProperties(f); }}
                  disabled={filters.page === 1}
                  className="px-4 py-2 rounded-lg text-sm font-bold transition flex items-center justify-center bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed"
                >&lt;</button>
                {Array.from({ length: Math.max(1, Math.min(pagination.totalPages || 1, 10)) }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => { const f = { ...filters, page: i + 1 }; setFilters(f); fetchProperties(f); }}
                    className={`w-10 h-10 rounded-lg text-sm font-bold transition flex items-center justify-center ${filters.page === i + 1 ? 'bg-[#0E9B00] text-white' : 'bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00]'}`}
                  >{i + 1}</button>
                ))}
                <button
                  onClick={() => { const f = { ...filters, page: Math.min(pagination.totalPages || 1, filters.page + 1) }; setFilters(f); fetchProperties(f); }}
                  disabled={filters.page >= (pagination.totalPages || 1)}
                  className="px-4 py-2 rounded-lg text-sm font-bold transition flex items-center justify-center bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed"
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
      <AdvertisementBlock placement="mobile_interstitial" sponsoredType="banner" />
    </>
  );
}
