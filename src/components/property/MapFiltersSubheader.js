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
    <div className="bg-white dark:bg-[#112240] border-b border-slate-200 dark:border-white/5 px-4 lg:px-6 h-[60px] flex items-center justify-center gap-2.5 w-full z-[100] relative">
      {/* 1. Search Box (345.88px x 38px, 20px radius) */}
      <div className="flex items-center px-4 h-[38px] border border-[#E2E8F0] dark:border-white/5 rounded-[20px] bg-white dark:bg-[#112240] relative w-[346px] shrink-0">
        <input
          type="text"
          value={filters.search || filters.locality || ''}
          onChange={(e) => setFilters({ ...filters, search: e.target.value, locality: '' })}
          onKeyDown={(e) => { if (e.key === 'Enter') handleFilter(); }}
          placeholder="Santa Monica CA"
          className="w-full bg-transparent text-[13px] font-semibold text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] focus:outline-none placeholder-slate-400 pr-12"
        />
        <div className="absolute right-3 flex items-center gap-2">
          {(filters.search || filters.locality) && (
            <button onClick={() => setFilters({ ...filters, search: '', locality: '' })} className="text-slate-500 hover:text-black flex items-center justify-center bg-slate-100 dark:bg-slate-700 rounded-full p-0.5">
              <FiX size={12} strokeWidth={2.5} />
            </button>
          )}
          <FiSearch className="text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#B8CDF4]" size={14} strokeWidth={2.5} />
        </div>
      </div>

      {/* 2. Buy/Rent Pill */}
      <div className="relative shrink-0">
        <button
          onClick={() => setActiveMapDropdown(activeMapDropdown === 'listingType' ? null : 'listingType')}
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center transition-colors ${activeMapDropdown === 'listingType' ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-white/5 bg-white dark:bg-[#112240] text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
        >
          {filters.listingType === 'rent' ? 'Rent' : filters.listingType === 'commercial' ? 'Commercial' : filters.listingType === 'pg' ? 'PG' : 'Buy'} <FiChevronDown className="ml-1.5 size-4 text-slate-400" />
        </button>

        {activeMapDropdown === 'listingType' && (
          <div className="absolute top-full left-0 mt-2 w-[281px] bg-white dark:bg-[#112240] rounded-[12px] shadow-[0_15px_30px_rgba(0,0,0,0.12)] border border-slate-100 dark:border-white/5 p-[20px] z-[500] flex flex-col gap-[26px]">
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
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center transition-colors ${activeMapDropdown === 'price' || filters.minPrice || filters.maxPrice ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-white/5 bg-white dark:bg-[#112240] text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
        >
          Price <FiChevronDown className="ml-1.5 size-4 text-slate-400" />
        </button>

        {activeMapDropdown === 'price' && (
          <div className="absolute top-full left-0 mt-2 w-[340px] bg-white dark:bg-[#112240] rounded-xl shadow-2xl border border-slate-100 dark:border-white/5 p-5 z-[500]">
            <div className="flex justify-between items-center mb-8">
              <span className="text-[14px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">Price</span>
              <span className="text-[15px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">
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
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center transition-colors ${activeMapDropdown === 'beds' || filters.bedrooms || filters.bathrooms ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-white/5 bg-white dark:bg-[#112240] text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
        >
          Beds & baths <FiChevronDown className="ml-1.5 size-4 text-slate-400" />
        </button>

        {activeMapDropdown === 'beds' && (
          <div className="absolute top-full left-0 mt-2 w-[340px] bg-white dark:bg-[#112240] rounded-xl shadow-2xl border border-slate-100 dark:border-white/5 p-5 z-[500]">
            <div className="mb-6">
              <label className="block text-[14px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-4">Bedrooms</label>
              <div className="flex items-center gap-2">
                {['1', '2', '3', '4', '5+'].map(b => (
                  <button 
                    key={b} 
                    onClick={() => setFilters({ ...filters, bedrooms: filters.bedrooms === b ? '' : b })}
                    className={`flex-1 py-2 px-1 rounded-2xl text-[12px] font-bold flex justify-center items-center gap-1.5 transition-colors ${filters.bedrooms === b ? 'bg-[#2E3C8A] text-white' : 'bg-[#F3F4F6] text-[#1D293D] dark:text-[#F5F7F6] hover:bg-[#e5e7eb]'}`}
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
              <label className="block text-[14px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-4">Bathrooms</label>
              <div className="flex items-center gap-2">
                {['1', '2', '3', '4', '5+'].map(b => (
                  <button 
                    key={b} 
                    onClick={() => setFilters({ ...filters, bathrooms: filters.bathrooms === b ? '' : b })}
                    className={`flex-1 py-2 px-1 rounded-2xl text-[12px] font-bold flex justify-center items-center gap-1.5 transition-colors ${filters.bathrooms === b ? 'bg-[#2E3C8A] text-white' : 'bg-[#F3F4F6] text-[#1D293D] dark:text-[#F5F7F6] hover:bg-[#e5e7eb]'}`}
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
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center transition-colors ${activeMapDropdown === 'type' || filters.propertyType ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-white/5 bg-white dark:bg-[#112240] text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
        >
          Property type <FiChevronDown className="ml-1.5 size-4 text-slate-400" />
        </button>

        {activeMapDropdown === 'type' && (
          <div className="absolute top-full left-0 mt-2 w-[240px] bg-white dark:bg-[#112240] rounded-xl shadow-2xl border border-slate-100 dark:border-white/5 p-5 z-[500]">
            <div className="space-y-4 mb-6">
              {[
                { label: 'House/Villa', value: 'villa' },
                { label: 'Apartments', value: 'apartment' },
                { label: 'Builder Floor', value: 'builder_floor' },
                { label: 'Farm House', value: 'farmhouse' },
                { label: 'Farm Land', value: 'farm_land' },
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
                  <span className="text-[14px] text-[#1D293D] dark:text-[#F5F7F6] font-bold">{pt.label}</span>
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
          className={`h-[38px] px-4 border rounded-[20px] text-[13px] font-bold flex items-center gap-2 transition-colors ${activeMapDropdown === 'allFilters' || filters.possessionStatus || filters.furnishing || filters.isVerified ? 'bg-[#ECFCE6] border-[#0E9B00] text-[#0E9B00]' : 'border-[#E2E8F0] dark:border-white/5 bg-white dark:bg-[#112240] text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
        >
          <FiFilter className="size-3.5 text-[#1D293D] dark:text-[#F5F7F6] dark:text-[#B8CDF4]" /> Filters <FiChevronDown className="size-4 text-slate-400" />
        </button>

        {activeMapDropdown === 'allFilters' && (
          <div className="absolute top-full right-0 mt-2 w-[595px] max-h-[80vh] overflow-y-auto bg-white dark:bg-[#112240] rounded-xl shadow-2xl border border-slate-100 dark:border-white/5 p-5 z-[500] scrollbar-hide">
            <div className="flex flex-col gap-6">
            {/* Sale Type */}
            <div>
              <label className="block text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-3">Sale Type</label>
              <div className="flex flex-wrap gap-2">
                {['New Properties', 'Resale Properties'].map(st => (
                  <button
                    key={st}
                    onClick={() => setFilters({ ...filters, saleType: filters.saleType === st ? '' : st })}
                    className={`py-1.5 px-4 rounded-full text-[12px] font-bold transition-colors ${filters.saleType === st ? 'bg-[#2E3C8A] text-white' : 'bg-white border border-[#E2E8F0] text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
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
                    className={`py-1.5 px-4 rounded-full text-[12px] font-bold transition-colors ${filters.possessionStatus === pos ? 'bg-[#2E3C8A] text-white' : 'bg-white border border-[#E2E8F0] text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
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
                {['1 RK', '1 BHK', '2 BHK', '3 BHK', '3+ BHK'].map(bhk => (
                  <button
                    key={bhk}
                    onClick={() => setFilters({ ...filters, bhkType: filters.bhkType === bhk ? '' : bhk })}
                    className={`py-1.5 px-3 rounded-full text-[12px] font-bold flex items-center gap-1.5 transition-colors ${filters.bhkType === bhk ? 'bg-[#2E3C8A] text-white' : 'bg-white border border-[#E2E8F0] text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
                  >
                    {bhk}
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${filters.bhkType === bhk ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                      {filters.bhkType === bhk ? <FiCheck size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                    </div>
                  </button>
                ))}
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
                    className={`py-1.5 px-4 rounded-full text-[12px] font-bold transition-colors ${filters.propertyAge === age ? 'bg-[#2E3C8A] text-white' : 'bg-white border border-[#E2E8F0] text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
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
                  <span className="text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">0 - 4500</span>
                  <span className="text-[12px] font-bold text-[#1E2B5B] flex items-center cursor-pointer">sqft <FiChevronDown className="ml-0.5" /></span>
                </div>
              </div>
              <div className="relative h-10 flex items-center justify-center px-2">
                <div className="absolute left-2 right-2 h-[3px] bg-[#E5E7EB] rounded-full"></div>
                <div className="absolute h-[3px] bg-[#1E2B5B] rounded-full left-2 right-2"></div>
                <div className="absolute left-2 w-[20px] h-[20px] bg-[#1E2B5B] rounded-full text-white flex items-center justify-center shadow-lg border-2 border-white z-10 transform -translate-x-1/2">
                  <span className="text-[8px] font-bold tracking-tighter">&lt;&gt;</span>
                </div>
                <div className="absolute right-2 w-[20px] h-[20px] bg-[#1E2B5B] rounded-full text-white flex items-center justify-center shadow-lg border-2 border-white z-10 transform translate-x-1/2">
                  <span className="text-[8px] font-bold tracking-tighter">&lt;&gt;</span>
                </div>
              </div>
            </div>

            {/* Built-up Area */}
            <div>
               <div className="flex justify-between items-center mb-4">
                <span className="text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">Built-up Area</span>
                <div className="flex items-center gap-1">
                  <span className="text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">600 - 3160</span>
                  <span className="text-[12px] font-bold text-[#1E2B5B] flex items-center cursor-pointer">sqft <FiChevronDown className="ml-0.5" /></span>
                </div>
              </div>
              <div className="relative h-10 flex items-center justify-center px-2">
                <div className="absolute left-2 right-2 h-[3px] bg-[#E5E7EB] rounded-full"></div>
                <div className="absolute h-[3px] bg-[#1E2B5B] rounded-full" style={{ left: '10%', right: '30%' }}></div>
                <div className="absolute w-[20px] h-[20px] bg-[#1E2B5B] rounded-full text-white flex items-center justify-center shadow-lg border-2 border-white z-10 transform -translate-x-1/2" style={{ left: '10%' }}>
                  <span className="text-[8px] font-bold tracking-tighter">&lt;&gt;</span>
                </div>
                <div className="absolute w-[20px] h-[20px] bg-[#1E2B5B] rounded-full text-white flex items-center justify-center shadow-lg border-2 border-white z-10 transform translate-x-1/2" style={{ right: '30%' }}>
                  <span className="text-[8px] font-bold tracking-tighter">&lt;&gt;</span>
                </div>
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
                    className={`py-1.5 px-3 rounded-full text-[12px] font-bold flex items-center gap-1.5 transition-colors ${(filters.amenities || []).includes(amn) ? 'bg-[#2E3C8A] text-white' : 'bg-white border border-[#E2E8F0] text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
                  >
                    {amn}
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${(filters.amenities || []).includes(amn) ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                      {(filters.amenities || []).includes(amn) ? <FiCheck size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Furnishing Status */}
            <div>
              <label className="block text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-3">Furnishing Status</label>
              <div className="flex flex-wrap gap-2">
                {['Furnished', 'Unfurnished', 'Semi-furnished'].map(furn => (
                  <button
                    key={furn}
                    onClick={() => setFilters({ ...filters, furnishingStatus: filters.furnishingStatus === furn ? '' : furn })}
                    className={`py-1.5 px-3 rounded-full text-[12px] font-bold flex items-center gap-1.5 transition-colors ${filters.furnishingStatus === furn ? 'bg-[#2E3C8A] text-white' : 'bg-white border border-[#E2E8F0] text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
                  >
                    {furn}
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${filters.furnishingStatus === furn ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                      {filters.furnishingStatus === furn ? <FiCheck size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                    </div>
                  </button>
                ))}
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
                    className={`py-1.5 px-3 rounded-full text-[12px] font-bold flex items-center gap-1.5 transition-colors ${filters.listedBy === lb ? 'bg-[#2E3C8A] text-white' : 'bg-white border border-[#E2E8F0] text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50'}`}
                  >
                    {lb}
                    <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${filters.listedBy === lb ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                      {filters.listedBy === lb ? <FiCheck size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* RERA Approved */}
            <div>
              <label className="flex items-center gap-2 cursor-pointer w-fit">
                <div className={`w-4 h-4 rounded flex items-center justify-center transition-colors ${filters.reraApproved ? 'bg-[#0E9B00] border-[#0E9B00]' : 'border border-slate-300'}`}>
                  {filters.reraApproved && <FiCheck size={12} strokeWidth={4} className="text-white" />}
                </div>
                <span className="text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">RERA Approved only</span>
                <input type="checkbox" className="hidden" checked={filters.reraApproved || false} onChange={(e) => setFilters({ ...filters, reraApproved: e.target.checked })} />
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
