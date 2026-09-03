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
        {/* <div className="absolute top-24 left-4 pointer-events-auto flex flex-col gap-2 z-50">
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
        </div> */}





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
