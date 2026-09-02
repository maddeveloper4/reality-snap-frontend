import React from 'react';
import dynamic from 'next/dynamic';
import { FiMapPin, FiX, FiChevronDown, FiCheck, FiFilter, FiSearch, FiList } from 'react-icons/fi';

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center bg-ink-50 dark:bg-ink-900 animate-pulse">
      <span className="text-sm text-ink-400">Loading map…</span>
    </div>
  ),
});

const filterOptions = {
  possessionStatus: [{ value: 'ready_to_move', label: 'Ready to Move' }, { value: 'under_construction', label: 'Under Construction' }],
  furnishing: [{ value: 'furnished', label: 'Furnished' }, { value: 'fully-furnished', label: 'Fully Furnished' }, { value: 'semi-furnished', label: 'Semi Furnished' }, { value: 'unfurnished', label: 'Unfurnished' }],
};

export default function PropertyMapView({
  inline = false,
  mapPoints,
  isDrawingMode,
  setIsDrawingMode,
  polygonPoints,
  setPolygonPoints,
  userLocation,
  setUserLocation,
  filters,
  setFilters,
  handleFilter,
  fetchProperties,
  activeMapDropdown,
  setActiveMapDropdown,
  nearbyPlacesLoading,
  nearbyPlaces,
  handleSaveSearch,
  changeView
}) {
  return (
    <div className={`${inline ? 'w-full h-full relative' : 'fixed inset-0 md:left-[80px] top-[72px]'} z-10 bg-slate-100 dark:bg-slate-800 flex`}>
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
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-slate-900/95 px-6 py-4 rounded-xl shadow-lg text-center text-sm font-bold text-slate-500 dark:text-slate-400 z-[400]">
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
            className={`px-4 py-2.5 rounded-xl shadow-lg border text-sm font-bold transition-colors ${isDrawingMode ? 'bg-[#0E9B00] text-white border-[#0E9B00]' : 'bg-white dark:bg-slate-900 text-[#1D293D] border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:bg-slate-800/50'}`}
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
              className="px-4 py-2.5 bg-white dark:bg-slate-900 text-red-600 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg hover:bg-slate-50 dark:bg-slate-800/50 text-sm font-bold"
            >
              Clear Area
            </button>
          )}
        </div>

        {/* Top Controls Overlay (Search & Filters) */}
        <div className="absolute top-4 left-4 right-4 pointer-events-none flex justify-center z-50">
          <div className="bg-white dark:bg-slate-900 rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.1)] border border-slate-100 dark:border-slate-800/50 p-2 flex flex-col md:flex-row gap-2 max-w-[1100px] w-full pointer-events-auto">

            <div className="flex-[1.5] flex items-center px-4 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-800/50 relative">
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
                <button onClick={() => setFilters({ ...filters, search: '', locality: '' })} className="absolute right-4 text-slate-400 hover:text-slate-600 dark:text-slate-400"><FiX size={16} /></button>
              )}
            </div>

            <div className="w-[100px] relative border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-800/50">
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

            <div className="w-[100px] relative border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-800/50">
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
                className={`w-[130px] h-full px-3 py-2.5 border rounded-lg text-xs font-bold flex justify-between items-center transition-colors ${activeMapDropdown === 'beds' ? 'bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00]' : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[#1D293D] hover:bg-slate-100 dark:bg-slate-800'}`}
              >
                Beds & baths <FiChevronDown className="size-3 text-slate-400" />
              </button>

              {activeMapDropdown === 'beds' && (
                <div className="absolute top-full left-0 mt-2 w-[280px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800/50 p-5 z-[500]">
                  <div className="mb-5">
                    <label className="block text-sm font-bold text-[#1D293D] mb-3">Bedrooms</label>
                    <div className="flex items-center gap-2">
                      <button className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 hover:bg-slate-50 dark:bg-slate-800/50">-</button>
                      <div className="flex-1 flex gap-1">
                        {['Any', '1', '2', '3', '4', '5+'].map(b => (
                          <button key={b} className={`flex-1 py-1.5 rounded-full text-xs font-bold ${b === '3' ? 'bg-[#1D293D] text-white' : 'bg-slate-50 dark:bg-slate-800/50 text-[#626A78] hover:bg-slate-100 dark:bg-slate-800'}`}>{b}</button>
                        ))}
                      </div>
                      <button className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 hover:bg-slate-50 dark:bg-slate-800/50">+</button>
                    </div>
                  </div>
                  <div className="mb-6">
                    <label className="block text-sm font-bold text-[#1D293D] mb-3">Bathrooms</label>
                    <div className="flex items-center gap-2">
                      <button className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 hover:bg-slate-50 dark:bg-slate-800/50">-</button>
                      <div className="flex-1 flex gap-1">
                        {['Any', '1', '2', '3', '4', '5+'].map(b => (
                          <button key={b} className={`flex-1 py-1.5 rounded-full text-xs font-bold ${b === '2' ? 'bg-[#1D293D] text-white' : 'bg-slate-50 dark:bg-slate-800/50 text-[#626A78] hover:bg-slate-100 dark:bg-slate-800'}`}>{b}</button>
                        ))}
                      </div>
                      <button className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 hover:bg-slate-50 dark:bg-slate-800/50">+</button>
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
                className={`w-[130px] h-full px-3 py-2.5 border rounded-lg text-xs font-bold flex justify-between items-center transition-colors ${activeMapDropdown === 'type' ? 'bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00]' : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-[#1D293D] hover:bg-slate-100 dark:bg-slate-800'}`}
              >
                Property type <FiChevronDown className="size-3 text-slate-400" />
              </button>

              {activeMapDropdown === 'type' && (
                <div className="absolute top-full left-0 mt-2 w-[220px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800/50 p-5 z-[500]">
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
                        <div className={`w-4 h-4 rounded-sm border flex items-center justify-center ${pt.checked ? 'bg-[#0E9B00] border-[#0E9B00]' : 'border-slate-300 dark:border-slate-700 group-hover:border-[#0E9B00]'}`}>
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
                className={`px-4 py-2.5 border rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${activeMapDropdown === 'more' ? 'bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00]' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[#1D293D] hover:bg-slate-50 dark:bg-slate-800/50'}`}
              >
                <FiFilter size={14} /> 3 Filters
              </button>

              {activeMapDropdown === 'more' && (
                <div className="absolute top-full right-0 mt-2 w-[380px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800/50 p-6 z-[500] max-h-[70vh] overflow-y-auto custom-scrollbar">
                  <div className="space-y-6 mb-8">
                    <div>
                      <label className="block text-xs font-bold text-[#1D293D] mb-3">Sale Type</label>
                      <div className="flex gap-2">
                        <button className="px-4 py-2 bg-[#1D293D] text-white rounded-full text-[11px] font-bold">New Properties</button>
                        <button className="px-4 py-2 bg-slate-50 dark:bg-slate-800/50 text-[#626A78] rounded-full text-[11px] font-bold border border-slate-100 dark:border-slate-800/50">Resale Properties</button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1D293D] mb-3">Possession</label>
                      <div className="flex flex-wrap gap-2">
                        {filterOptions.possessionStatus.map((status) => (
                          <button 
                            key={status.value} 
                            onClick={() => setFilters({ ...filters, possessionStatus: filters.possessionStatus === status.value ? '' : status.value })}
                            className={`px-3 py-1.5 rounded-full text-[11px] font-bold border ${filters.possessionStatus === status.value ? 'bg-[#1D293D] text-white border-[#1D293D]' : 'bg-slate-50 dark:bg-slate-800/50 text-[#626A78] border-slate-100 dark:border-slate-800/50'}`}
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
                          <button key={b} className={`flex-1 py-1.5 rounded-md text-[10px] font-bold border flex items-center justify-center gap-1 ${i === 0 ? 'bg-[#1D293D] text-white border-[#1D293D]' : 'bg-white dark:bg-slate-900 text-[#626A78] border-slate-200 dark:border-slate-800'}`}>
                            {i === 0 && <FiCheck size={10} />} {b}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1D293D] mb-3">Property Age</label>
                      <div className="grid grid-cols-3 gap-2">
                        <button className="py-2 bg-[#1D293D] text-white rounded-lg text-[10px] font-bold">Less than 1 year</button>
                        <button className="py-2 bg-slate-50 dark:bg-slate-800/50 text-[#626A78] rounded-lg text-[10px] font-bold border border-slate-100 dark:border-slate-800/50">Less than 3 years</button>
                        <button className="py-2 bg-slate-50 dark:bg-slate-800/50 text-[#626A78] rounded-lg text-[10px] font-bold border border-slate-100 dark:border-slate-800/50">Less than 5 years</button>
                        <button className="py-2 bg-slate-50 dark:bg-slate-800/50 text-[#626A78] rounded-lg text-[10px] font-bold border border-slate-100 dark:border-slate-800/50">Less than 10 years</button>
                        <button className="py-2 bg-slate-50 dark:bg-slate-800/50 text-[#626A78] rounded-lg text-[10px] font-bold border border-slate-100 dark:border-slate-800/50">More than 10 years</button>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <label className="block text-xs font-bold text-[#1D293D]">Square feet</label>
                        <span className="text-xs font-bold text-[#1D293D]">0 - 4500 sqft <FiChevronDown className="inline size-3" /></span>
                      </div>
                      <div className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full relative mt-4">
                        <div className="absolute left-0 right-[20%] top-0 bottom-0 bg-[#334155] rounded-full"></div>
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white dark:bg-slate-900 border-2 border-[#334155] rounded-full shadow cursor-grab"></div>
                        <div className="absolute right-[20%] top-1/2 -translate-y-1/2 w-4 h-4 bg-white dark:bg-slate-900 border-2 border-[#334155] rounded-full shadow cursor-grab translate-x-1/2"></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <label className="block text-xs font-bold text-[#1D293D]">Built-up Area</label>
                        <span className="text-xs font-bold text-[#1D293D]">600 - 3000 sqft <FiChevronDown className="inline size-3" /></span>
                      </div>
                      <div className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full relative mt-4">
                        <div className="absolute left-[10%] right-[30%] top-0 bottom-0 bg-[#334155] rounded-full"></div>
                        <div className="absolute left-[10%] top-1/2 -translate-y-1/2 w-4 h-4 bg-white dark:bg-slate-900 border-2 border-[#334155] rounded-full shadow cursor-grab -translate-x-1/2"></div>
                        <div className="absolute right-[30%] top-1/2 -translate-y-1/2 w-4 h-4 bg-white dark:bg-slate-900 border-2 border-[#334155] rounded-full shadow cursor-grab translate-x-1/2"></div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#1D293D] mb-3">Amenities</label>
                      <div className="flex flex-wrap gap-2">
                        {['Parking', 'Lift', 'Gas Pipeline', 'Gym', 'Gated Community', 'Swimming Pool', 'Security'].map((am, i) => (
                          <button key={am} className={`px-3 py-1.5 rounded-full text-[11px] font-bold border flex items-center gap-1 ${i === 0 ? 'bg-[#1D293D] text-white border-[#1D293D]' : 'bg-white dark:bg-slate-900 text-[#626A78] border-slate-200 dark:border-slate-800'}`}>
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
                            className={`px-4 py-2 rounded-full text-[11px] font-bold flex items-center gap-1 border ${filters.furnishing === furnish.value ? 'bg-[#1D293D] text-white border-[#1D293D]' : 'bg-white dark:bg-slate-900 text-[#626A78] border-slate-200 dark:border-slate-800'}`}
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
                        <button className="px-4 py-2 bg-white dark:bg-slate-900 text-[#626A78] rounded-full text-[11px] font-bold border border-slate-200 dark:border-slate-800">Owner</button>
                        <button className="px-4 py-2 bg-white dark:bg-slate-900 text-[#626A78] rounded-full text-[11px] font-bold border border-slate-200 dark:border-slate-800">Builder</button>
                        <button className="px-4 py-2 bg-white dark:bg-slate-900 text-[#626A78] rounded-full text-[11px] font-bold border border-slate-200 dark:border-slate-800">Agent</button>
                      </div>
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer group mt-2 border-t border-slate-100 dark:border-slate-800/50 pt-6" onClick={() => setFilters({ ...filters, isVerified: !filters.isVerified })}>
                      <div className={`w-8 h-4 rounded-full relative transition-colors ${filters.isVerified ? 'bg-[#0E9B00]' : 'bg-slate-300'}`}>
                        <div className={`absolute top-0.5 w-3 h-3 bg-white dark:bg-slate-900 rounded-full transition-all ${filters.isVerified ? 'right-1' : 'left-1'}`}></div>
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
        <div className="absolute top-24 right-4 pointer-events-auto bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800 w-[300px] overflow-hidden">
          <div className="p-4 border-b border-slate-100 dark:border-slate-800/50">
            <h3 className="font-bold text-[#1D293D] mb-3">Nearby Places</h3>
            <div className="flex items-center px-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-800/50 relative">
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
                  <li key={i} className="flex justify-between items-center py-2 px-3 hover:bg-slate-50 dark:bg-slate-800/50 rounded-lg cursor-pointer">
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
        {!inline && (
          <button onClick={() => changeView('grid')} className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-auto px-6 py-3 bg-[#1D293D] text-white rounded-full font-bold text-sm shadow-xl flex items-center gap-2 hover:bg-black transition-colors">
            <FiList size={16} /> Return to Grid View
          </button>
        )}
      </div>
    </div>
  );
}
