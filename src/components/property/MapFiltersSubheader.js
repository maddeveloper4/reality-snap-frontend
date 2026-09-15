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
    <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 lg:px-6 h-[60px] flex items-center justify-center gap-2.5 w-full z-[100] relative">
      {/* 1. Search Box (345.88px x 38px, 20px radius) */}
      <div className="flex items-center px-4 h-[38px] border border-[#E2E8F0] dark:border-slate-700 rounded-[20px] bg-white dark:bg-slate-800 relative w-[346px] shrink-0">
        <input
          type="text"
          value={filters.search || filters.locality || ''}
          onChange={(e) => setFilters({ ...filters, search: e.target.value, locality: '' })}
          onKeyDown={(e) => { if (e.key === 'Enter') handleFilter(); }}
          placeholder="Santa Monica CA"
          className="w-full bg-transparent text-[13px] font-semibold text-[#1D293D] dark:text-white focus:outline-none placeholder-slate-400 pr-12"
        />
        <div className="absolute right-3 flex items-center gap-2">
          {(filters.search || filters.locality) && (
            <button onClick={() => setFilters({ ...filters, search: '', locality: '' })} className="text-slate-500 hover:text-black flex items-center justify-center bg-slate-100 dark:bg-slate-700 rounded-full p-0.5">
              <FiX size={12} strokeWidth={2.5} />
            </button>
          )}
          <FiSearch className="text-[#1D293D] dark:text-slate-300" size={14} strokeWidth={2.5} />
        </div>
      </div>

      {/* 2. Buy/Rent Pill */}
      <div className="relative shrink-0">
        <button
          onClick={() => setActiveMapDropdown(activeMapDropdown === 'listingType' ? null : 'listingType')}
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center transition-colors ${activeMapDropdown === 'listingType' ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#1D293D] dark:text-white hover:bg-slate-50'}`}
        >
          {filters.listingType === 'rent' ? 'Rent' : filters.listingType === 'commercial' ? 'Commercial' : filters.listingType === 'pg' ? 'PG' : 'Buy'} <FiChevronDown className="ml-1.5 size-4 text-slate-400" />
        </button>

        {activeMapDropdown === 'listingType' && (
          <div className="absolute top-full left-0 mt-2 w-[281px] bg-white dark:bg-slate-900 rounded-[12px] shadow-[0_15px_30px_rgba(0,0,0,0.12)] border border-slate-100 dark:border-slate-800 p-[20px] z-[500] flex flex-col gap-[26px]">
            <div className="flex flex-col gap-[16px]">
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
                  <span className="text-[14px] text-[#1D293D] dark:text-white font-medium">{lt.label}</span>
                </label>
              ))}
            </div>
            <button onClick={() => { setActiveMapDropdown(null); handleFilter(); }} className="w-full py-[10px] bg-[#0E9B00] text-white rounded-[8px] text-[14px] font-bold hover:bg-[#0c8500] transition-colors">
              Apply
            </button>
          </div>
        )}
      </div>

      {/* 3. Price Pill */}
      <div className="relative shrink-0">
        <button
          onClick={() => setActiveMapDropdown(activeMapDropdown === 'price' ? null : 'price')}
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center transition-colors ${activeMapDropdown === 'price' || filters.minPrice || filters.maxPrice ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#1D293D] dark:text-white hover:bg-slate-50'}`}
        >
          Price <FiChevronDown className="ml-1.5 size-4 text-slate-400" />
        </button>

        {activeMapDropdown === 'price' && (
          <div className="absolute top-full left-0 mt-2 w-[340px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 p-5 z-[500]">
            <div className="flex justify-between items-center mb-8">
              <span className="text-[14px] font-bold text-[#1D293D]">Price</span>
              <span className="text-[15px] font-bold text-[#1D293D]">
                ₹{(Number(filters.minPrice || 0) / 100000).toFixed(1)} L - {Number(filters.maxPrice || 150000000) >= 150000000 ? '₹15.0 Cr+' : `₹${(Number(filters.maxPrice) / 10000000).toFixed(1)} Cr`}
              </span>
            </div>

            <div className="relative h-10 flex items-center justify-center mb-6 px-2">
              {/* Background grey line */}
              <div className="absolute left-2 right-2 h-[3px] bg-[#E5E7EB] rounded-full"></div>
              {/* Active blue line */}
              <div 
                className="absolute h-[3px] bg-[#1E2B5B] rounded-full"
                style={{
                  left: `calc(0.5rem + ${((Number(filters.minPrice || 0)) / 150000000) * 100}%)`,
                  right: `calc(0.5rem + ${100 - ((Number(filters.maxPrice || 150000000)) / 150000000) * 100}%)`
                }}
              ></div>
              
              <input 
                type="range" 
                min="0" 
                max="150000000" 
                step="1000000"
                value={filters.minPrice || 0} 
                onChange={(e) => setFilters({...filters, minPrice: Math.min(Number(e.target.value), Number(filters.maxPrice || 150000000) - 1000000)})}
                className={`absolute left-2 right-2 h-6 w-[calc(100%-1rem)] appearance-none bg-transparent cursor-pointer pointer-events-none ${Number(filters.minPrice || 0) > 140000000 ? 'z-50' : 'z-40'} custom-range-slider`} 
              />
              <input 
                type="range" 
                min="0" 
                max="150000000" 
                step="1000000"
                value={filters.maxPrice || 150000000} 
                onChange={(e) => setFilters({...filters, maxPrice: Math.max(Number(e.target.value), Number(filters.minPrice || 0) + 1000000)})}
                className={`absolute left-2 right-2 h-6 w-[calc(100%-1rem)] appearance-none bg-transparent cursor-pointer pointer-events-none ${Number(filters.minPrice || 0) > 140000000 ? 'z-40' : 'z-30'} custom-range-slider`} 
              />

              {/* Min price handle */}
              <div 
                className="absolute w-[24px] h-[24px] bg-[#1E2B5B] rounded-full text-white flex items-center justify-center shadow-lg border-2 border-white pointer-events-none z-10 transform -translate-x-1/2"
                style={{ left: `calc(0.5rem + ${((Number(filters.minPrice || 0)) / 150000000) * 100}%)` }}
              >
                <span className="text-[10px] font-bold tracking-tighter">&lt;&gt;</span>
              </div>
              
              {/* Max price handle */}
              <div 
                className="absolute w-[24px] h-[24px] bg-[#1E2B5B] rounded-full text-white flex items-center justify-center shadow-lg border-2 border-white pointer-events-none z-10 transform translate-x-1/2"
                style={{ right: `calc(0.5rem + ${100 - ((Number(filters.maxPrice || 150000000)) / 150000000) * 100}%)` }}
              >
                <span className="text-[10px] font-bold tracking-tighter">&lt;&gt;</span>
              </div>
            </div>

            <button onClick={() => { setActiveMapDropdown(null); handleFilter(); }} className="w-full py-[10px] bg-[#00A600] hover:bg-[#008f00] text-white rounded-[10px] text-[14px] font-bold transition-colors">
              Apply
            </button>
          </div>
        )}
      </div>

      {/* 4. Beds & Baths Pill */}
      <div className="relative shrink-0">
        <button
          onClick={() => setActiveMapDropdown(activeMapDropdown === 'beds' ? null : 'beds')}
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center transition-colors ${activeMapDropdown === 'beds' || filters.bedrooms || filters.bathrooms ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#1D293D] dark:text-white hover:bg-slate-50'}`}
        >
          Beds & baths <FiChevronDown className="ml-1.5 size-4 text-slate-400" />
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

      {/* 5. Property Type Pill */}
      <div className="relative shrink-0">
        <button
          onClick={() => setActiveMapDropdown(activeMapDropdown === 'type' ? null : 'type')}
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center transition-colors ${activeMapDropdown === 'type' || filters.propertyType ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#1D293D] dark:text-white hover:bg-slate-50'}`}
        >
          Property type <FiChevronDown className="ml-1.5 size-4 text-slate-400" />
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

      {/* 6. Filters Pill */}
      <div className="relative shrink-0">
        <button
          onClick={() => setActiveMapDropdown(activeMapDropdown === 'allFilters' ? null : 'allFilters')}
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center gap-2 transition-colors ${activeMapDropdown === 'allFilters' || filters.possessionStatus || filters.furnishing || filters.isVerified ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#1D293D] dark:text-white hover:bg-slate-50'}`}
        >
          <FiFilter className="size-3.5 text-[#1D293D] dark:text-slate-300" /> Filters <FiChevronDown className="size-4 text-slate-400" />
        </button>

        {activeMapDropdown === 'allFilters' && (
          <div className="absolute top-full right-0 mt-2 w-[300px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 p-5 z-[500]">
            <h4 className="text-sm font-bold text-[#1D293D] mb-4">All Filters</h4>
            
            <div className="mb-4">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Possession Status</label>
              <div className="flex gap-2">
                {[
                  { label: 'Ready to Move', value: 'ready_to_move' },
                  { label: 'Under Construction', value: 'under_construction' }
                ].map(ps => (
                  <button
                    key={ps.value}
                    onClick={() => setFilters({ ...filters, possessionStatus: filters.possessionStatus === ps.value ? '' : ps.value })}
                    className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold border transition-colors ${filters.possessionStatus === ps.value ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-slate-200 text-[#1D293D]'}`}
                  >
                    {ps.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Furnishing</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Furnished', value: 'furnished' },
                  { label: 'Semi-Furnished', value: 'semi-furnished' },
                  { label: 'Unfurnished', value: 'unfurnished' }
                ].map(f => (
                  <button
                    key={f.value}
                    onClick={() => setFilters({ ...filters, furnishing: filters.furnishing === f.value ? '' : f.value })}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold border text-center transition-colors ${filters.furnishing === f.value ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-slate-200 text-[#1D293D]'}`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={() => { setActiveMapDropdown(null); handleFilter(); }} className="w-full py-2.5 bg-[#0E9B00] text-white rounded-lg text-sm font-bold hover:bg-[#0F7715]">Apply Filters</button>
          </div>
        )}
      </div>

      {/* 7. Save Search Button */}
      <button onClick={handleSaveSearch} className="h-[38px] shrink-0 px-5 bg-[#0E9B00] text-white rounded-[20px] text-[13px] font-bold hover:bg-[#0c8500] transition-colors shadow-sm whitespace-nowrap flex items-center justify-center">
        Save search
      </button>
    </div>
  );
}
