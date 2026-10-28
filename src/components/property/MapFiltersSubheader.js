import { MapPin, ChevronDown, Filter, Check, X, Search } from 'lucide-react';
import React from 'react';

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
    <div className="bg-white dark:bg-[#14223A] border-b border-slate-200 dark:border-white/5 px-4 lg:px-6 h-[60px] flex items-center justify-center gap-2.5 w-full z-[100] relative">
      {/* 1. Search Box (345.88px x 38px, 20px radius) */}
      <div className="flex items-center px-4 h-[38px] border border-[#E2E8F0] dark:border-white/5 rounded-[20px] bg-white dark:bg-[#14223A] relative w-[346px] shrink-0">
        <input
          type="text"
          value={filters.search || filters.locality || ''}
          onChange={(e) => setFilters({ ...filters, search: e.target.value, locality: '' })}
          onKeyDown={(e) => { if (e.key === 'Enter') handleFilter(); }}
          placeholder="Search by location, landmark..."
          className="w-full bg-transparent text-[13px] font-semibold text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] focus:outline-none placeholder-slate-400 pr-12"
        />
        <div className="absolute right-3 flex items-center gap-2">
          {(filters.search || filters.locality) && (
            <button onClick={() => setFilters({ ...filters, search: '', locality: '' })} className="text-slate-500 hover:text-black flex items-center justify-center bg-slate-100 dark:bg-slate-700 rounded-full p-0.5">
              <X size={12} strokeWidth={2.5} />
            </button>
          )}
          <Search className="text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#B4BFBA]" size={14} strokeWidth={2.5} />
        </div>
      </div>

      {/* 2. Buy/Rent Pill */}
      <div className="relative shrink-0">
        <button
          onClick={() => setActiveMapDropdown(activeMapDropdown === 'listingType' ? null : 'listingType')}
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center transition-colors ${activeMapDropdown === 'listingType' ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-white/5 bg-white dark:bg-[#14223A] text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
        >
          {filters.listingType === 'rent' ? 'Rent' : filters.listingType === 'commercial' ? 'Commercial' : filters.listingType === 'pg' ? 'PG' : 'Buy'} <ChevronDown className="ml-1.5 size-4 text-slate-400" />
        </button>

        {activeMapDropdown === 'listingType' && (
          <div className="absolute top-full left-0 mt-2 w-[281px] bg-white dark:bg-[#14223A] rounded-[12px] shadow-[0_15px_30px_rgba(0,0,0,0.12)] border border-slate-100 dark:border-white/5 p-[20px] z-[500] flex flex-col gap-[26px]">
            <div className="flex flex-col gap-[16px]">
              {[
                { label: 'Buy', value: 'sale' },
                { label: 'Rent', value: 'rent' },
                { label: 'Lease', value: 'lease' },
                { label: 'Commercial', value: 'commercial' },
                { label: 'PG', value: 'pg' }
              ].map((lt, i) => (
                <label key={i} className="flex items-center gap-3 cursor-pointer group" onClick={() => setFilters({ ...filters, listingType: lt.value })}>
                  <div className={`w-[18px] h-[18px] rounded-full flex items-center justify-center transition-colors border-[2px] ${filters.listingType === lt.value ? 'border-[#0E9B00]' : 'border-slate-300'}`}>
                    {filters.listingType === lt.value && <div className="w-[10px] h-[10px] rounded-full bg-[#0E9B00]"></div>}
                  </div>
                  <span className="text-[14px] text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] font-medium">{lt.label}</span>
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
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center transition-colors ${activeMapDropdown === 'price' || filters.minPrice || filters.maxPrice ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-white/5 bg-white dark:bg-[#14223A] text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
        >
          Price <ChevronDown className="ml-1.5 size-4 text-slate-400" />
        </button>

        {activeMapDropdown === 'price' && (
          <div className="absolute top-full left-0 mt-2 w-[340px] bg-white dark:bg-[#14223A] rounded-xl shadow-2xl border border-slate-100 dark:border-white/5 p-5 z-[500]">
            <div className="flex justify-between items-center mb-8">
              <span className="text-[14px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">Price</span>
              <span className="text-[15px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">
                ₹{(Number(filters.minPrice || 0) / 100000).toFixed(1)} L - {Number(filters.maxPrice || 200000000) >= 200000000 ? '₹20.0 Cr+' : `₹${(Number(filters.maxPrice) / 10000000).toFixed(1)} Cr`}
              </span>
            </div>

            <div className="relative h-10 flex items-center justify-center mb-6 px-2">
              {/* Background grey line */}
              <div className="absolute left-2 right-2 h-[3px] bg-[#E5E7EB] rounded-full"></div>
              {/* Active blue line */}
              <div 
                className="absolute h-[3px] bg-[#1E2B5B] rounded-full"
                style={{
                  left: `calc(0.5rem + ${((Number(filters.minPrice || 0)) / 200000000) * 100}%)`,
                  right: `calc(0.5rem + ${100 - ((Number(filters.maxPrice || 200000000)) / 200000000) * 100}%)`
                }}
              ></div>

              <input 
                type="range" 
                min="0" 
                max="200000000" 
                step="1000000"
                value={filters.minPrice || 0} 
                onChange={(e) => setFilters({...filters, minPrice: Math.min(Number(e.target.value), Number(filters.maxPrice || 200000000) - 1000000)})}
                className={`absolute left-2 right-2 h-6 w-[calc(100%-1rem)] appearance-none bg-transparent cursor-pointer pointer-events-none ${Number(filters.minPrice || 0) > 190000000 ? 'z-50' : 'z-40'} custom-range-slider`} 
              />
              <input 
                type="range" 
                min="0" 
                max="200000000" 
                step="1000000"
                value={filters.maxPrice || 200000000} 
                onChange={(e) => setFilters({...filters, maxPrice: Math.max(Number(e.target.value), Number(filters.minPrice || 0) + 1000000)})}
                className={`absolute left-2 right-2 h-6 w-[calc(100%-1rem)] appearance-none bg-transparent cursor-pointer pointer-events-none ${Number(filters.minPrice || 0) > 190000000 ? 'z-40' : 'z-30'} custom-range-slider`} 
              />

              {/* Min price handle */}
              <div 
                className="absolute w-[24px] h-[24px] bg-[#1E2B5B] rounded-full text-white flex items-center justify-center shadow-lg border-2 border-white pointer-events-none z-10 transform -translate-x-1/2"
                style={{ left: `calc(0.5rem + ${((Number(filters.minPrice || 0)) / 200000000) * 100}%)` }}
              >
                <span className="text-[10px] font-bold tracking-tighter">&lt;&gt;</span>
              </div>

              {/* Max price handle */}
              <div 
                className="absolute w-[24px] h-[24px] bg-[#1E2B5B] rounded-full text-white flex items-center justify-center shadow-lg border-2 border-white pointer-events-none z-10 transform translate-x-1/2"
                style={{ right: `calc(0.5rem + ${100 - ((Number(filters.maxPrice || 200000000)) / 200000000) * 100}%)` }}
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
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center transition-colors ${activeMapDropdown === 'beds' || filters.bedrooms || filters.bathrooms ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-white/5 bg-white dark:bg-[#14223A] text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
        >
          Beds & baths <ChevronDown className="ml-1.5 size-4 text-slate-400" />
        </button>

        {activeMapDropdown === 'beds' && (
          <div className="absolute top-full left-0 mt-2 w-[340px] bg-white dark:bg-[#14223A] rounded-xl shadow-2xl border border-slate-100 dark:border-white/5 p-5 z-[500]">
            <div className="mb-6">
              <label className="block text-[14px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-4">Bedrooms</label>
              <div className="flex items-center gap-2">
                {['1', '2', '3', '4', '5+'].map(b => (
                  <button 
                    key={b} 
                    onClick={() => setFilters({ ...filters, bedrooms: filters.bedrooms === b ? '' : b })}
                    className={`flex-1 py-2 px-1 rounded-2xl text-[12px] font-bold flex justify-center items-center gap-1.5 transition-colors ${filters.bedrooms === b ? 'bg-[#2E3C8A] text-white' : 'bg-[#F3F4F6] dark:bg-slate-800 text-[#1D293D] dark:text-[#F5F7F6] hover:bg-[#e5e7eb] dark:hover:bg-slate-700'}`}
                  >
                    {b}
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${filters.bedrooms === b ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                      {filters.bedrooms === b ? <Check size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-8">
              <label className="block text-[14px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-4">Bathrooms</label>
              <div className="flex items-center gap-2">
                {['1', '2', '3', '4', '5+'].map(b => (
                  <button 
                    key={b} 
                    onClick={() => setFilters({ ...filters, bathrooms: filters.bathrooms === b ? '' : b })}
                    className={`flex-1 py-2 px-1 rounded-2xl text-[12px] font-bold flex justify-center items-center gap-1.5 transition-colors ${filters.bathrooms === b ? 'bg-[#2E3C8A] text-white' : 'bg-[#F3F4F6] dark:bg-slate-800 text-[#1D293D] dark:text-[#F5F7F6] hover:bg-[#e5e7eb] dark:hover:bg-slate-700'}`}
                  >
                    {b}
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${filters.bathrooms === b ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                      {filters.bathrooms === b ? <Check size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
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
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center transition-colors ${activeMapDropdown === 'type' || filters.propertyType ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-white/5 bg-white dark:bg-[#14223A] text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
        >
          Property type <ChevronDown className="ml-1.5 size-4 text-slate-400" />
        </button>

        {activeMapDropdown === 'type' && (
          <div className="absolute top-full left-0 mt-2 w-[240px] bg-white dark:bg-[#14223A] rounded-xl shadow-2xl border border-slate-100 dark:border-white/5 p-5 z-[500]">
            <div className="space-y-4 mb-6">
              {(
                filters.propertyType === 'commercial' || ['office', 'shop', 'warehouse', 'showroom', 'coworking'].includes(filters.propertyType)
                  ? [
                      { label: 'Offices', value: 'office' },
                      { label: 'Shop / Retail', value: 'shop' },
                      { label: 'Warehouses', value: 'warehouse' },
                      { label: 'Showrooms', value: 'showroom' },
                      { label: 'All Commercial', value: 'commercial' },
                    ]
                  : ['plot', 'land', 'residential_plot', 'commercial_plot', 'agricultural_land', 'industrial_plot'].includes(filters.propertyType)
                    ? [
                        { label: 'Residential Plot', value: 'residential_plot' },
                        { label: 'Commercial Plot', value: 'commercial_plot' },
                        { label: 'Agricultural Land', value: 'agricultural_land' },
                        { label: 'Industrial Plot', value: 'industrial_plot' },
                        { label: 'All Plot/Land', value: 'plot' },
                      ]
                    : [
                        { label: 'House/Villa', value: 'villa' },
                        { label: 'Apartments', value: 'apartment' },
                        { label: 'Builder Floor', value: 'builder_floor' },
                        { label: 'Studio', value: 'studio' },
                        { label: 'Penthouse', value: 'penthouse' },
                        { label: 'Farm House', value: 'farmhouse' },
                        { label: 'Commercial', value: 'commercial' },
                        { label: 'Plot/Land', value: 'plot' },
                      ]
              ).map((pt, i) => {
                const isChecked = filters.propertyType === pt.value;
                return (
                <label key={i} className="flex items-center gap-3 cursor-pointer group" onClick={() => setFilters({ ...filters, propertyType: isChecked ? '' : pt.value })}>
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${isChecked ? 'text-[#0E9B00] bg-[#ECFCE6]' : 'bg-[#D1D5DB] text-slate-600'}`}>
                    {isChecked ? <Check strokeWidth={3} className="size-3.5" /> : <span className="text-sm font-bold leading-none mb-[1px]">+</span>}
                  </div>
                  <span className="text-[14px] text-[#1D293D] dark:text-[#F5F7F6] font-bold">{pt.label}</span>
                </label>
              );})}
            </div>
            <button onClick={() => { setActiveMapDropdown(null); handleFilter(); }} className="w-full py-2.5 bg-[#0E9B00] text-white rounded-lg text-[13px] font-bold hover:bg-[#0F7715]">Apply</button>
          </div>
        )}
      </div>

      {/* 6. Filters Pill */}
      <div className="relative shrink-0">
        <button
          onClick={() => setActiveMapDropdown(activeMapDropdown === 'allFilters' ? null : 'allFilters')}
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center gap-2 transition-colors ${activeMapDropdown === 'allFilters' || filters.possessionStatus || filters.furnishing || filters.isVerified || filters.reraApproved || filters.minAreaSqFt || filters.maxAreaSqFt || filters.bhkType ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-white/5 bg-white dark:bg-[#14223A] text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
        >
          <Filter className="size-3.5 text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#B4BFBA]" /> Filters <ChevronDown className="size-4 text-slate-400" />
        </button>

        {activeMapDropdown === 'allFilters' && (
          <div className="absolute top-full right-0 mt-2 w-[595px] max-h-[80vh] overflow-y-auto bg-white dark:bg-[#14223A] rounded-xl shadow-2xl border border-slate-100 dark:border-white/5 p-5 z-[500] scrollbar-hide">
            <div className="flex flex-col gap-6">
            {/* Sale Type */}
            <div>
              <label className="block text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-3">Sale Type</label>
              <div className="flex flex-wrap gap-2">
                {['New Properties', 'Resale Properties'].map(st => (
                  <button
                    key={st}
                    onClick={() => setFilters({ ...filters, saleType: filters.saleType === st ? '' : st })}
                    className={`py-1.5 px-4 rounded-full text-[12px] font-bold transition-colors ${filters.saleType === st ? 'bg-[#2E3C8A] text-white' : 'bg-white dark:bg-[#14223A] border border-[#E2E8F0] dark:border-white/10 text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Possession */}
            <div>
              <label className="block text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-3">Possession</label>
              <div className="flex flex-wrap gap-2">
                {['Under Construction', 'Ready to move', 'In 1 year', 'In 3 years'].map(pos => (
                  <button
                    key={pos}
                    onClick={() => setFilters({ ...filters, possessionStatus: filters.possessionStatus === pos ? '' : pos })}
                    className={`py-1.5 px-4 rounded-full text-[12px] font-bold transition-colors ${filters.possessionStatus === pos ? 'bg-[#2E3C8A] text-white' : 'bg-white dark:bg-[#14223A] border border-[#E2E8F0] dark:border-white/10 text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>

            {/* BHK Type */}
            <div>
              <label className="block text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-3">BHK Type</label>
              <div className="flex flex-wrap gap-2">
                {['1 RK', '1 BHK', '2 BHK', '3 BHK', '3+ BHK'].map(bhk => {
                  const bedNum = bhk.includes('1') ? '1' : bhk.includes('2') ? '2' : bhk.includes('3+') ? '4' : bhk.includes('3') ? '3' : '';
                  const isSelected = filters.bhkType === bhk || (filters.bedrooms && filters.bedrooms === bedNum);
                  return (
                    <button
                      key={bhk}
                      onClick={() => setFilters({
                        ...filters,
                        bhkType: isSelected ? '' : bhk,
                        bedrooms: isSelected ? '' : bedNum
                      })}
                      className={`py-1.5 px-3 rounded-full text-[12px] font-bold flex items-center gap-1.5 transition-colors ${isSelected ? 'bg-[#2E3C8A] text-white' : 'bg-white dark:bg-[#14223A] border border-[#E2E8F0] dark:border-white/10 text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                    >
                      {bhk}
                      <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${isSelected ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                        {isSelected ? <Check size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Property Age */}
            <div>
              <label className="block text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-3">Property Age</label>
              <div className="flex flex-wrap gap-2">
                {['Less than 1 year', 'Less than 3 years', 'Less than 5 years', 'Less than 10 years', 'More than 10 years'].map(age => (
                  <button
                    key={age}
                    onClick={() => setFilters({ ...filters, propertyAge: filters.propertyAge === age ? '' : age })}
                    className={`py-1.5 px-4 rounded-full text-[12px] font-bold transition-colors ${filters.propertyAge === age ? 'bg-[#2E3C8A] text-white' : 'bg-white dark:bg-[#14223A] border border-[#E2E8F0] dark:border-white/10 text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                  >
                    {age}
                  </button>
                ))}
              </div>
            </div>

            {/* Square feet */}
            <div className="border border-[#1E2B5B] rounded-[8px] p-4 relative">
              <div className="flex justify-between items-center mb-4">
                <span className="text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">Square feet</span>
                <div className="flex items-center gap-1">
                  <span className="text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">
                    {filters.minAreaSqFt || 0} - {Number(filters.maxAreaSqFt || 10000) >= 10000 ? '10,000+' : filters.maxAreaSqFt} sqft
                  </span>
                </div>
              </div>
              <div className="relative h-10 flex items-center justify-center px-2">
                <div className="absolute left-2 right-2 h-[3px] bg-[#E5E7EB] rounded-full"></div>
                <div 
                  className="absolute h-[3px] bg-[#1E2B5B] rounded-full"
                  style={{
                    left: `calc(0.5rem + ${((Number(filters.minAreaSqFt || 0)) / 10000) * 100}%)`,
                    right: `calc(0.5rem + ${100 - ((Number(filters.maxAreaSqFt || 10000)) / 10000) * 100}%)`
                  }}
                ></div>
                <input 
                  type="range" 
                  min="0" 
                  max="10000" 
                  step="100"
                  value={filters.minAreaSqFt || 0} 
                  onChange={(e) => setFilters({
                    ...filters, 
                    minAreaSqFt: Math.min(Number(e.target.value), Number(filters.maxAreaSqFt || 10000) - 100)
                  })}
                  className={`absolute left-2 right-2 h-6 w-[calc(100%-1rem)] appearance-none bg-transparent cursor-pointer pointer-events-none ${Number(filters.minAreaSqFt || 0) > 9000 ? 'z-50' : 'z-40'} custom-range-slider`} 
                />
                <input 
                  type="range" 
                  min="0" 
                  max="10000" 
                  step="100"
                  value={filters.maxAreaSqFt || 10000} 
                  onChange={(e) => setFilters({
                    ...filters, 
                    maxAreaSqFt: Math.max(Number(e.target.value), Number(filters.minAreaSqFt || 0) + 100)
                  })}
                  className={`absolute left-2 right-2 h-6 w-[calc(100%-1rem)] appearance-none bg-transparent cursor-pointer pointer-events-none ${Number(filters.minAreaSqFt || 0) > 9000 ? 'z-40' : 'z-30'} custom-range-slider`} 
                />
              </div>
            </div>

            {/* Built-up Area */}
            <div>
               <div className="flex justify-between items-center mb-4">
                <span className="text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">Built-up Area</span>
                <div className="flex items-center gap-1">
                  <span className="text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">
                    {filters.minAreaSqFt || 600} - {filters.maxAreaSqFt ? (Number(filters.maxAreaSqFt) >= 10000 ? '10,000+' : filters.maxAreaSqFt) : '3160'} sqft
                  </span>
                </div>
              </div>
              <div className="relative h-10 flex items-center justify-center px-2">
                <div className="absolute left-2 right-2 h-[3px] bg-[#E5E7EB] rounded-full"></div>
                <div 
                  className="absolute h-[3px] bg-[#1E2B5B] rounded-full" 
                  style={{
                    left: `calc(0.5rem + ${((Number(filters.minAreaSqFt || 600)) / 10000) * 100}%)`,
                    right: `calc(0.5rem + ${100 - ((Number(filters.maxAreaSqFt || 3160)) / 10000) * 100}%)`
                  }}
                ></div>
                <input 
                  type="range" 
                  min="0" 
                  max="10000" 
                  step="100"
                  value={filters.minAreaSqFt || 600} 
                  onChange={(e) => setFilters({
                    ...filters, 
                    minAreaSqFt: Math.min(Number(e.target.value), Number(filters.maxAreaSqFt || 3160) - 100)
                  })}
                  className={`absolute left-2 right-2 h-6 w-[calc(100%-1rem)] appearance-none bg-transparent cursor-pointer pointer-events-none ${Number(filters.minAreaSqFt || 0) > 9000 ? 'z-50' : 'z-40'} custom-range-slider`} 
                />
                <input 
                  type="range" 
                  min="0" 
                  max="10000" 
                  step="100"
                  value={filters.maxAreaSqFt || 3160} 
                  onChange={(e) => setFilters({
                    ...filters, 
                    maxAreaSqFt: Math.max(Number(e.target.value), Number(filters.minAreaSqFt || 600) + 100)
                  })}
                  className={`absolute left-2 right-2 h-6 w-[calc(100%-1rem)] appearance-none bg-transparent cursor-pointer pointer-events-none ${Number(filters.minAreaSqFt || 0) > 9000 ? 'z-40' : 'z-30'} custom-range-slider`} 
                />
              </div>
            </div>

            {/* Amenities */}
            <div>
              <label className="block text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-3">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {['Parking', 'Lift', 'Gas Pipeline', 'Gym', 'Gated Community', 'Swimming Pool', 'Security'].map(amn => (
                  <button
                    key={amn}
                    onClick={() => {
                      const amns = filters.amenities || [];
                      setFilters({ 
                        ...filters, 
                        amenities: amns.includes(amn) ? amns.filter(a => a !== amn) : [...amns, amn] 
                      });
                    }}
                    className={`py-1.5 px-3 rounded-full text-[12px] font-bold flex items-center gap-1.5 transition-colors ${(filters.amenities || []).includes(amn) ? 'bg-[#2E3C8A] text-white' : 'bg-white dark:bg-[#14223A] border border-[#E2E8F0] dark:border-white/10 text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                  >
                    {amn}
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${(filters.amenities || []).includes(amn) ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                      {(filters.amenities || []).includes(amn) ? <Check size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Furnishing Status */}
            <div>
              <label className="block text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-3">Furnishing Status</label>
              <div className="flex flex-wrap gap-2">
                {['Furnished', 'Unfurnished', 'Semi-furnished'].map(furn => {
                  const furnVal = furn.toLowerCase();
                  const isSelected = (filters.furnishing || filters.furnishingStatus || '').toLowerCase() === furnVal;
                  return (
                    <button
                      key={furn}
                      onClick={() => setFilters({
                        ...filters,
                        furnishingStatus: isSelected ? '' : furn,
                        furnishing: isSelected ? '' : furnVal
                      })}
                      className={`py-1.5 px-3 rounded-full text-[12px] font-bold flex items-center gap-1.5 transition-colors ${isSelected ? 'bg-[#2E3C8A] text-white' : 'bg-white dark:bg-[#14223A] border border-[#E2E8F0] dark:border-white/10 text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                    >
                      {furn}
                      <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${isSelected ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                        {isSelected ? <Check size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Listed By */}
            <div>
              <label className="block text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-3">Listed By</label>
              <div className="flex flex-wrap gap-2">
                {['Dealer', 'Owner', 'Builder', 'Agent'].map(lb => (
                  <button
                    key={lb}
                    onClick={() => setFilters({ ...filters, listedBy: filters.listedBy === lb ? '' : lb })}
                    className={`py-1.5 px-3 rounded-full text-[12px] font-bold flex items-center gap-1.5 transition-colors ${filters.listedBy === lb ? 'bg-[#2E3C8A] text-white' : 'bg-white dark:bg-[#14223A] border border-[#E2E8F0] dark:border-white/10 text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50 dark:hover:bg-slate-800'}`}
                  >
                    {lb}
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${filters.listedBy === lb ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                      {filters.listedBy === lb ? <Check size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* RERA Approved */}
            <div>
              <label className="flex items-center gap-2 cursor-pointer w-fit">
                <div className={`w-4 h-4 rounded flex items-center justify-center transition-colors ${(filters.reraApproved || filters.isVerified === 'true' || filters.isVerified === true) ? 'bg-[#0E9B00] border-[#0E9B00]' : 'border border-slate-300'}`}>
                  {(filters.reraApproved || filters.isVerified === 'true' || filters.isVerified === true) && <Check size={12} strokeWidth={4} className="text-white" />}
                </div>
                <span className="text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">RERA Approved only</span>
                <input
                  type="checkbox"
                  className="hidden"
                  checked={!!(filters.reraApproved || filters.isVerified === 'true' || filters.isVerified === true)}
                  onChange={(e) => setFilters({
                    ...filters,
                    reraApproved: e.target.checked,
                    isVerified: e.target.checked ? 'true' : ''
                  })}
                />
              </label>
            </div>

              {/* Apply Button */}
              <button onClick={() => { setActiveMapDropdown(null); handleFilter(); }} className="w-full py-3 bg-[#0E9B00] text-white rounded-[10px] text-[14px] font-bold hover:bg-[#0c8500]">
                Apply
              </button>

            </div>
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
