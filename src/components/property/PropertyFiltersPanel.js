import React from 'react';
import { FiCheck, FiX } from 'react-icons/fi';
import { HYDERABAD_LOCALITIES } from '@/utils/locations';

const filterOptions = {
  propertyType: [{ value: 'apartment', label: 'Apartment' }, { value: 'villa', label: 'Villa' }, { value: 'house', label: 'House' }, { value: 'commercial', label: 'Commercial' }, { value: 'plot', label: 'Plot' }, { value: 'land', label: 'Land' }],
  bedrooms: [{ value: '1', label: '1 BHK' }, { value: '2', label: '2 BHK' }, { value: '3', label: '3 BHK' }, { value: '4', label: '4 BHK' }, { value: '5', label: '5+ BHK' }],
  furnishing: [{ value: 'furnished', label: 'Furnished' }, { value: 'fully-furnished', label: 'Fully Furnished' }, { value: 'semi-furnished', label: 'Semi Furnished' }, { value: 'unfurnished', label: 'Unfurnished' }],
  possessionStatus: [{ value: 'ready_to_move', label: 'Ready to Move' }, { value: 'under_construction', label: 'Under Construction' }]
};

export default function PropertyFiltersPanel({ filters, setFilters, handleFilter, showFilters }) {
  if (!showFilters) return null;

  const clearAll = () => setFilters({
    ...filters, propertyType: '', locality: '', minPrice: '', maxPrice: '',
    bedrooms: '', furnishing: '', possessionStatus: '', isVerified: ''
  });

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.07)] border border-slate-200 dark:border-slate-800 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-[15px] font-extrabold text-[#1D293D] dark:text-white">Filters</h3>
        <button onClick={clearAll} className="text-[12px] font-bold text-[#0E9B00] hover:underline">Clear All</button>
      </div>

      {/* Filter Sections */}
      <div className="overflow-y-auto max-h-[calc(100vh-220px)] custom-scrollbar">

        {/* Property Type */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-slate-300 uppercase tracking-wider mb-3">Property Type</p>
          <div className="flex flex-col gap-2">
            {filterOptions.propertyType.map((opt) => (
              <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer group">
                <div
                  className={`w-4 h-4 rounded border-[2px] flex items-center justify-center transition-colors shrink-0 ${filters.propertyType === opt.value ? 'bg-[#0E9B00] border-[#0E9B00]' : 'border-slate-300 dark:border-slate-600 group-hover:border-[#0E9B00]'}`}
                  onClick={() => setFilters({ ...filters, propertyType: filters.propertyType === opt.value ? '' : opt.value })}
                >
                  {filters.propertyType === opt.value && <FiCheck className="text-white" size={10} strokeWidth={3} />}
                </div>
                <span className="text-[13px] text-[#1D293D] dark:text-slate-300 font-medium">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* BHK */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-slate-300 uppercase tracking-wider mb-3">Bedrooms</p>
          <div className="flex flex-wrap gap-2">
            {filterOptions.bedrooms.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFilters({ ...filters, bedrooms: filters.bedrooms === opt.value ? '' : opt.value })}
                className={`px-3 py-1.5 rounded-full text-[12px] font-bold border transition-colors ${filters.bedrooms === opt.value ? 'bg-[#0E9B00] text-white border-[#0E9B00]' : 'border-slate-200 dark:border-slate-700 text-[#4B566B] dark:text-slate-300 hover:border-[#0E9B00] hover:text-[#0E9B00]'}`}
              >{opt.label}</button>
            ))}
          </div>
        </div>

        {/* Price Range */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-slate-300 uppercase tracking-wider mb-3">Price Range</p>
          <div className="flex gap-2">
            <input
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(e) => {
                const val = e.target.value;
                if (val !== '' && Number(val) < 0) return;
                setFilters({ ...filters, minPrice: val });
              }}
              placeholder="Min"
              className="w-1/2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[12px] focus:outline-none focus:border-[#0E9B00]"
            />
            <input
              type="number"
              min={filters.minPrice !== '' && Number(filters.minPrice) > 0 ? filters.minPrice : "0"}
              value={filters.maxPrice}
              onChange={(e) => {
                const val = e.target.value;
                if (val !== '' && Number(val) < 0) return;
                setFilters({ ...filters, maxPrice: val });
              }}
              placeholder="Max"
              className={`w-1/2 px-3 py-2 rounded-lg border bg-slate-50 dark:bg-slate-800 text-[12px] focus:outline-none ${
                filters.minPrice !== '' && filters.maxPrice !== '' && Number(filters.maxPrice) < Number(filters.minPrice)
                  ? 'border-red-500 focus:border-red-500'
                  : 'border-slate-200 dark:border-slate-700 focus:border-[#0E9B00]'
              }`}
            />
          </div>
          {filters.minPrice !== '' && filters.maxPrice !== '' && Number(filters.maxPrice) < Number(filters.minPrice) && (
            <p className="text-[10px] text-red-500 font-semibold mt-1">Max price must be greater than or equal to Min price.</p>
          )}
        </div>

        {/* Locality */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-slate-300 uppercase tracking-wider mb-3">Locality</p>
          <select value={filters.locality} onChange={(e) => setFilters({ ...filters, locality: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-[12px] focus:outline-none focus:border-[#0E9B00]">
            <option value="">All Localities</option>
            {HYDERABAD_LOCALITIES.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
          </select>
        </div>

        {/* Furnishing */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-slate-300 uppercase tracking-wider mb-3">Furnishing</p>
          <div className="flex flex-col gap-2">
            {filterOptions.furnishing.map((opt) => (
              <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer group">
                <div
                  className={`w-4 h-4 rounded border-[2px] flex items-center justify-center transition-colors shrink-0 ${filters.furnishing === opt.value ? 'bg-[#0E9B00] border-[#0E9B00]' : 'border-slate-300 dark:border-slate-600 group-hover:border-[#0E9B00]'}`}
                  onClick={() => setFilters({ ...filters, furnishing: filters.furnishing === opt.value ? '' : opt.value })}
                >
                  {filters.furnishing === opt.value && <FiCheck className="text-white" size={10} strokeWidth={3} />}
                </div>
                <span className="text-[13px] text-[#1D293D] dark:text-slate-300 font-medium">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Possession */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-slate-300 uppercase tracking-wider mb-3">Possession</p>
          <div className="flex flex-col gap-2">
            {filterOptions.possessionStatus.map((opt) => (
              <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer group">
                <div
                  className={`w-4 h-4 rounded border-[2px] flex items-center justify-center transition-colors shrink-0 ${filters.possessionStatus === opt.value ? 'bg-[#0E9B00] border-[#0E9B00]' : 'border-slate-300 dark:border-slate-600 group-hover:border-[#0E9B00]'}`}
                  onClick={() => setFilters({ ...filters, possessionStatus: filters.possessionStatus === opt.value ? '' : opt.value })}
                >
                  {filters.possessionStatus === opt.value && <FiCheck className="text-white" size={10} strokeWidth={3} />}
                </div>
                <span className="text-[13px] text-[#1D293D] dark:text-slate-300 font-medium">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Verified Only */}
        <div className="px-5 py-4">
          <label
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => setFilters({ ...filters, isVerified: filters.isVerified === 'true' ? '' : 'true' })}
          >
            <div
              className={`w-4 h-4 rounded border-[2px] flex items-center justify-center transition-colors shrink-0 ${filters.isVerified === 'true' ? 'bg-[#0E9B00] border-[#0E9B00]' : 'border-slate-300 dark:border-slate-600'}`}
            >
              {filters.isVerified === 'true' && <FiCheck className="text-white" size={10} strokeWidth={3} />}
            </div>
            <span className="text-[13px] font-bold text-[#1D293D] dark:text-slate-300">Verified Only</span>
          </label>
        </div>
      </div>

      {/* Apply Button */}
      <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
        <button onClick={handleFilter} className="w-full py-2.5 bg-[#0E9B00] text-white rounded-xl text-[13px] font-bold hover:bg-[#0F7715] transition-colors shadow-sm">
          Apply Filters
        </button>
      </div>
    </div>
  );
}


