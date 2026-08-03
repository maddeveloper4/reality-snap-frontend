import { useState, useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { propertyAPI } from '@/services/api';
import { formatPrice, formatArea, timeAgo } from '@/utils/cn';
import { HYDERABAD_LOCALITIES, CITY } from '@/utils/locations';
import PropertyCard from '@/components/property/PropertyCard';
import { FiFilter, FiGrid, FiMap, FiMapPin, FiHeart, FiChevronDown, FiX, FiCheck, FiHome, FiLock, FiList } from 'react-icons/fi';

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
    listingType: 'buy',
    propertyType: '',
    locality: '',
    minPrice: '', maxPrice: '', bedrooms: '', furnishing: '',
    possessionStatus: '', isVerified: '', sort: '-createdAt', page: 1,
  });

  // Hydrate filters from the URL once the router is ready (deep links from the
  // homepage locality cards / search). City is always Hyderabad on this platform.
  useEffect(() => {
    if (!router.isReady) return;
    const hasLocality = !!(router.query.locality || router.query.city);
    // `?view=map` is what the navbar, side rail and homepage "map" entry points link to.
    if (router.query.view === 'map') setView('map');
    setFilters((f) => ({
      ...f,
      // A locality-only deep link (e.g. the homepage locality cards) shows ALL
      // listing types so rentals aren't hidden behind the default Buy tab.
      listingType: router.query.listingType || (hasLocality ? '' : f.listingType),
      propertyType: router.query.propertyType || f.propertyType,
      locality: router.query.locality || router.query.city || f.locality,
    }));
    setReady(true);
  }, [router.isReady]);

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

  const handleFilter = () => {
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

  // The API returns GeoJSON (`location.coordinates` = [lng, lat]) but the map
  // component wants `coords: {lat, lng}` — translate, and drop any listing
  // without usable coordinates so it doesn't land at (0,0).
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

  const heading = `Propert${pagination.total === 1 ? 'y' : 'ies'}${
    filters.listingType === 'rent' ? ' for Rent' : filters.listingType === 'buy' ? ' for Sale' : ''
  }${filters.locality ? ` in ${filters.locality}` : ' in Hyderabad'}`;

  return (
    <div className={view === 'map' ? 'max-w-[1440px] mx-auto px-4 py-6' : 'max-w-7xl mx-auto px-4 py-8'}>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          {/* Reference results line: "34174 results | Property in Hyderabad for Sale" */}
          <h1 className="text-xl md:text-2xl font-bold text-ink-900 dark:text-white">
            <span className="text-brand-600">{(pagination.total || 0).toLocaleString('en-IN')} results</span>
            <span className="mx-2 text-ink-200">|</span>
            {heading}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {/* Grid / Map view toggle */}
          <div className="inline-flex rounded-lg border border-ink-200 dark:border-white/15 p-0.5" role="group" aria-label="View mode">
            <button
              onClick={() => changeView('grid')}
              aria-pressed={view === 'grid'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition ${view === 'grid' ? 'bg-brand-500 text-white' : 'text-ink-600 dark:text-slate-300 hover:bg-ink-50 dark:hover:bg-white/5'}`}
            >
              <FiGrid size={15} /> Grid
            </button>
            <button
              onClick={() => changeView('map')}
              aria-pressed={view === 'map'}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition ${view === 'map' ? 'bg-brand-500 text-white' : 'text-ink-600 dark:text-slate-300 hover:bg-ink-50 dark:hover:bg-white/5'}`}
            >
              <FiMap size={15} /> Map
            </button>
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 px-4 py-2 border border-ink-200 dark:border-white/15 rounded-lg text-sm font-medium text-ink-700 dark:text-slate-300 hover:bg-ink-50 dark:hover:bg-white/5">
            <FiFilter size={16} /> Filters
          </button>
          <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value })} className="px-4 py-2 border border-ink-200 dark:border-white/15 rounded-lg text-sm bg-white dark:bg-slate-800 text-ink-700 dark:text-slate-300">
            {filterOptions.sort.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>
      </div>

      {/* Listing Type Tabs */}
      <div className="flex gap-2 mb-6">
        {['', 'buy', 'rent'].map((type) => (
          <button key={type || 'all'} onClick={() => setFilters({ ...filters, listingType: type, page: 1 })} className={`px-6 py-2 rounded-lg text-sm font-medium transition ${filters.listingType === type ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>
            {type === '' ? 'All' : type === 'buy' ? 'Buy' : 'Rent'}
          </button>
        ))}
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 mb-6 animate-slide-up">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Property Type</label>
              <select value={filters.propertyType} onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
                <option value="">All Types</option>
                {filterOptions.propertyType.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">City</label>
              <div className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 text-sm text-slate-500 flex items-center gap-2 cursor-not-allowed" title="This marketplace operates in Hyderabad only">
                <FiLock size={13} /> Hyderabad
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Locality</label>
              <select value={filters.locality} onChange={(e) => setFilters({ ...filters, locality: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
                <option value="">All Localities</option>
                {HYDERABAD_LOCALITIES.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Min Price</label>
              <input type="number" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} placeholder="Min" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Max Price</label>
              <input type="number" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} placeholder="Max" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Bedrooms</label>
              <select value={filters.bedrooms} onChange={(e) => setFilters({ ...filters, bedrooms: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
                <option value="">Any</option>
                {filterOptions.bedrooms.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Furnishing</label>
              <select value={filters.furnishing} onChange={(e) => setFilters({ ...filters, furnishing: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
                <option value="">Any</option>
                {filterOptions.furnishing.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Possession</label>
              <select value={filters.possessionStatus} onChange={(e) => setFilters({ ...filters, possessionStatus: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
                <option value="">Any</option>
                {filterOptions.possessionStatus.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
              </select>
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input type="checkbox" checked={filters.isVerified === 'true'} onChange={(e) => setFilters({ ...filters, isVerified: e.target.checked ? 'true' : '' })} className="rounded" />
                Verified Only
              </label>
            </div>
          </div>
          <div className="flex gap-2 mt-4">
            <button onClick={handleFilter} className="px-6 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">Apply Filters</button>
            <button onClick={() => { setFilters({ ...filters, propertyType: '', locality: '', minPrice: '', maxPrice: '', bedrooms: '', furnishing: '', possessionStatus: '', isVerified: '' }); }} className="px-6 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300">Clear</button>
          </div>
        </div>
      )}

      {/* Property Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden animate-pulse border border-slate-200 dark:border-slate-700">
              <div className="h-48 bg-slate-200 dark:bg-slate-700"></div>
              <div className="p-4 space-y-3">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
              </div>
            </div>
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="text-center py-20">
          <FiMapPin className="mx-auto text-slate-300 dark:text-slate-600 mb-4" size={48} />
          <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300">No properties found</h3>
          <p className="text-slate-500 mt-1">Try adjusting your filters or search in a different area</p>
        </div>
      ) : view === 'map' ? (
        /* MAP SEARCH — results list beside a sticky map (reference screens 2, 26-31).
           Below lg the two panes swap via a floating toggle instead of stacking. */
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
            <div className="relative lg:sticky lg:top-20 h-[65vh] lg:h-[calc(100vh-11rem)] rounded-2xl overflow-hidden border border-ink-100 dark:border-white/10 bg-ink-50 dark:bg-ink-900">
              <PropertyMap properties={mapPoints} />
              {mapPoints.length === 0 && (
                <div className="absolute inset-x-0 bottom-0 bg-white/95 dark:bg-ink-900/95 px-4 py-3 text-center text-sm text-ink-500 dark:text-slate-400">
                  None of these listings have map coordinates yet.
                </div>
              )}
            </div>
          </div>

          {/* Mobile pane toggle */}
          <button
            onClick={() => setMobileMap((v) => !v)}
            className="lg:hidden fixed bottom-20 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-2 rounded-full bg-ink-900 px-5 py-3 text-sm font-semibold text-white shadow-lift"
          >
            {mobileMap ? <><FiList size={16} /> Show list</> : <><FiMap size={16} /> Show map</>}
          </button>
        </div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <PropertyCard
                key={property._id}
                property={{ ...property, area: property.area ?? property.size, approvalLabel: property.isVerified ? 'RERA' : undefined }}
                href={`/properties/${property.slug || property._id}`}
                postedAgo={timeAgo(property.createdAt)}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: Math.min(pagination.pages, 10) }, (_, i) => (
                <button key={i} onClick={() => setFilters({ ...filters, page: i + 1 })} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${filters.page === i + 1 ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'}`}>
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
