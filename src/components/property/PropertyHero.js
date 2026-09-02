import React from 'react';
import FloatingSearchBar from '@/components/common/FloatingSearchBar';
import { FiMapPin, FiSearch, FiX, FiFilter } from 'react-icons/fi';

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
  return (
    <>
      <div className="absolute top-0 left-0 right-0 h-[calc(100vh-64px)] z-0">
        <img
          src={isRent ? "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1920&q=80" : "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1920&q=80"}
          alt="Hero Background"
          className="w-full h-full object-cover"
          onError={(e) => e.target.src = 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1920&q=80'}
        />
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0, 44, 27, 0.43)' }}></div>
      </div>

      <div className="h-[calc(50vh-32px)] flex flex-col items-center justify-end px-4 text-center pb-8">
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
                  onClick={() => handleTabClick({ propertyType: 'land', possessionStatus: '' })}
                  className={`px-6 py-2 text-sm font-semibold rounded-full transition-colors ${filters.propertyType === 'land' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200'}`}>
                  Plot/Land
                </button>
              </div>

              <form onSubmit={handleFilter} className="flex flex-col md:flex-row gap-4 relative z-20 mt-6">
                <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full md:w-auto shrink-0 border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => setFilters({ ...filters, propertyType: '' })}
                    className={`flex-1 md:flex-none px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${(!filters.propertyType || ['apartment', 'villa', 'house', 'residential'].includes(filters.propertyType)) ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                  >
                    Residential
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilters({ ...filters, propertyType: 'commercial' })}
                    className={`flex-1 md:flex-none px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${filters.propertyType === 'commercial' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                  >
                    Commercial
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilters({ ...filters, propertyType: 'land' })}
                    className={`flex-1 md:flex-none px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${filters.propertyType === 'land' ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
                  >
                    Land Plots
                  </button>
                </div>

                <div className="flex-1 flex items-center px-4 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 relative">
                  <FiMapPin className="text-slate-400 absolute left-4" />
                  <input
                    type="text"
                    value={filters.search || filters.locality || ''}
                    onChange={(e) => setFilters({ ...filters, search: e.target.value, locality: '' })}
                    onFocus={() => setIsSearchFocused(true)}
                    onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                    placeholder="Search by location, landmark or project..."
                    className={`w-full pl-8 pr-10 bg-transparent text-sm focus:outline-none text-slate-900 dark:text-white py-3.5 placeholder:text-slate-400`}
                  />
                  {(filters.search || filters.locality) && (
                    <button type="button" onClick={() => setFilters({ ...filters, search: '', locality: '' })} className="absolute right-4 text-slate-400 hover:text-slate-600 dark:text-slate-400 focus:outline-none flex items-center justify-center p-1">
                      <FiX size={16} />
                    </button>
                  )}

                  {isSearchFocused && frequentSearches && (
                    <div className="absolute top-[110%] left-0 w-full md:w-[450px] bg-white dark:bg-slate-900 rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.1)] border border-slate-100 dark:border-slate-800/50 p-4 z-[60] flex flex-col gap-4 text-left max-h-[350px] overflow-y-auto">
                      {frequentSearches.trendingLocalities?.length > 0 && (
                        <div>
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Trending Localities</h4>
                          <div className="flex flex-wrap gap-2">
                            {frequentSearches.trendingLocalities.map((loc, i) => (
                              <button key={i} type="button" onClick={() => { setFilters({ ...filters, locality: loc.locality }); setIsSearchFocused(false); }} className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:bg-slate-800 border border-slate-100 dark:border-slate-800/50 rounded-lg text-sm text-slate-700 dark:text-slate-300 transition-colors">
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

                <div className="flex gap-2 w-full md:w-auto shrink-0 mt-4 md:mt-0">
                  <button type="button" onClick={() => { setShowFilters(true); window.scrollTo({ top: 500, behavior: 'smooth' }); }} className="flex-1 md:w-auto px-6 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-200 dark:bg-slate-700 transition-colors py-3.5 border border-slate-200 dark:border-slate-800 flex items-center justify-center gap-2">
                    <FiFilter size={16} /> Filters
                  </button>
                  <button type="submit" className={`flex-1 md:w-auto px-8 bg-[#0E9B00] text-white font-bold rounded-xl hover:bg-[#0F7715] transition-colors py-3.5 flex items-center justify-center gap-2`}>
                    <FiSearch size={16} /> Search
                  </button>
                </div>
              </form>
            </div>
          )}
        </FloatingSearchBar>
      </div>
      <div className="h-[calc(50vh-160px)]"></div>
    </>
  );
}
