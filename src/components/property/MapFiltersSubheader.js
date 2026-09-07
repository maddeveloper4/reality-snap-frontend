import React from 'react';
import { FiMapPin, FiChevronDown, FiFilter, FiCheck, FiX, FiSearch } from 'react-icons/fi';

const filterOptions = {
  possessionStatus: [{ value: 'ready_to_move', label: 'Ready to Move' }, { value: 'under_construction', label: 'Under Construction' }],
  furnishing: [{ value: 'furnished', label: 'Furnished' }, { value: 'fully-furnished', label: 'Fully Furnished' }, { value: 'semi-furnished', label: 'Semi Furnished' }, { value: 'unfurnished', label: 'Unfurnished' }],
};

export default function MapFiltersSubheader({
  filters,
  setFilters,
  handleFilter,
  activeMapDropdown,
  setActiveMapDropdown,
  handleSaveSearch
}) {
  return (
    <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 lg:px-6 py-2.5 flex items-center w-full z-[100] relative overflow-visible">
      {/* Left – Search */}
      <div className="flex items-center px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-full bg-white relative w-[220px] shrink-0">
        <input
          type="text"
          value={filters.search || filters.locality || ''}
          onChange={(e) => setFilters({ ...filters, search: e.target.value, locality: '' })}
          onKeyDown={(e) => { if (e.key === 'Enter') handleFilter(); }}
          placeholder="Search property, location..."
          className="w-full bg-transparent text-[13px] font-bold text-[#1D293D] focus:outline-none placeholder-slate-400 pr-12"
        />
        <div className="absolute right-3 flex items-center gap-2">
          {(filters.search || filters.locality) && (
            <button onClick={() => setFilters({ ...filters, search: '', locality: '' })} className="text-slate-700 hover:text-black flex items-center justify-center bg-slate-100 rounded-full p-0.5">
              <FiX size={12} strokeWidth={3} />
            </button>
          )}
          <FiSearch className="text-[#1D293D]" size={14} strokeWidth={3} />
        </div>
      </div>

      {/* Center – Filter pills */}
      <div className="flex items-center gap-2 flex-1 justify-center">
        {/* Buy/Rent */}
        <div className="relative">
          <button
            onClick={() => setActiveMapDropdown(activeMapDropdown === 'listingType' ? null : 'listingType')}
            className={`px-4 py-2 border rounded-full text-[13px] font-bold flex justify-between items-center transition-colors ${activeMapDropdown === 'listingType' ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-slate-200 dark:border-slate-700 bg-white text-[#1D293D] hover:bg-slate-50'}`}
          >
            {filters.listingType === 'rent' ? 'Rent' : filters.listingType === 'commercial' ? 'Commercial' : filters.listingType === 'pg' ? 'PG' : 'Buy'} <FiChevronDown className="ml-2 size-4 text-slate-400" />
          </button>

          {activeMapDropdown === 'listingType' && (
            <div className="absolute top-full left-0 mt-2 w-[220px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 p-5 z-[500]">
              <div className="space-y-4 mb-6">
                {[
                  { label: 'Buy', value: 'sale' },
                  { label: 'Rent', value: 'rent' },
                  { label: 'Commercial', value: 'commercial' },
                  { label: 'PG', value: 'pg' }
                ].map((lt, i) => (
                  <label key={i} className="flex items-center gap-3 cursor-pointer group" onClick={() => setFilters({ ...filters, listingType: lt.value })}>
                    <div className={`w-[18px] h-[18px] rounded-full flex items-center justify-center transition-colors border-[2px] ${filters.listingType === lt.value ? 'border-[#0E9B00]' : 'border-slate-300'}`}>
                      {filters.listingType === lt.value && <div className="w-[10px] h-[10px] rounded-full bg-[#0E9B00]"></div>}
                    </div>
                    <span className="text-[14px] text-[#1D293D] font-bold">{lt.label}</span>
                  </label>
                ))}
              </div>
              <button onClick={() => { setActiveMapDropdown(null); handleFilter(); }} className="w-full py-2.5 bg-[#0E9B00] text-white rounded-lg text-sm font-bold hover:bg-[#0F7715]">Apply</button>
            </div>
          )}
        </div>

        {/* Price */}
        <div className="relative">
          <button
            onClick={() => setActiveMapDropdown(activeMapDropdown === 'price' ? null : 'price')}
            className={`px-4 py-2 border rounded-full text-[13px] font-bold flex justify-between items-center transition-colors ${activeMapDropdown === 'price' || filters.minPrice || filters.maxPrice ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-slate-200 dark:border-slate-700 bg-white text-[#1D293D] hover:bg-slate-50'}`}
          >
            Price <FiChevronDown className="ml-2 size-4 text-slate-400" />
          </button>

          {activeMapDropdown === 'price' && (
            <div className="absolute top-full left-0 mt-2 w-[340px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 p-5 z-[500]">
              <div className="flex justify-between items-center mb-8">
                <span className="text-[14px] font-bold text-[#1D293D]">Price</span>
                <span className="text-[15px] font-bold text-[#1D293D]">
                  ₹{(Number(filters.minPrice || 0) / 100000).toFixed(1)} L - {Number(filters.maxPrice || 150000000) >= 150000000 ? '₹15.0 Cr+' : `₹${(Number(filters.maxPrice) / 10000000).toFixed(1)} Cr`}
                </span>
              </div>

              <div className="relative h-12 flex items-center justify-center mb-6 px-1">
                {/* Track Background */}
                <div className="absolute left-1 right-1 h-1 bg-[#E5E7EB] rounded-full"></div>
                
                {/* Track Fill */}
                <div 
                  className="absolute h-1 bg-[#2E3C8A] rounded-full"
                  style={{
                    left: `calc(0.25rem + ${((Number(filters.minPrice || 0)) / 150000000) * 100}%)`,
                    right: `calc(0.25rem + ${100 - ((Number(filters.maxPrice || 150000000)) / 150000000) * 100}%)`
                  }}
                ></div>
                
                {/* Inputs */}
                <input 
                  type="range" 
                  min="0" 
                  max="150000000" 
                  step="1000000"
                  value={filters.minPrice || 0} 
                  onChange={(e) => setFilters({...filters, minPrice: Math.min(Number(e.target.value), Number(filters.maxPrice || 150000000) - 1000000)})}
                  className="absolute left-1 right-1 h-1 w-[calc(100%-0.5rem)] appearance-none bg-transparent pointer-events-none z-20 custom-range-slider" 
                />
                <input 
                  type="range" 
                  min="0" 
                  max="150000000" 
                  step="1000000"
                  value={filters.maxPrice || 150000000} 
                  onChange={(e) => setFilters({...filters, maxPrice: Math.max(Number(e.target.value), Number(filters.minPrice || 0) + 1000000)})}
                  className="absolute left-1 right-1 h-1 w-[calc(100%-0.5rem)] appearance-none bg-transparent pointer-events-none z-30 custom-range-slider" 
                />

                {/* Custom Thumbs (overlay logic) */}
                <div 
                  className="absolute w-[22px] h-[22px] bg-[#2E3C8A] rounded-[4px] text-white flex items-center justify-center shadow-md pointer-events-none z-40 transform -translate-x-1/2"
                  style={{ left: `calc(0.25rem + ${((Number(filters.minPrice || 0)) / 150000000) * 100}%)` }}
                >
                  <span className="text-[10px] font-bold tracking-tighter ml-[1px]">&lt;&gt;</span>
                </div>
                
                <div 
                  className="absolute w-[22px] h-[22px] bg-[#2E3C8A] rounded-[4px] text-white flex items-center justify-center shadow-md pointer-events-none z-40 transform translate-x-1/2"
                  style={{ right: `calc(0.25rem + ${100 - ((Number(filters.maxPrice || 150000000)) / 150000000) * 100}%)` }}
                >
                  <span className="text-[10px] font-bold tracking-tighter ml-[1px]">&lt;&gt;</span>
                </div>
              </div>

              <style jsx>{`
                .custom-range-slider::-webkit-slider-thumb {
                  pointer-events: auto;
                  width: 22px;
                  height: 22px;
                  appearance: none;
                  background: transparent;
                  cursor: pointer;
                }
                .custom-range-slider::-moz-range-thumb {
                  pointer-events: auto;
                  width: 22px;
                  height: 22px;
                  appearance: none;
                  background: transparent;
                  border: none;
                  cursor: pointer;
                }
              `}</style>
              
              <button onClick={() => { setActiveMapDropdown(null); handleFilter(); }} className="w-full py-2.5 bg-[#0E9B00] text-white rounded-lg text-sm font-bold hover:bg-[#0F7715]">Apply</button>
            </div>
          )}
        </div>

        {/* Beds & baths */}
        <div className="relative">
          <button
            onClick={() => setActiveMapDropdown(activeMapDropdown === 'beds' ? null : 'beds')}
            className={`px-4 py-2 border rounded-full text-[13px] font-bold flex justify-between items-center transition-colors ${activeMapDropdown === 'beds' || filters.bedrooms || filters.bathrooms ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-slate-200 dark:border-slate-700 bg-white text-[#1D293D] hover:bg-slate-50'}`}
          >
            Beds & baths <FiChevronDown className="ml-2 size-4 text-slate-400" />
          </button>

          {activeMapDropdown === 'beds' && (
            <div className="absolute top-full left-0 mt-2 w-[340px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 p-5 z-[500]">
              
              <div className="mb-6">
                <label className="block text-[14px] font-bold text-[#1D293D] mb-4">Bedrooms</label>
                <div className="flex items-center gap-2">
                  {['1', '2', '3', '4', '5+'].map(b => (
                    <button 
                      key={b} 
                      onClick={() => setFilters({ ...filters, bedrooms: filters.bedrooms === b ? '' : b })}
                      className={`flex-1 py-2 px-1 rounded-2xl text-[12px] font-bold flex justify-center items-center gap-1.5 transition-colors ${filters.bedrooms === b ? 'bg-[#2E3C8A] text-white' : 'bg-[#F3F4F6] text-[#1D293D] hover:bg-[#e5e7eb]'}`}
                    >
                      {b}
                      <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${filters.bedrooms === b ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                        {filters.bedrooms === b ? <FiCheck size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-8">
                <label className="block text-[14px] font-bold text-[#1D293D] mb-4">Bathrooms</label>
                <div className="flex items-center gap-2">
                  {['1', '2', '3', '4', '5+'].map(b => (
                    <button 
                      key={b} 
                      onClick={() => setFilters({ ...filters, bathrooms: filters.bathrooms === b ? '' : b })}
                      className={`flex-1 py-2 px-1 rounded-2xl text-[12px] font-bold flex justify-center items-center gap-1.5 transition-colors ${filters.bathrooms === b ? 'bg-[#2E3C8A] text-white' : 'bg-[#F3F4F6] text-[#1D293D] hover:bg-[#e5e7eb]'}`}
                    >
                      {b}
                      <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${filters.bathrooms === b ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                        {filters.bathrooms === b ? <FiCheck size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={() => { setActiveMapDropdown(null); handleFilter(); }} className="w-full py-2.5 bg-[#0E9B00] text-white rounded-lg text-[13px] font-bold hover:bg-[#0F7715]">Apply</button>
            </div>
          )}
        </div>

        {/* Property Type */}
        <div className="relative">
          <button
            onClick={() => setActiveMapDropdown(activeMapDropdown === 'type' ? null : 'type')}
            className={`px-4 py-2 border rounded-full text-[13px] font-bold flex justify-between items-center transition-colors ${activeMapDropdown === 'type' || filters.propertyType ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-slate-200 dark:border-slate-700 bg-white text-[#1D293D] hover:bg-slate-50'}`}
          >
            Property type <FiChevronDown className="ml-2 size-4 text-slate-400" />
          </button>

          {activeMapDropdown === 'type' && (
            <div className="absolute top-full left-0 mt-2 w-[240px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 p-5 z-[500]">
              <div className="space-y-4 mb-6">
                {[
                  { label: 'House/Villa', value: 'villa' },
                  { label: 'Apartments', value: 'apartment' },
                  { label: 'Builder Floor', value: 'builder_floor' },
                  { label: 'Farm House', value: 'farm_house' },
                  { label: 'Studio', value: 'studio' },
                  { label: 'Plot', value: 'plot' },
                  { label: 'Land', value: 'land' }
                ].map((pt, i) => {
                  const isChecked = filters.propertyType === pt.value;
                  return (
                  <label key={i} className="flex items-center gap-3 cursor-pointer group" onClick={() => setFilters({ ...filters, propertyType: isChecked ? '' : pt.value })}>
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${isChecked ? 'text-[#0E9B00] bg-[#ECFCE6]' : 'bg-[#D1D5DB] text-slate-600'}`}>
                      {isChecked ? <FiCheck strokeWidth={3} className="size-3.5" /> : <span className="text-sm font-bold leading-none mb-[1px]">+</span>}
                    </div>
                    <span className="text-[14px] text-[#1D293D] font-bold">{pt.label}</span>
                  </label>
                )})}
              </div>
              <button onClick={() => { setActiveMapDropdown(null); handleFilter(); }} className="w-full py-2.5 bg-[#0E9B00] text-white rounded-lg text-[13px] font-bold hover:bg-[#0F7715]">Apply</button>
            </div>
          )}
        </div>

        {/* Sort */}
        <div className="relative">
          <button
            onClick={() => setActiveMapDropdown(activeMapDropdown === 'sort' ? null : 'sort')}
            className={`px-4 py-2 border rounded-full text-[13px] font-bold flex items-center gap-1.5 transition-colors ${activeMapDropdown === 'sort' || filters.sort ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-slate-200 dark:border-slate-700 bg-white text-[#1D293D] hover:bg-slate-50'}`}
          >
            {filters.sort === 'price_asc' ? 'Price ↑' : filters.sort === 'price_desc' ? 'Price ↓' : filters.sort === 'views' ? 'Popular' : 'Newest'} <FiChevronDown className="size-4 text-slate-400" />
          </button>

          {activeMapDropdown === 'sort' && (
            <div className="absolute top-full left-0 mt-2 w-[200px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 p-3 z-[500]">
              {[
                { label: 'Newest First', value: 'newest' },
                { label: 'Price: Low to High', value: 'price_asc' },
                { label: 'Price: High to Low', value: 'price_desc' },
                { label: 'Most Popular', value: 'views' },
              ].map((s) => (
                <button
                  key={s.value}
                  onClick={() => { setFilters({ ...filters, sort: s.value }); setActiveMapDropdown(null); handleFilter(); }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-[13px] font-bold transition-colors ${filters.sort === s.value ? 'bg-[#ECFCE6] text-[#0E9B00]' : 'text-[#1D293D] hover:bg-slate-50'}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Nearby Search */}
        <div className="relative">
          <button
            onClick={() => setActiveMapDropdown(activeMapDropdown === 'nearby' ? null : 'nearby')}
            className={`px-4 py-2 border rounded-full text-[13px] font-bold flex items-center gap-1.5 transition-colors ${activeMapDropdown === 'nearby' || filters.nearLat ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-slate-200 dark:border-slate-700 bg-white text-[#1D293D] hover:bg-slate-50'}`}
          >
            <FiMapPin size={13} /> {filters.nearLat ? `Nearby · ${filters.radiusKm || 5} km` : 'Nearby'} <FiChevronDown className="size-4 text-slate-400" />
          </button>

          {activeMapDropdown === 'nearby' && (
            <div className="absolute top-full left-0 mt-2 w-[280px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 p-5 z-[500]">
              <h4 className="text-[13px] font-extrabold text-[#1D293D] mb-1">Search Nearby</h4>
              <p className="text-[11px] text-slate-500 mb-4">Pin your location and find properties within a radius.</p>

              {/* Radius Selector */}
              <div className="mb-4">
                <label className="text-[11px] font-bold text-[#1D293D] uppercase tracking-wider mb-2 block">Radius</label>
                <div className="flex gap-2 flex-wrap">
                  {[1, 2, 5, 10, 20].map(km => (
                    <button
                      key={km}
                      onClick={() => setFilters({ ...filters, radiusKm: km })}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors ${(filters.radiusKm || 5) === km ? 'bg-[#0E9B00] text-white border-[#0E9B00]' : 'border-slate-200 text-[#1D293D] hover:border-[#0E9B00] hover:text-[#0E9B00]'}`}
                    >
                      {km} km
                    </button>
                  ))}
                </div>
              </div>

              {/* Use My Location button */}
              <button
                onClick={() => {
                  if (!navigator.geolocation) return;
                  navigator.geolocation.getCurrentPosition(
                    (pos) => {
                      const newFilters = { ...filters, nearLat: pos.coords.latitude, nearLng: pos.coords.longitude, radiusKm: filters.radiusKm || 5 };
                      setFilters(newFilters);
                      setActiveMapDropdown(null);
                      handleFilter();
                    },
                    () => alert('Location access denied. Please allow location access.')
                  );
                }}
                className="w-full py-2.5 bg-[#0E9B00] text-white rounded-lg text-[13px] font-bold hover:bg-[#0F7715] flex items-center justify-center gap-2 mb-2"
              >
                <FiMapPin size={14} /> Use My Location
              </button>

              {/* Clear nearby */}
              {filters.nearLat && (
                <button
                  onClick={() => { setFilters({ ...filters, nearLat: '', nearLng: '', radiusKm: '' }); setActiveMapDropdown(null); handleFilter(); }}
                  className="w-full py-2 border border-slate-200 text-slate-600 rounded-lg text-[12px] font-bold hover:bg-slate-50 flex items-center justify-center gap-1.5"
                >
                  <FiX size={12} /> Clear Nearby Filter
                </button>
              )}
            </div>
          )}
        </div>

      </div>{/* end center pills */}


      {/* Right – Save Search */}
      <button onClick={handleSaveSearch} className="shrink-0 ml-4 px-5 py-2 bg-[#0E9B00] text-white rounded-full text-sm font-bold hover:bg-[#0c8500] shadow-sm whitespace-nowrap">
        Save search
      </button>
    </div>
  );
}
