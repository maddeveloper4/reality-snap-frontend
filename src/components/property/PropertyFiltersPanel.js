import { Check, X } from 'lucide-react';
import React from 'react';

import { HYDERABAD_LOCALITIES } from '@/utils/locations';

const filterOptions = {
  listingType: [{ value: 'sale', label: 'Buy / Sale' }, { value: 'rent', label: 'Rent' }, { value: 'lease', label: 'Lease' }],
  propertyType: [
    { value: 'apartment', label: 'Apartment' },
    { value: 'villa', label: 'Villa' },
    { value: 'house', label: 'House' },
    { value: 'builder_floor', label: 'Builder Floor' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'office', label: 'Office' },
    { value: 'shop', label: 'Shop / Retail' },
    { value: 'warehouse', label: 'Warehouse' },
    { value: 'showroom', label: 'Showroom' },
    { value: 'plot', label: 'Plot/Land' },
    { value: 'farmhouse', label: 'Farmhouse' },
    { value: 'farm_land', label: 'Farm Land' }
  ],
  bedrooms: [{ value: '1', label: '1 BHK' }, { value: '2', label: '2 BHK' }, { value: '3', label: '3 BHK' }, { value: '4', label: '4 BHK' }, { value: '5', label: '5+ BHK' }],
  furnishing: [{ value: 'furnished', label: 'Furnished' }, { value: 'fully-furnished', label: 'Fully Furnished' }, { value: 'semi-furnished', label: 'Semi Furnished' }, { value: 'unfurnished', label: 'Unfurnished' }],
  possessionStatus: [{ value: 'ready_to_move', label: 'Ready to Move' }, { value: 'under_construction', label: 'Under Construction' }]
};

