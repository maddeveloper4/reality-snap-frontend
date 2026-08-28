import React from 'react';
import { FiCheck } from 'react-icons/fi';
import { HYDERABAD_LOCALITIES } from '@/utils/locations';

const filterOptions = {
  propertyType: [{ value: 'apartment', label: 'Apartment' }, { value: 'villa', label: 'Villa' }, { value: 'house', label: 'House' }, { value: 'commercial', label: 'Commercial' }, { value: 'land', label: 'Land' }],
  bedrooms: [{ value: '1', label: '1 BHK' }, { value: '2', label: '2 BHK' }, { value: '3', label: '3 BHK' }, { value: '4', label: '4 BHK' }, { value: '5', label: '5+ BHK' }],
  furnishing: [{ value: 'furnished', label: 'Furnished' }, { value: 'fully-furnished', label: 'Fully Furnished' }, { value: 'semi-furnished', label: 'Semi Furnished' }, { value: 'unfurnished', label: 'Unfurnished' }],
  possessionStatus: [{ value: 'ready_to_move', label: 'Ready to Move' }, { value: 'under_construction', label: 'Under Construction' }]
};

export default function PropertyFiltersPanel({ filters, setFilters, handleFilter, showFilters }) {
  if (!showFilters) return null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 mb-8 animate-slide-up">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        <div>
          <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Property Type</label>
          <select value={filters.propertyType} onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:border-[#0E9B00]">
            <option value="">All Types</option>
            {filterOptions.propertyType.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Locality</label>
          <select value={filters.locality} onChange={(e) => setFilters({ ...filters, locality: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:border-[#0E9B00]">
            <option value="">All Localities</option>
            {HYDERABAD_LOCALITIES.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Min Price</label>
          <input type="number" value={filters.minPrice} onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })} placeholder="Min" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:border-[#0E9B00]" />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Max Price</label>
          <input type="number" value={filters.maxPrice} onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })} placeholder="Max" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:border-[#0E9B00]" />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Bedrooms</label>
          <select value={filters.bedrooms} onChange={(e) => setFilters({ ...filters, bedrooms: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:border-[#0E9B00]">
            <option value="">Any</option>
            {filterOptions.bedrooms.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Furnishing</label>
          <select value={filters.furnishing} onChange={(e) => setFilters({ ...filters, furnishing: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:border-[#0E9B00]">
            <option value="">Any</option>
            {filterOptions.furnishing.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Possession</label>
          <select value={filters.possessionStatus} onChange={(e) => setFilters({ ...filters, possessionStatus: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-sm focus:outline-none focus:border-[#0E9B00]">
            <option value="">Any</option>
            {filterOptions.possessionStatus.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
        </div>
        <div className="flex items-end pb-2">
          <label className="flex items-center gap-2 text-sm font-bold text-[#1D293D] cursor-pointer">
            <div className={`w-4 h-4 rounded border flex items-center justify-center ${filters.isVerified === 'true' ? 'bg-[#0E9B00] border-[#0E9B00]' : 'border-slate-300 dark:border-slate-700'}`}>
              {filters.isVerified === 'true' && <FiCheck className="text-white size-3" />}
            </div>
            <input type="checkbox" checked={filters.isVerified === 'true'} onChange={(e) => setFilters({ ...filters, isVerified: e.target.checked ? 'true' : '' })} className="hidden" />
            Verified Only
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-6 pt-6 border-t border-slate-100 dark:border-slate-800/50">
        <button onClick={() => { setFilters({ ...filters, propertyType: '', locality: '', minPrice: '', maxPrice: '', bedrooms: '', furnishing: '', possessionStatus: '', isVerified: '' }); }} className="px-6 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold text-[#4B566B] hover:bg-slate-50 dark:bg-slate-800/50">
          Clear Filters
        </button>
        <button onClick={handleFilter} className="px-6 py-2.5 bg-[#0E9B00] text-white rounded-xl text-sm font-bold hover:bg-[#0F7715]">
          Apply Filters
        </button>
      </div>
    </div>
  );
}
