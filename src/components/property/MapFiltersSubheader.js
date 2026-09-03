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
    <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 pr-6 pl-[100px] py-3 flex items-center w-full z-40 relative">
      <div className="flex items-center gap-3 w-full">
        {/* Search */}
        <div className="flex items-center px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-full bg-white relative w-[280px]">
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

        {/* Buy/Rent */}
        <div className="relative border border-slate-200 dark:border-slate-700 rounded-full bg-white">
          <select
            value={filters.listingType}
            onChange={(e) => {
              setFilters({ ...filters, listingType: e.target.value });
              setTimeout(handleFilter, 0);
            }}
            className="appearance-none pl-4 pr-8 py-2 bg-transparent text-sm font-semibold text-[#1D293D] focus:outline-none cursor-pointer"
          >
            <option value="sale">Buy</option>
            <option value="rent">Rent</option>
          </select>
          <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none size-4" />
        </div>

        {/* Price */}
        <div className="relative border border-slate-200 dark:border-slate-700 rounded-full bg-white">
          <select
            onChange={(e) => {
              const val = e.target.value;
              if (!val) { 
                setFilters({ ...filters, minPrice: '', maxPrice: '' }); 
              } else {
                const [min, max] = val.split('-');
                setFilters({ ...filters, minPrice: min, maxPrice: max });
              }
              setTimeout(handleFilter, 0);
            }}
            className="appearance-none pl-4 pr-8 py-2 bg-transparent text-sm font-semibold text-[#1D293D] focus:outline-none cursor-pointer"
          >
            <option value="">Price</option>
            <option value="0-5000000">Under ₹50L</option>
            <option value="5000000-10000000">₹50L - ₹1Cr</option>
            <option value="10000000-20000000">₹1Cr - ₹2Cr</option>
            <option value="20000000-">Above ₹2Cr</option>
          </select>
          <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none size-4" />
        </div>

        {/* Beds & baths */}
        <div className="relative">
          <button
            onClick={() => setActiveMapDropdown(activeMapDropdown === 'beds' ? null : 'beds')}
            className={`px-4 py-2 border rounded-full text-sm font-semibold flex justify-between items-center transition-colors ${activeMapDropdown === 'beds' ? 'bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00]' : 'border-slate-200 dark:border-slate-700 bg-white text-[#1D293D] hover:bg-slate-50'}`}
          >
            Beds & baths <FiChevronDown className="ml-2 size-4 text-slate-400" />
          </button>

          {activeMapDropdown === 'beds' && (
            <div className="absolute top-full left-0 mt-2 w-[280px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 p-5 z-[500]">
              <div className="mb-5">
                <label className="block text-sm font-bold text-[#1D293D] mb-3">Bedrooms</label>
                <div className="flex items-center gap-2">
                  <div className="flex-1 flex gap-1">
                    {['Any', '1', '2', '3', '4', '5+'].map(b => (
                      <button key={b} className={`flex-1 py-1.5 rounded-full text-xs font-bold ${b === '3' ? 'bg-[#1D293D] text-white' : 'bg-slate-50 text-[#626A78] hover:bg-slate-100'}`}>{b}</button>
                    ))}
                  </div>
                </div>
              </div>
              <button onClick={() => {setActiveMapDropdown(null); handleFilter();}} className="w-full py-2.5 bg-[#0E9B00] text-white rounded-lg text-sm font-bold hover:bg-[#0F7715]">Apply</button>
            </div>
          )}
        </div>

        {/* Property Type */}
        <div className="relative">
          <button
            onClick={() => setActiveMapDropdown(activeMapDropdown === 'type' ? null : 'type')}
            className={`px-4 py-2 border rounded-full text-sm font-semibold flex justify-between items-center transition-colors ${activeMapDropdown === 'type' ? 'bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00]' : 'border-slate-200 dark:border-slate-700 bg-white text-[#1D293D] hover:bg-slate-50'}`}
          >
            Property type <FiChevronDown className="ml-2 size-4 text-slate-400" />
          </button>

          {activeMapDropdown === 'type' && (
            <div className="absolute top-full left-0 mt-2 w-[220px] bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-100 dark:border-slate-800 p-5 z-[500]">
              <div className="space-y-4 mb-6">
                {[
                  { label: 'House/Villa', checked: true },
                  { label: 'Apartments', checked: true },
                  { label: 'Builder Floor', checked: false },
                  { label: 'Farm House', checked: false },
                  { label: 'Studio', checked: false },
                  { label: 'Plot/Land', checked: false }
                ].map((pt, i) => (
                  <label key={i} className="flex items-center gap-3 cursor-pointer group">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${pt.checked ? 'text-[#0E9B00] bg-transparent' : 'bg-slate-200/50 text-slate-500'}`}>
                      {pt.checked ? <FiCheck strokeWidth={3} className="size-4" /> : <span className="text-lg font-medium leading-none mb-[2px]">+</span>}
                    </div>
                    <span className="text-[14px] text-[#1D293D] font-bold">{pt.label}</span>
                  </label>
                ))}
              </div>
              <button onClick={() => {setActiveMapDropdown(null); handleFilter();}} className="w-full py-2.5 bg-[#0E9B00] text-white rounded-lg text-sm font-bold hover:bg-[#0F7715]">Apply</button>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="relative">
          <button
            onClick={() => setActiveMapDropdown(activeMapDropdown === 'more' ? null : 'more')}
            className={`px-4 py-2 border rounded-full text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors ${activeMapDropdown === 'more' ? 'bg-[#ECFCE6] border-[#0E9B00]/30 text-[#0E9B00]' : 'border-slate-200 dark:border-slate-700 bg-white text-[#1D293D] hover:bg-slate-50'}`}
          >
            <FiFilter size={14} /> Filters
          </button>
        </div>

        <button onClick={handleSaveSearch} className="ml-auto px-5 py-2 bg-[#0E9B00] text-white rounded-full text-sm font-bold hover:bg-[#0c8500] shadow-sm whitespace-nowrap">
          Save search
        </button>
      </div>
    </div>
  );
}