export default function PropertyFiltersPanel({ filters, setFilters, handleFilter, showFilters }) {
  if (!showFilters) return null;

  const clearAll = () => setFilters({
    ...filters, propertyType: '', locality: '', minPrice: '', maxPrice: '',
    bedrooms: '', furnishing: '', possessionStatus: '', isVerified: '',
    city: '', nearLat: '', nearLng: '', radiusKm: ''
  });

  return (
    <div className="bg-white dark:bg-[#14223A] rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.07)] border border-slate-200 dark:border-white/5 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-white/5">
        <h3 className="text-[15px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6]">Filters</h3>
        <button onClick={clearAll} className="text-[12px] font-bold text-[#0E9B00] hover:underline">Clear All</button>
      </div>

      {/* Filter Sections */}
      <div className="overflow-y-auto max-h-[calc(100vh-220px)] custom-scrollbar">

        {/* Quick Filters */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5 space-y-3">
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.isVerified === 'true'}
              onChange={(e) => setFilters({ ...filters, isVerified: e.target.checked ? 'true' : '' })}
              className="w-4 h-4 rounded text-[#0E9B00] focus:ring-[#0E9B00] border-slate-300"
            />
            <span className="text-[13px] font-medium text-[#1D293D] dark:text-[#F5F7F6]">Verified Only</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.maxPrice === '5000000'}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.checked ? '5000000' : '' })}
              className="w-4 h-4 rounded text-[#0E9B00] focus:ring-[#0E9B00] border-slate-300"
            />
            <span className="text-[13px] font-medium text-[#1D293D] dark:text-[#F5F7F6]">Affordable Homes (Under ₹50L)</span>
          </label>
        </div>

        {/* City */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5">
          <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-[#B4BFBA] uppercase tracking-wider mb-3">City</p>
          <select value={filters.city || ''} onChange={(e) => setFilters({ ...filters, city: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] text-[12px] focus:outline-none focus:border-[#0E9B00]">
            <option value="">Any City</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Bangalore">Bangalore</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Delhi">Delhi</option>
            <option value="Pune">Pune</option>
            <option value="Chennai">Chennai</option>
          </select>
        </div>

        {/* Listing Type */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5">
          <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-[#B4BFBA] uppercase tracking-wider mb-3">Listing Type</p>
          <div className="flex flex-wrap gap-2">
            {filterOptions.listingType.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFilters({ ...filters, listingType: filters.listingType === opt.value ? '' : opt.value })}
                className={`px-3 py-1.5 rounded-full text-[12px] font-bold border transition-colors ${filters.listingType === opt.value ? 'bg-[#0E9B00] text-white border-[#0E9B00]' : 'border-slate-200 dark:border-white/5 text-[#4B566B] dark:text-[#B4BFBA] hover:border-[#0E9B00] hover:text-[#0E9B00]'}`}
              >{opt.label}</button>
            ))}
          </div>
        </div>

        {/* Property Type */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5">
          <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-[#B4BFBA] uppercase tracking-wider mb-3">Property Type</p>
          <div className="flex flex-col gap-2">
            {filterOptions.propertyType.map((opt) => (
              <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer group">
                <div
                  className={`w-4 h-4 rounded border-[2px] flex items-center justify-center transition-colors shrink-0 ${filters.propertyType === opt.value ? 'bg-[#0E9B00] border-[#0E9B00]' : 'border-slate-300 dark:border-slate-600 group-hover:border-[#0E9B00]'}`}
                  onClick={() => setFilters({ ...filters, propertyType: filters.propertyType === opt.value ? '' : opt.value })}
                >
                  {filters.propertyType === opt.value && <Check className="text-white" size={10} strokeWidth={3} />}
                </div>
                <span className="text-[13px] text-[#1D293D] dark:text-[#B4BFBA] font-medium">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* BHK */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5">
          <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-[#B4BFBA] uppercase tracking-wider mb-3">Bedrooms</p>
          <div className="flex flex-wrap gap-2">
            {filterOptions.bedrooms.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setFilters({ ...filters, bedrooms: filters.bedrooms === opt.value ? '' : opt.value })}
                className={`px-3 py-1.5 rounded-full text-[12px] font-bold border transition-colors ${filters.bedrooms === opt.value ? 'bg-[#0E9B00] text-white border-[#0E9B00]' : 'border-slate-200 dark:border-white/5 text-[#4B566B] dark:text-[#B4BFBA] hover:border-[#0E9B00] hover:text-[#0E9B00]'}`}
              >{opt.label}</button>
            ))}
          </div>
        </div>

        {/* Price Range */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5">
          <div className="flex justify-between items-center mb-3">
            <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-[#B4BFBA] uppercase tracking-wider">Price Range</p>
            <span className="text-[11px] font-bold text-[#0E9B00]">
              {Number(filters.minPrice || 0) === 0 && (!filters.maxPrice || Number(filters.maxPrice) >= 200000000)
                ? 'Any Price'
                : `₹${(Number(filters.minPrice || 0) / 100000).toFixed(1)}L - ${Number(filters.maxPrice || 200000000) >= 200000000 ? '₹20Cr+' : `₹${(Number(filters.maxPrice) / 10000000).toFixed(1)}Cr`}`}
            </span>
          </div>

          <div className="relative h-8 flex items-center justify-center my-3 px-1">
            <div className="absolute left-1 right-1 h-[3px] bg-[#E5E7EB] dark:bg-white/10 rounded-full"></div>
            <div 
              className="absolute h-[3px] bg-[#0E9B00] rounded-full"
              style={{
                left: `calc(0.25rem + ${((Number(filters.minPrice || 0)) / 200000000) * 100}%)`,
                right: `calc(0.25rem + ${100 - ((Number(filters.maxPrice || 200000000)) / 200000000) * 100}%)`
              }}
            ></div>

            <input 
              type="range" 
              min="0" 
              max="200000000" 
              step="500000"
              value={filters.minPrice || 0} 
              onChange={(e) => setFilters({...filters, minPrice: Math.min(Number(e.target.value), Number(filters.maxPrice || 200000000) - 500000)})}
              className={`absolute left-1 right-1 h-5 w-[calc(100%-0.5rem)] appearance-none bg-transparent cursor-pointer pointer-events-none ${Number(filters.minPrice || 0) > 190000000 ? 'z-50' : 'z-40'} custom-range-slider`} 
            />
            <input 
              type="range" 
              min="0" 
              max="200000000" 
              step="500000"
              value={filters.maxPrice || 200000000} 
              onChange={(e) => setFilters({...filters, maxPrice: Math.max(Number(e.target.value), Number(filters.minPrice || 0) + 500000)})}
              className={`absolute left-1 right-1 h-5 w-[calc(100%-0.5rem)] appearance-none bg-transparent cursor-pointer pointer-events-none ${Number(filters.minPrice || 0) > 190000000 ? 'z-40' : 'z-30'} custom-range-slider`} 
            />

            {/* Min Price Handle Icon */}
            <div 
              className="absolute w-4 h-4 bg-white border-2 border-[#0E9B00] rounded-full shadow-md pointer-events-none z-30 transform -translate-x-1/2 flex items-center justify-center"
              style={{ left: `calc(0.25rem + ${((Number(filters.minPrice || 0)) / 200000000) * 100}%)` }}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-[#0E9B00]"></div>
            </div>

            {/* Max Price Handle Icon */}
            <div 
              className="absolute w-4 h-4 bg-white border-2 border-[#0E9B00] rounded-full shadow-md pointer-events-none z-30 transform translate-x-1/2 flex items-center justify-center"
              style={{ right: `calc(0.25rem + ${100 - ((Number(filters.maxPrice || 200000000)) / 200000000) * 100}%)` }}
            >
              <div className="w-1.5 h-1.5 rounded-full bg-[#0E9B00]"></div>
            </div>
          </div>

          <div className="flex gap-2 mt-2">
            <input
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(e) => {
                const val = e.target.value;
                if (val !== '' && Number(val) < 0) return;
                setFilters({ ...filters, minPrice: val });
              }}
              placeholder="Min ₹"
              className="w-1/2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] text-[11px] focus:outline-none focus:border-[#0E9B00]"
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
              placeholder="Max ₹"
              className="w-1/2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] text-[11px] focus:outline-none focus:border-[#0E9B00]"
            />
          </div>
          {filters.minPrice !== '' && filters.maxPrice !== '' && Number(filters.maxPrice) < Number(filters.minPrice) && (
            <p className="text-[10px] text-red-500 font-semibold mt-1">Max price must be greater than or equal to Min price.</p>
          )}
        </div>

        {/* Furnishing */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5">
          <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-[#B4BFBA] uppercase tracking-wider mb-3">Furnishing</p>
          <div className="flex flex-col gap-2">
            {filterOptions.furnishing.map((opt) => (
              <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer group">
                <div
                  className={`w-4 h-4 rounded border-[2px] flex items-center justify-center transition-colors shrink-0 ${filters.furnishing === opt.value ? 'bg-[#0E9B00] border-[#0E9B00]' : 'border-slate-300 dark:border-slate-600 group-hover:border-[#0E9B00]'}`}
                  onClick={() => setFilters({ ...filters, furnishing: filters.furnishing === opt.value ? '' : opt.value })}
                >
                  {filters.furnishing === opt.value && <Check className="text-white" size={10} strokeWidth={3} />}
                </div>
                <span className="text-[13px] text-[#1D293D] dark:text-[#B4BFBA] font-medium">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Possession Status */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5">
          <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-[#B4BFBA] uppercase tracking-wider mb-3">Possession Status</p>
          <div className="flex flex-col gap-2">
            {filterOptions.possessionStatus.map((opt) => (
              <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer group">
                <div
                  className={`w-4 h-4 rounded border-[2px] flex items-center justify-center transition-colors shrink-0 ${filters.possessionStatus === opt.value ? 'bg-[#0E9B00] border-[#0E9B00]' : 'border-slate-300 dark:border-slate-600 group-hover:border-[#0E9B00]'}`}
                  onClick={() => setFilters({ ...filters, possessionStatus: filters.possessionStatus === opt.value ? '' : opt.value })}
                >
                  {filters.possessionStatus === opt.value && <Check className="text-white" size={10} strokeWidth={3} />}
                </div>
                <span className="text-[13px] text-[#1D293D] dark:text-[#B4BFBA] font-medium">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Locality */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5">
          <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-[#B4BFBA] uppercase tracking-wider mb-3">Locality (Hyderabad)</p>
          <select value={filters.locality} onChange={(e) => setFilters({ ...filters, locality: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] text-[12px] focus:outline-none focus:border-[#0E9B00]">
            <option value="">All Localities</option>
            {HYDERABAD_LOCALITIES.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
          </select>
        </div>

        {/* Geospatial Search */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-white/5">
          <div className="flex justify-between items-center mb-3">
            <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-[#B4BFBA] uppercase tracking-wider">Location</p>
            <button
              onClick={() => {
                if (navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition(
                    (pos) => setFilters({ ...filters, nearLat: pos.coords.latitude.toString(), nearLng: pos.coords.longitude.toString() }),
                    (err) => alert('Location error: ' + err.message)
                  );
                } else alert('Geolocation not supported.');
              }}
              className="text-[10px] font-bold text-[#0E9B00] hover:underline"
            >
              Use Current
            </button>
          </div>
          <div className="flex gap-2">
            <input
              type="number"
              step="any"
              value={filters.nearLat}
              onChange={(e) => setFilters({ ...filters, nearLat: e.target.value })}
              placeholder="Latitude"
              className="w-1/2 px-3 py-2 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] text-[12px] focus:outline-none focus:border-[#0E9B00]"
            />
            <input
              type="number"
              step="any"
              value={filters.nearLng}
              onChange={(e) => setFilters({ ...filters, nearLng: e.target.value })}
              placeholder="Longitude"
              className="w-1/2 px-3 py-2 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] text-[12px] focus:outline-none focus:border-[#0E9B00]"
            />
          </div>
        </div>

        {/* Radius */}
        <div className="px-5 py-4">
          <p className="text-[11px] font-extrabold text-[#1D293D] dark:text-[#B4BFBA] uppercase tracking-wider mb-3">Search Radius (km)</p>
          <input
            type="number"
            min="0"
            value={filters.radiusKm}
            onChange={(e) => setFilters({ ...filters, radiusKm: e.target.value })}
            placeholder="e.g. 10"
            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] text-[12px] focus:outline-none focus:border-[#0E9B00]"
          />
        </div>
      </div>

      {/* Apply Button */}
      <div className="px-5 py-4 border-t border-slate-100 dark:border-white/5 bg-white dark:bg-[#14223A]">
        <button onClick={handleFilter} className="w-full py-2.5 bg-[#0E9B00] text-white rounded-xl text-[13px] font-bold hover:bg-[#0F7715] transition-colors shadow-sm">
          Apply Filters
        </button>
      </div>
    </div>
  );
}

