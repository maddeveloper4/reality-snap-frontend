import { useState } from 'react';
import FloatingSearchBar from '@/components/common/FloatingSearchBar';
import { FiMapPin, FiSearch, FiX } from 'react-icons/fi';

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
  setShowFilters,
}) {
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const propertyTypes = [
    { value: '', label: 'Property Types' },
    { value: 'apartment', label: 'Apartment' },
    { value: 'villa', label: 'Villa' },
    { value: 'house', label: 'House' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'plot', label: 'Plot' },
    { value: 'land', label: 'Land' },
  ];

  return (
    <div className="relative w-full">
      <div className="absolute top-0 left-0 right-0 h-[calc(100vh-64px)] z-0 overflow-hidden">
        <img
          src={isRent ? "https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/rent-hero.jpg" : "https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/hero-bg.png"}
          alt="Hero Background"
          className="w-full h-full object-cover"
          onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1920&q=80'; }}
        />
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0, 44, 27, 0.43)' }}></div>
      </div>

      <div className="relative z-10 h-[calc(50vh-32px)] flex flex-col items-center justify-end px-4 text-center pb-8">
        <h1 className="text-4xl md:text-[64px] font-bold text-white mb-4 drop-shadow-md leading-tight">
          {heroData.title}
        </h1>
        <p className="text-base md:text-[24px] text-white/90 drop-shadow max-w-4xl leading-relaxed">
          {heroData.subtitle}
        </p>
      </div>

      <div className="relative z-50">
        <FloatingSearchBar>
          {(isFloating) => (
            <div
              className="w-full mx-auto bg-white dark:bg-slate-900 shadow-[0_8px_30px_rgba(0,0,0,0.12)] rounded-[16px]"
              style={{
                maxWidth: '896px',
                padding: isFloating ? '16px 24px' : '40px 24px 24px 24px',
                gap: '20px',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* Tabs */}
              <div className="flex gap-3 flex-wrap">
                <button
                  onClick={() => handleTabClick({ listingType: 'rent', propertyType: '', possessionStatus: '' })}
                  className={`px-5 py-2 text-sm font-bold rounded-full transition-colors ${isRent && !filters.propertyType && !filters.possessionStatus ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-slate-200'}`}
                >
                  Rent
                </button>
                <button
                  onClick={() => handleTabClick({ propertyType: 'commercial', possessionStatus: '' })}
                  className={`px-5 py-2 text-sm font-bold rounded-full transition-colors ${filters.propertyType === 'commercial' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-slate-200'}`}
                >
                  Commercial
                </button>
                <button
                  onClick={() => handleTabClick({ propertyType: '', possessionStatus: 'ready_to_move' })}
                  className={`px-5 py-2 text-sm font-bold rounded-full transition-colors ${filters.possessionStatus === 'ready_to_move' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 text-slate-700 dark:text-slate-200'}`}
                >
                  New Homes
                </button>
              </div>

              {/* Search row */}
              <form onSubmit={handleFilter} className="flex flex-col md:flex-row gap-4 relative z-20">
                <div className="flex-1 flex items-center border border-slate-300 dark:border-slate-700 rounded-[8px] h-[54px] relative">

                  {/* Property Types Dropdown */}
                  <div className="relative h-full">
                    <div
                      onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                      className="flex items-center gap-2 px-4 h-full border-r border-slate-300 dark:border-slate-700 text-[14px] font-bold text-[#1D293D] dark:text-slate-200 shrink-0 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-l-[8px] select-none"
                    >
                      <span>
                        {filters.propertyType
                          ? propertyTypes.find(t => t.value === filters.propertyType)?.label || 'Property Types'
                          : 'Property Types'}
                      </span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    </div>
                    {showTypeDropdown && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setShowTypeDropdown(false)}></div>
                        <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-100 dark:border-slate-800 py-2 z-50">
                          {propertyTypes.map((type) => (
                            <div
                              key={type.value}
                              onClick={() => { setFilters({ ...filters, propertyType: type.value }); setShowTypeDropdown(false); }}
                              className={`px-4 py-2 text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 ${filters.propertyType === type.value ? 'text-[#0E9B00] font-bold bg-[#ECFCE6]' : 'text-slate-700 dark:text-slate-300'}`}
                            >
                              {type.label}
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Search Input */}
                  <div className="flex-1 flex items-center px-4 relative h-full">
                    <FiMapPin className="text-[#999999] mr-3 shrink-0" size={18} />
                    <input
                      type="text"
                      value={filters.search || filters.locality || ''}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value, locality: '' })}
                      onFocus={() => setIsSearchFocused(true)}
                      onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                      placeholder="Search by location, landmark..."
                      className="w-full h-full bg-transparent text-[14px] focus:outline-none text-[#1D293D] dark:text-white placeholder-[#999999]"
                    />
                    {(filters.search || filters.locality) && (
                      <button type="button" onClick={() => setFilters({ ...filters, search: '', locality: '' })} className="absolute right-3 text-slate-400 hover:text-slate-600 focus:outline-none">
                        <FiX size={16} />
                      </button>
                    )}
                  </div>

                  {/* Autocomplete dropdown */}
                  {isSearchFocused && frequentSearches && (
                    <div className="absolute top-[110%] left-0 w-full bg-white dark:bg-slate-900 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-slate-100 dark:border-slate-800/50 p-4 z-[60] flex flex-col gap-4 text-left max-h-[350px] overflow-y-auto">
                      {frequentSearches.trendingLocalities?.length > 0 && (
                        <div>
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Trending Localities</h4>
                          <div className="flex flex-wrap gap-2">
                            {frequentSearches.trendingLocalities.map((loc, i) => (
                              <button key={i} type="button" onClick={() => { setFilters({ ...filters, locality: loc.locality }); setIsSearchFocused(false); }} className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-lg text-sm text-slate-700 transition-colors cursor-pointer">
                                <FiMapPin className="inline mr-1 text-slate-400" size={12} /> {loc.locality}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      {frequentSearches.popularCategories?.length > 0 && (
                        <div>
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Popular Searches</h4>
                          <div className="flex flex-col gap-1">
                            {frequentSearches.popularCategories.map((cat, i) => (
                              <button key={i} type="button" onClick={() => { setFilters({ ...filters, [cat.type]: cat.query }); setIsSearchFocused(false); }} className="px-3 py-2 text-left hover:bg-slate-50 rounded-lg text-sm text-slate-700 transition-colors flex items-center justify-between">
                                <span><FiSearch className="inline mr-2 text-slate-400" size={14} /> {cat.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Search Button */}
                <button type="submit" className="px-8 h-[54px] bg-[#0E9B00] text-white text-[16px] font-bold rounded-[8px] hover:bg-[#0F7715] transition-colors flex items-center justify-center gap-2 shrink-0">
                  <FiSearch size={20} strokeWidth={2.5} /> Search
                </button>
              </form>
            </div>
          )}
        </FloatingSearchBar>
      </div>
      <div className="h-[calc(50vh-160px)]"></div>
    </div>
  );
}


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
  setShowFilters,
}) {
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const propertyTypes = [
    { value: '', label: 'All Types' },
    { value: 'apartment', label: 'Apartment' },
    { value: 'villa', label: 'Villa' },
    { value: 'house', label: 'House' },
    { value: 'commercial', label: 'Commercial' },
    { value: 'plot', label: 'Plot' },
    { value: 'land', label: 'Land' },
  ];

  return (
    <div className="relative w-full">
      <div className="absolute top-0 left-0 right-0 h-[calc(100vh-64px)] z-0 overflow-hidden">
        <img
          src={isRent ? "https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/rent-hero.jpg" : "https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/hero-bg.png"}
          alt="Hero Background"
          className="w-full h-full object-cover"
          onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1920&q=80'; }}
        />
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0, 44, 27, 0.43)' }}></div>
      </div>

      <div className="relative z-10 h-[calc(50vh-32px)] flex flex-col items-center justify-end px-4 text-center pb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-md">
          {heroData.title}
        </h1>
        <p className="text-sm md:text-base text-white/90 drop-shadow max-w-2xl leading-relaxed">
          {heroData.subtitle}
        </p>
      </div>

      <div className="relative z-50">
        <FloatingSearchBar>
          {(isFloating) => (
            <div className={`w-full max-w-[1000px] mx-auto bg-white dark:bg-slate-900 transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.12)] ${isFloating ? 'p-3 md:p-4 rounded-xl border border-slate-200 dark:border-slate-800' : 'p-6 md:p-8 rounded-2xl w-[95%]'}`}>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => handleTabClick({ listingType: 'sale', propertyType: '', possessionStatus: '' })}
                  className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${!isRent && !filters.propertyType && !filters.possessionStatus ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'}`}>
                  Buy
                </button>
                <button
                  onClick={() => handleTabClick({ listingType: 'rent', propertyType: '', possessionStatus: '' })}
                  className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${isRent && !filters.propertyType && !filters.possessionStatus ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'}`}>
                  Rent
                </button>
                <button
                  onClick={() => handleTabClick({ propertyType: 'commercial', possessionStatus: '' })}
                  className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${filters.propertyType === 'commercial' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'}`}>
                  Commercial
                </button>
                <button
                  onClick={() => handleTabClick({ propertyType: '', possessionStatus: 'ready_to_move' })}
                  className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${filters.possessionStatus === 'ready_to_move' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'}`}>
                  New Homes
                </button>
                <button
                  onClick={() => handleTabClick({ propertyType: 'plot', possessionStatus: '' })}
                  className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${filters.propertyType === 'plot' || filters.propertyType === 'land' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'}`}>
                  Plot/Land
                </button>
              </div>

              <form onSubmit={handleFilter} className="flex flex-col md:flex-row gap-4 relative z-20 mt-6">
                <div className="flex-1 flex items-center border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 relative shadow-sm">
                  
                  {/* Property Types Dropdown */}
                  <div className="relative hidden md:flex h-full">
                    <div 
                      onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                      className="flex items-center px-4 h-full border-r border-slate-200 dark:border-slate-700 text-sm font-semibold text-[#1D293D] dark:text-slate-200 shrink-0 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-l-xl"
                    >
                      <span className="mr-2">
                        {filters.propertyType 
                          ? propertyTypes.find(t => t.value === filters.propertyType)?.label || 'Property Types'
                          : 'Property Types'}
                      </span>
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
                    </div>
                    {showTypeDropdown && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setShowTypeDropdown(false)}></div>
                        <div className="absolute top-full left-0 mt-2 w-48 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-100 dark:border-slate-800 py-2 z-50">
                          {propertyTypes.map((type) => (
                            <div 
                              key={type.value}
                              onClick={() => {
                                setFilters({ ...filters, propertyType: type.value });
                                setShowTypeDropdown(false);
                              }}
                              className={`px-4 py-2 text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 ${filters.propertyType === type.value ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10' : 'text-slate-700 dark:text-slate-300'}`}
                            >
                              {type.label}
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex-1 flex items-center relative pl-4 md:pl-0">
                    <FiMapPin className="text-slate-400 ml-4 hidden md:block" />
                    <input
                      type="text"
                      value={filters.search || filters.locality || ''}
                      onChange={(e) => setFilters({ ...filters, search: e.target.value, locality: '' })}
                      onFocus={() => setIsSearchFocused(true)}
                      onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                      placeholder="Search by location, landmark or project..."
                      className="w-full pl-8 md:pl-4 pr-10 bg-transparent text-sm focus:outline-none text-slate-900 dark:text-white py-3.5 placeholder:text-[#626A78]"
                    />
                    <FiMapPin className="text-slate-400 absolute left-4 md:hidden" />
                    {(filters.search || filters.locality) && (
                      <button type="button" onClick={() => setFilters({ ...filters, search: '', locality: '' })} className="absolute right-4 text-slate-400 hover:text-slate-600 dark:text-slate-400 focus:outline-none flex items-center justify-center p-1">
                        <FiX size={16} />
                      </button>
                    )}
                  </div>

                  {/* Search Button integrated inside the input wrapper */}
                  <div className="pr-1.5 py-1.5 shrink-0 hidden md:block">
                    <button type="submit" className="px-6 py-2.5 bg-[#0E9B00] text-white font-bold rounded-lg hover:bg-[#0c8500] transition-colors flex items-center justify-center gap-2 text-sm shadow-sm">
                      <FiSearch size={14} /> Search
                    </button>
                  </div>

                  {isSearchFocused && frequentSearches && (
                    <div className="absolute top-[110%] left-0 w-full bg-white dark:bg-slate-900 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-slate-100 dark:border-slate-800/50 p-4 z-[60] flex flex-col gap-4 text-left max-h-[350px] overflow-y-auto">
                      {frequentSearches.trendingLocalities?.length > 0 && (
                        <div>
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Trending Localities</h4>
                          <div className="flex flex-wrap gap-2">
                            {frequentSearches.trendingLocalities.map((loc, i) => (
                              <button key={i} type="button" onClick={() => { setFilters({ ...filters, locality: loc.locality }); setIsSearchFocused(false); }} className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:bg-slate-800 border border-slate-100 dark:border-slate-800/50 rounded-lg text-sm text-slate-700 dark:text-slate-300 transition-colors cursor-pointer">
                                <FiMapPin className="inline mr-1 text-slate-400" size={12} /> {loc.locality}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {frequentSearches.popularCategories?.length > 0 && (
                        <div>
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Popular Searches</h4>
                          <div className="flex flex-col gap-1">
                            {frequentSearches.popularCategories.map((cat, i) => (
                              <button key={i} type="button" onClick={() => { setFilters({ ...filters, [cat.type]: cat.query }); setIsSearchFocused(false); }} className="px-3 py-2 text-left hover:bg-slate-50 dark:bg-slate-800/50 rounded-lg text-sm text-slate-700 dark:text-slate-300 transition-colors flex items-center justify-between">
                                <span><FiSearch className="inline mr-2 text-slate-400" size={14} /> {cat.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Mobile Search Button */}
                <button type="submit" className="md:hidden w-full px-8 bg-[#0E9B00] text-white font-bold rounded-xl hover:bg-[#0F7715] transition-colors py-3.5 flex items-center justify-center gap-2">
                  <FiSearch size={16} /> Search
                </button>
              </form>
            </div>
          )}
        </FloatingSearchBar>
      </div>
      <div className="h-[calc(50vh-160px)]"></div>
    </div>
  );
}
