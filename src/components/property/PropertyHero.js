import { MapPin, Search, X } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import FloatingSearchBar from '@/components/common/FloatingSearchBar';

export default function PropertyHero({
  isRent,
  heroData,
  filters,
  setFilters,
  handleTabClick,
  handleFilter,
  isSearchFocused,
  setIsSearchFocused,
  frequentSearches,
  setShowFilters
}) {
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const dropdownRef = useRef(null);
  const searchContainerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowTypeDropdown(false);
      }
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showTypeDropdown, setIsSearchFocused]);

  const residentialTypes = [
    { value: '', label: 'All Residential' },
    { value: 'apartment', label: 'Apartment' },
    { value: 'villa', label: 'Villa' },
    { value: 'house', label: 'House' },
    { value: 'builder_floor', label: 'Builder Floor' },
    { value: 'farmhouse', label: 'Farmhouse' },
    { value: 'penthouse', label: 'Penthouse' },
    { value: 'studio', label: 'Studio' },
  ];

  const commercialTypes = [
    { value: 'commercial', label: 'All Commercial' },
    { value: 'builder_floor', label: 'Builder Floor' },
    { value: 'office', label: 'Offices / Retail' },
    { value: 'warehouse', label: 'Warehouses' },
    { value: 'shop', label: 'Showrooms' },
    { value: 'coworking', label: 'Coworking Spaces' },
  ];

  const plotTypes = [
    { value: 'plot', label: 'All Plot/Land' },
    { value: 'residential_plot', label: 'Residential Plot' },
    { value: 'commercial_plot', label: 'Commercial Land/Plot' },
    { value: 'agricultural_land', label: 'Agricultural / Farm Land' },
    { value: 'industrial_plot', label: 'Industrial Plot' },
  ];

  const isCommercialTab = filters.propertyType === 'commercial' || ['office', 'shop', 'warehouse', 'factory'].includes(filters.propertyType);
  const isPlotTab = filters.propertyType === 'plot' || filters.propertyType === 'land' || filters.propertyType === 'plot_land' || ['residential_plot', 'commercial_plot', 'agricultural_land', 'industrial_plot'].includes(filters.propertyType);

  const currentPropertyTypes = isCommercialTab 
    ? commercialTypes 
    : isPlotTab 
      ? plotTypes 
      : residentialTypes;

  const selectedTypeLabel = (() => {
    const current = currentPropertyTypes.find(t => t.value === filters.propertyType);
    if (current) return current.label;
    if (isCommercialTab) return 'Commercial';
    if (isPlotTab) return 'Plot/Land';
    return 'Property Types';
  })();

  const handleLocalitySelect = (localityName) => {
    setIsSearchFocused(false);
    const updates = { locality: localityName, search: '', page: 1 };
    setFilters({ ...filters, ...updates });
    if (handleTabClick) {
      handleTabClick(updates);
    } else if (handleFilter) {
      handleFilter(null, { ...filters, ...updates });
    }
  };

  const handlePopularSearchSelect = (cat) => {
    setIsSearchFocused(false);
    const labelText = cat.label || cat.query || '';
    let updates = { search: labelText, locality: '', page: 1 };
    if (cat.type === 'propertyType') {
      const raw = String(cat.query || cat.label || '').toLowerCase();
      let pType = raw.replace(/\s+/g, '_');
      if (pType.includes('apartment')) pType = 'apartment';
      else if (pType.includes('villa')) pType = 'villa';
      else if (pType.includes('builder_floor') || pType.includes('builder')) pType = 'builder_floor';
      else if (pType.includes('plot') || pType.includes('land')) pType = 'plot';
      else if (pType.includes('commercial')) pType = 'commercial';
      updates.propertyType = pType;
    } else {
      updates.propertyType = '';
    }
    setFilters({ ...filters, ...updates });
    if (handleTabClick) {
      handleTabClick(updates);
    } else if (handleFilter) {
      handleFilter(null, { ...filters, ...updates });
    }
  };

  const defaultLocalities = [
    { locality: 'Hitec City' },
    { locality: 'Gachibowli' },
    { locality: 'Madhapur' },
    { locality: 'Jubilee Hills' },
    { locality: 'Banjara Hills' },
    { locality: 'Kondapur' },
  ];

  const defaultPopularCategories = [
    { label: 'Apartments in Hyderabad', query: 'Apartment', type: 'propertyType' },
    { label: 'Luxury Villas', query: 'Villa', type: 'propertyType' },
    { label: 'Independent Builder Floors', query: 'Builder Floor', type: 'propertyType' },
    { label: 'Residential Plots & Lands', query: 'Plot', type: 'propertyType' },
    { label: 'Commercial Spaces & Offices', query: 'Commercial', type: 'propertyType' },
  ];

  const activeLocalities = (frequentSearches?.trendingLocalities?.length > 0)
    ? frequentSearches.trendingLocalities
    : (Array.isArray(frequentSearches) && frequentSearches.length > 0 ? frequentSearches : defaultLocalities);

  const activePopularCategories = (frequentSearches?.popularCategories?.length > 0)
    ? frequentSearches.popularCategories
    : defaultPopularCategories;

  return (
    <div className="relative z-20 flex flex-col justify-center items-center w-full min-h-[70vh] min-h-[580px] md:min-h-[640px] py-18 md:py-24">
      <div className="absolute inset-0 z-0">
        <img
          src={isRent ? "https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/rent-hero.jpg" : "https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/hero-bg.png"}
          alt="Hero Background"
          className="w-full h-full object-cover"
          onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1920&q=80'; }}
        />
        <div className="absolute inset-0 bg-slate-900/40 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/60"></div>
      </div>

      <div className="relative z-[100] w-full max-w-[1100px] mx-auto px-4 text-white text-center flex flex-col items-center">
        <h1 suppressHydrationWarning className="text-3xl md:text-5xl font-bold text-white mb-3 drop-shadow-md leading-tight">
          {heroData.title}
        </h1>
        <p suppressHydrationWarning className="text-sm md:text-base font-medium text-white/90 drop-shadow-md max-w-2xl text-center mb-6">
          {heroData.subtitle}
        </p>

        <div className="w-full flex justify-center">
        <FloatingSearchBar>
          {(isFloating) => (
            <div
              className="w-full mx-auto bg-white dark:bg-[#14223A] shadow-[0_8px_30px_rgba(0,0,0,0.12)] rounded-[16px]"
              style={{
                maxWidth: '896px',
                padding: isFloating ? '14px 20px' : '20px 24px',
                gap: '14px',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* Tabs */}
              <div className="flex gap-3 flex-wrap">
                {isRent ? (
                  // Rent page tabs
                  <>
                    <button
                      onClick={() => handleTabClick({ listingType: 'rent', propertyType: '', possessionStatus: '' })}
                      className={`px-5 py-2 text-sm font-bold rounded-full transition-colors ${isRent && !filters.propertyType && !filters.possessionStatus ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-[#F5F7F6]'}`}
                    >
                      Residential
                    </button>
                    <button
                      onClick={() => handleTabClick({ listingType: 'rent', propertyType: 'commercial', possessionStatus: '' })}
                      className={`px-5 py-2 text-sm font-bold rounded-full transition-colors ${filters.propertyType === 'commercial' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-[#F5F7F6]'}`}
                    >
                      Commercial
                    </button>
                    <button
                      onClick={() => handleTabClick({ listingType: 'rent', propertyType: 'plot', possessionStatus: '' })}
                      className={`px-5 py-2 text-sm font-bold rounded-full transition-colors ${filters.propertyType === 'plot' || filters.propertyType === 'land' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-[#F5F7F6]'}`}
                    >
                      Plot/Land
                    </button>
                  </>
                ) : (
                  // Buy page tabs
                  <>
                    <button
                      onClick={() => handleTabClick({ listingType: 'sale', propertyType: '', possessionStatus: '' })}
                      className={`px-5 py-2 text-sm font-bold rounded-full transition-colors ${!isRent && !filters.propertyType && !filters.possessionStatus ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-[#F5F7F6]'}`}
                    >
                      Residential
                    </button>
                    <button
                      onClick={() => handleTabClick({ listingType: 'sale', propertyType: 'commercial', possessionStatus: '' })}
                      className={`px-5 py-2 text-sm font-bold rounded-full transition-colors ${filters.propertyType === 'commercial' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-[#F5F7F6]'}`}
                    >
                      Commercial
                    </button>
                    <button
                      onClick={() => handleTabClick({ listingType: 'sale', propertyType: 'plot', possessionStatus: '' })}
                      className={`px-5 py-2 text-sm font-bold rounded-full transition-colors ${filters.propertyType === 'plot' || filters.propertyType === 'land' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-[#F5F7F6]'}`}
                    >
                      Plot/Land
                    </button>
                    <button
                      onClick={() => handleTabClick({ listingType: 'sale', propertyType: '', possessionStatus: 'new_projects' })}
                      className={`px-5 py-2 text-sm font-bold rounded-full transition-colors ${!isRent && (filters.possessionStatus === 'new_projects' || filters.possessionStatus === 'under_construction') ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-[#F5F7F6]'}`}
                    >
                      New Projects
                    </button>
                  </>
                )}
              </div>

              {/* Search row */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setIsSearchFocused(false);
                  if (handleFilter) {
                    handleFilter(e);
                  }
                }}
                className="flex flex-col md:flex-row gap-4 relative z-20"
              >
                <div
                  ref={searchContainerRef}
                  className={`flex-1 flex items-center border rounded-[12px] h-[53px] relative transition-all duration-200 bg-white dark:bg-[#14223A] ${
                    isSearchFocused
                      ? 'border-[#0E9B00] ring-2 ring-[#0E9B00]/30 shadow-sm'
                      : 'border-slate-300 dark:border-white/10 hover:border-slate-400 dark:hover:border-white/20'
                  }`}
                >
                  {/* Property Types Dropdown */}
                  <div ref={dropdownRef} className="relative h-full">
                    <button
                      type="button"
                      onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                      className="flex items-center gap-2 pl-4 pr-3.5 h-full border-r border-slate-300 dark:border-white/10 text-[14px] font-bold text-[#1D293D] dark:text-[#F5F7F6] shrink-0 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-l-[11px] select-none transition-colors focus:outline-none"
                    >
                      <span className="whitespace-nowrap">{selectedTypeLabel}</span>
                      <svg className={`transition-transform duration-200 text-slate-500 ${showTypeDropdown ? 'rotate-180' : ''}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                    </button>
                    {showTypeDropdown && (
                      <div
                        className="absolute top-full left-0 mt-2 w-56 bg-white dark:bg-[#14223A] rounded-xl shadow-xl border border-slate-200 dark:border-white/10 py-2 z-[60] animate-in fade-in zoom-in-95 duration-100"
                        role="listbox"
                        aria-label="Property Types"
                      >
                        {currentPropertyTypes.map((type) => {
                          const isSelected = filters.propertyType === type.value || (!filters.propertyType && type.value === '');
                          return (
                            <button
                              type="button"
                              role="option"
                              aria-selected={isSelected}
                              key={type.value}
                              onClick={() => {
                                const newPropertyType = type.value;
                                setFilters({ ...filters, propertyType: newPropertyType });
                                setShowTypeDropdown(false);
                                if (handleTabClick) {
                                  handleTabClick({ propertyType: newPropertyType });
                                } else if (handleFilter) {
                                  handleFilter(null, { ...filters, propertyType: newPropertyType });
                                }
                              }}
                              className={`w-full text-left px-4 py-2.5 text-sm cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 ${isSelected ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10' : 'text-slate-700 dark:text-[#B4BFBA]'}`}
                            >
                              {type.label}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Search Input */}
                  <div className="flex-1 flex items-center px-4 relative h-full">
                    <MapPin className="text-[#999999] mr-2.5 shrink-0" size={18} />
                    <input
                      type="text"
                      value={filters.search || filters.locality || ''}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value, locality: '' })}
                      onFocus={() => setIsSearchFocused(true)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          setIsSearchFocused(false);
                        }
                      }}
                      placeholder="Search by location, landmark..."
                      className="w-full h-full bg-transparent text-[14px] outline-none border-none focus:outline-none focus:ring-0 text-[#1D293D] dark:text-[#F5F7F6] placeholder-[#999999]"
                    />
                    {(filters.search || filters.locality) && (
                      <button
                        type="button"
                        onClick={() => {
                          const cleared = { locality: '', search: '', page: 1 };
                          setFilters({ ...filters, ...cleared });
                          if (handleTabClick) handleTabClick(cleared);
                          else if (handleFilter) handleFilter(null, { ...filters, ...cleared });
                        }}
                        className="absolute right-3 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer p-1"
                        aria-label="Clear search"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>

                  {/* Autocomplete dropdown */}
                  {isSearchFocused && (
                    <div
                      onMouseDown={(e) => e.preventDefault()}
                      className="absolute top-[110%] left-0 w-full bg-white dark:bg-[#14223A] rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-slate-100 dark:border-white/5 p-4 z-[60] flex flex-col gap-4 text-left max-h-[350px] overflow-y-auto"
                    >
                      {activeLocalities.length > 0 && (
                        <div>
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Trending Localities</h4>
                          <div className="flex flex-wrap gap-2">
                            {activeLocalities.map((loc, i) => {
                              const locName = typeof loc === 'string' ? loc : (loc.locality || loc.name || loc.label);
                              if (!locName) return null;
                              return (
                                <button
                                  key={i}
                                  type="button"
                                  onClick={() => handleLocalitySelect(locName)}
                                  className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-100 dark:border-white/5 rounded-lg text-sm text-slate-700 dark:text-[#F5F7F6] transition-colors cursor-pointer flex items-center gap-1.5 hover:text-[#0E9B00] dark:hover:text-[#22c55e]"
                                >
                                  <MapPin className="inline text-slate-400" size={12} /> {locName}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                      {activePopularCategories.length > 0 && (
                        <div>
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Popular Searches</h4>
                          <div className="flex flex-col gap-1">
                            {activePopularCategories.map((cat, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => handlePopularSearchSelect(cat)}
                                className="px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-sm text-slate-700 dark:text-[#F5F7F6] transition-colors flex items-center justify-between cursor-pointer hover:text-[#0E9B00] dark:hover:text-[#22c55e]"
                              >
                                <span><Search className="inline mr-2 text-slate-400" size={14} /> {cat.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Search Button */}
                <button type="submit" className="px-8 h-[54px] bg-[#0E9B00] text-white text-[16px] font-bold rounded-[8px] hover:bg-[#0F7715] transition-colors flex items-center justify-center gap-2 shrink-0 w-full md:w-auto">
                  <Search size={20} strokeWidth={2.5} /> Search
                </button>
              </form>
            </div>
          )}
        </FloatingSearchBar>
        </div>
      </div>
    </div>
  );
}
