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

        {/* Filters */}
        <div className="relative">
          <button
            onClick={() => setActiveMapDropdown(activeMapDropdown === 'more' ? null : 'more')}
            className={`px-4 py-2 border rounded-full text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors ${activeMapDropdown === 'more' ? 'bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00]' : 'border-slate-200 dark:border-slate-700 bg-white text-[#1D293D] hover:bg-slate-50'}`}
          >
            <FiFilter size={14} /> Filters <FiChevronDown className="ml-1 size-4 text-slate-400" />
          </button>

          {activeMapDropdown === 'more' && (
            <div className="absolute top-full right-0 lg:left-0 mt-2 w-[440px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col z-[500] max-h-[70vh]">
              <div className="p-5 overflow-y-auto custom-scrollbar flex-1 space-y-6">
                
                {/* Sale Type */}
                <div>
                  <h4 className="text-[12px] font-bold text-[#1D293D] mb-3">Sale Type</h4>
                  <div className="flex flex-wrap gap-2">
                    {['New Properties', 'Resale Properties'].map(s => (
                      <button key={s} onClick={() => setFilters({...filters, saleType: filters.saleType === s ? '' : s})} className={`px-4 py-2 rounded-lg text-[11px] font-bold transition-colors ${filters.saleType === s ? 'bg-[#2E3C8A] text-white' : 'bg-[#F3F4F6] text-[#1D293D] hover:bg-[#e5e7eb]'}`}>{s}</button>
                    ))}
                  </div>
                </div>

                <div className="h-px bg-slate-100 w-full"></div>

                {/* Possession */}
                <div>
                  <h4 className="text-[12px] font-bold text-[#1D293D] mb-3">Possession</h4>
                  <div className="flex flex-wrap gap-2">
                    {['Under Construction', 'Ready to move', 'In 1 year', 'In 3 years'].map(s => (
                      <button key={s} onClick={() => setFilters({...filters, possession: filters.possession === s ? '' : s})} className={`px-4 py-2 rounded-lg text-[11px] font-bold transition-colors ${filters.possession === s ? 'bg-[#2E3C8A] text-white' : 'bg-[#F3F4F6] text-[#1D293D] hover:bg-[#e5e7eb]'}`}>{s}</button>
                    ))}
                  </div>
                </div>

                <div className="h-px bg-slate-100 w-full"></div>

                {/* BHK Type */}
                <div>
                  <h4 className="text-[12px] font-bold text-[#1D293D] mb-3">BHK Type</h4>
                  <div className="flex flex-wrap gap-2">
                    {['1 BHK', '2 BHK', '3 BHK', '3+ BHK'].map(b => (
                      <button key={b} onClick={() => setFilters({...filters, bhkType: filters.bhkType === b ? '' : b})} className={`px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition-colors ${filters.bhkType === b ? 'bg-[#2E3C8A] text-white' : 'bg-[#F3F4F6] text-[#1D293D] hover:bg-[#e5e7eb]'}`}>
                        {b}
                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${filters.bhkType === b ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                          {filters.bhkType === b ? <FiCheck size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Property Age */}
                <div>
                  <h4 className="text-[12px] font-bold text-[#1D293D] mb-3">Property Age</h4>
                  <div className="flex flex-wrap gap-2">
                    {['Less than 1 year', 'Less than 3 years', 'Less than 5 years', 'Less than 10 years', 'More than 10 years'].map(a => (
                      <button key={a} onClick={() => setFilters({...filters, propertyAge: filters.propertyAge === a ? '' : a})} className={`px-4 py-2 rounded-lg text-[11px] font-bold transition-colors ${filters.propertyAge === a ? 'bg-[#2E3C8A] text-white' : 'bg-[#F3F4F6] text-[#1D293D] hover:bg-[#e5e7eb]'}`}>{a}</button>
                    ))}
                  </div>
                </div>

                <div className="h-px bg-slate-100 w-full"></div>

                {/* Square Feet Slider */}
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h4 className="text-[12px] font-bold text-[#1D293D]">Square feet</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] font-bold text-[#1D293D]">0 - 4500</span>
                      <span className="text-[12px] font-bold text-[#2E3C8A] flex items-center gap-0.5 cursor-pointer">sqft <FiChevronDown size={12} /></span>
                    </div>
                  </div>
                  <div className="relative h-6 flex items-center justify-center mb-2 px-1">
                    <div className="absolute left-1 right-1 h-0.5 bg-[#E5E7EB] rounded-full"></div>
                    <div className="absolute h-0.5 bg-[#2E3C8A] rounded-full left-1 right-1"></div>
                    <div className="absolute w-[20px] h-[20px] bg-[#2E3C8A] rounded-[4px] text-white flex items-center justify-center shadow-md z-40 transform -translate-x-1/2 left-[5%]"><span className="text-[8px] font-bold tracking-tighter ml-[1px]">&lt;&gt;</span></div>
                    <div className="absolute w-[20px] h-[20px] bg-[#2E3C8A] rounded-[4px] text-white flex items-center justify-center shadow-md z-40 transform translate-x-1/2 right-[5%]"><span className="text-[8px] font-bold tracking-tighter ml-[1px]">&lt;&gt;</span></div>
                  </div>
                </div>

                <div className="h-px bg-slate-100 w-full"></div>

                {/* Built-up Area Slider */}
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h4 className="text-[12px] font-bold text-[#1D293D]">Built-up Area</h4>
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] font-bold text-[#1D293D]">600 - 3160</span>
                      <span className="text-[12px] font-bold text-[#2E3C8A] flex items-center gap-0.5 cursor-pointer">sqft <FiChevronDown size={12} /></span>
                    </div>
                  </div>
                  <div className="relative h-6 flex items-center justify-center mb-2 px-1">
                    <div className="absolute left-1 right-1 h-0.5 bg-[#E5E7EB] rounded-full"></div>
                    <div className="absolute h-0.5 bg-[#2E3C8A] rounded-full left-1 right-1"></div>
                    <div className="absolute w-[20px] h-[20px] bg-[#2E3C8A] rounded-[4px] text-white flex items-center justify-center shadow-md z-40 transform -translate-x-1/2 left-[10%]"><span className="text-[8px] font-bold tracking-tighter ml-[1px]">&lt;&gt;</span></div>
                    <div className="absolute w-[20px] h-[20px] bg-[#2E3C8A] rounded-[4px] text-white flex items-center justify-center shadow-md z-40 transform translate-x-1/2 right-[15%]"><span className="text-[8px] font-bold tracking-tighter ml-[1px]">&lt;&gt;</span></div>
                  </div>
                </div>

                <div className="h-px bg-slate-100 w-full"></div>

                {/* Amenities */}
                <div>
                  <h4 className="text-[12px] font-bold text-[#1D293D] mb-3">Amenities</h4>
                  <div className="flex flex-wrap gap-2">
                    {['Parking', 'Lift', 'Gas Pipeline', 'Gym', 'Gated Community', 'Swimming Pool', 'Security'].map(a => (
                      <button key={a} onClick={() => {
                        const am = filters.amenities || [];
                        if (am.includes(a)) setFilters({...filters, amenities: am.filter(x => x !== a)});
                        else setFilters({...filters, amenities: [...am, a]});
                      }} className={`px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition-colors ${(filters.amenities || []).includes(a) ? 'bg-[#2E3C8A] text-white' : 'bg-[#F3F4F6] text-[#1D293D] hover:bg-[#e5e7eb]'}`}>
                        {a}
                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${(filters.amenities || []).includes(a) ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                          {(filters.amenities || []).includes(a) ? <FiCheck size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Furnishing Status */}
                <div>
                  <h4 className="text-[12px] font-bold text-[#1D293D] mb-3">Furnishing Status</h4>
                  <div className="flex flex-wrap gap-2">
                    {['Furnished', 'Unfurnished', 'Semi-furnished'].map(a => (
                      <button key={a} onClick={() => setFilters({...filters, furnishing: filters.furnishing === a ? '' : a})} className={`px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition-colors ${filters.furnishing === a ? 'bg-[#2E3C8A] text-white' : 'bg-[#F3F4F6] text-[#1D293D] hover:bg-[#e5e7eb]'}`}>
                        {a}
                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${filters.furnishing === a ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                          {filters.furnishing === a ? <FiCheck size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Listed By */}
                <div>
                  <h4 className="text-[12px] font-bold text-[#1D293D] mb-3">Listed By</h4>
                  <div className="flex flex-wrap gap-2">
                    {['Dealer', 'Owner', 'Builder', 'Agent'].map(a => (
                      <button key={a} onClick={() => setFilters({...filters, listedBy: filters.listedBy === a ? '' : a})} className={`px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 transition-colors ${filters.listedBy === a ? 'bg-[#2E3C8A] text-white' : 'bg-[#F3F4F6] text-[#1D293D] hover:bg-[#e5e7eb]'}`}>
                        {a}
                        <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${filters.listedBy === a ? 'bg-white text-[#2E3C8A]' : 'bg-[#D1D5DB] text-slate-500'}`}>
                          {filters.listedBy === a ? <FiCheck size={10} strokeWidth={4} /> : <span className="text-[10px] leading-none mb-[1px]">+</span>}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

              </div>
              
              <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-b-xl shrink-0">
                <label className="flex items-center gap-3 cursor-pointer group mb-4" onClick={() => setFilters({ ...filters, reraApproved: !filters.reraApproved })}>
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${filters.reraApproved ? 'text-white bg-[#2E3C8A]' : 'bg-[#D1D5DB] text-transparent'}`}>
                    <FiCheck strokeWidth={4} className="size-3" />
                  </div>
                  <span className="text-[12px] text-[#1D293D] font-bold">RERA Approved only</span>
                </label>
                <button onClick={() => { setActiveMapDropdown(null); handleFilter(); }} className="w-full py-2.5 bg-[#0E9B00] text-white rounded-lg text-[13px] font-bold hover:bg-[#0F7715]">Apply</button>
              </div>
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
