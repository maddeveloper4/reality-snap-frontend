'use client';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { useSearch } from '@/hooks/useSearch';
import { useAuth } from '@/context/AuthContext';
import { searchAPI, savedSearchAPI, userAPI } from '@/services/api';
import { FiSearch, FiChevronDown, FiClock, FiTrendingUp, FiMapPin, FiBookmark, FiFilter, FiX, FiTrash2 } from 'react-icons/fi';
 
const RESIDENTIAL_TYPES = [
  'Flat/Apartment', 'House/Villa', 'Builder Floor', 'Farm House', 
  'Serviced Apartments', 'Studio', 'Other'
];

const COMMERCIAL_TYPES = [
  'Ready to move offices', 'Shop & Retail', 'Warehouse', 'Commercial Land',
  'Industrial Land/Plots', 'Cold Storage', 'Plot/Land', 'Agricultural/Farm Land',
  'Hotel/Resorts', 'Factory & Manufacturing'
];

export default function MainSearchBar() {
  const { performSearch, results, loading, error } = useSearch();
  const { user } = useAuth();
  const [propertyCategory, setPropertyCategory] = useState('Residential');
  const [listingType, setListingType] = useState('sale');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Search suggestions state
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [frequentSearches, setFrequentSearches] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [savedSearches, setSavedSearches] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  
  const searchContainerRef = useRef(null);
  
  // Selected types
  const [selectedTypes, setSelectedTypes] = useState([]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    fetchInitialData();
  }, [user]);

  const fetchInitialData = async () => {
    try {
      const freqRes = await searchAPI.getFrequent();
      const freqData = freqRes.data?.data || {};
      const trendingLocs = freqData.trendingLocalities || [];
      const popularProjs = freqData.popularProjects || [];
      setFrequentSearches([...trendingLocs, ...popularProjs]);
      
      if (user) {
        const savedRes = await savedSearchAPI.getAll();
        setSavedSearches(savedRes.data?.data || []);
        
        try {
          const histRes = await userAPI.getSearchHistory();
          setSearchHistory(histRes.data?.data || []);
        } catch (err) {
          console.warn('Failed to fetch search history:', err);
        }
      }
    } catch (err) {
      console.warn('Failed to fetch initial search data:', err);
    }
  };

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      return;
    }
    
    const delayDebounceFn = setTimeout(async () => {
      setLoadingSuggestions(true);
      try {
        const res = await searchAPI.autocomplete({ q: searchQuery });
        setSuggestions(res.data?.data || []);
      } catch (err) {
        console.warn('Failed to fetch autocomplete suggestions:', err);
      } finally {
        setLoadingSuggestions(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const toggleType = (type) => {
    if (selectedTypes.includes(type)) {
      setSelectedTypes(selectedTypes.filter(t => t !== type));
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const clearTypes = () => {
    setSelectedTypes([]);
  };

  const router = useRouter();

  const handleSearch = () => {
    setShowSuggestions(false);
    const query = new URLSearchParams();
    if (searchQuery) query.append('search', searchQuery);
    
    // Always append listingType
    query.append('listingType', listingType);
    
    // Map primary property category
    if (propertyCategory === 'Commercial') query.append('propertyType', 'commercial');
    else if (propertyCategory === 'Land Plots') query.append('propertyType', 'land');
    else if (propertyCategory === 'Residential') query.append('propertyType', 'residential');

    if (selectedTypes.length > 0) {
      // Future: map detailed subtypes
    }
    
    router.push(`/properties?${query.toString()}`);
  };

  const handleClearHistory = async (e) => {
    e.stopPropagation();
    try {
      await userAPI.clearSearchHistory();
      setSearchHistory([]);
    } catch (err) {
      console.warn('Failed to clear history', err);
    }
  };

  const handleSuggestionClick = (text) => {
    setSearchQuery(text);
    setShowSuggestions(false);
    performSearch(text, { propertyCategory, listingType, selectedTypes });
  };

  const isCommercial = propertyCategory === 'Commercial';
  const isLand = propertyCategory === 'Land Plots';
  const typeLabel = isCommercial ? 'Commercial Types' : isLand ? 'Land Types' : 'Property Types';
  const options = isCommercial ? COMMERCIAL_TYPES : RESIDENTIAL_TYPES;

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white dark:bg-slate-900 rounded-[32px] p-6 shadow-xl relative z-10 text-left">
        {/* Search Controls Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          {/* Primary Property Category Toggle (3-Option) */}
          <div className="flex flex-wrap gap-2">
            {['Residential', 'Commercial', 'Land Plots'].map(cat => (
              <button
                key={cat}
                onClick={() => { setPropertyCategory(cat); setSelectedTypes([]); setDropdownOpen(false); }}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-colors border ${
                  propertyCategory === cat 
                    ? 'bg-brand-600 border-brand-500 text-white' 
                    : 'bg-[#F4F6F9] border-transparent text-[#1D293D] hover:bg-[#E2E8F0]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Listing Type Toggle */}
          <div className="flex bg-[#F4F6F9] dark:bg-slate-800 p-1 rounded-full border border-slate-200 dark:border-slate-700">
             <button
                onClick={() => setListingType('sale')}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                  listingType === 'sale' ? 'bg-white dark:bg-slate-700 shadow-sm text-brand-600' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
             >
               Buy
             </button>
             <button
                onClick={() => setListingType('rent')}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                  listingType === 'rent' ? 'bg-white dark:bg-slate-700 shadow-sm text-brand-600' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
             >
               Rent
             </button>
          </div>
        </div>

        {/* Search Row */}
        <div className="flex flex-col md:flex-row items-center gap-4 relative z-20">
          
          {/* Dropdown Trigger */}
          <div className="relative w-full md:w-auto">
            <button 
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="w-full md:w-56 flex items-center justify-between px-5 py-3.5 bg-white dark:bg-slate-900 rounded-xl text-sm text-[#1D293D] font-medium border border-slate-200 dark:border-slate-800 hover:border-brand-500 transition-colors"
            >
              <span className="truncate text-slate-600 dark:text-slate-400">{selectedTypes.length > 0 ? `${selectedTypes.length} Selected` : typeLabel}</span>
              <FiChevronDown className={`transition-transform ${dropdownOpen ? 'rotate-180' : ''} text-slate-500 dark:text-slate-400`} />
            </button>
            
            {/* Dropdown Panel */}
            {dropdownOpen && (
              <div className="absolute top-full left-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-100 dark:border-slate-800/50 p-4 z-50">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{typeLabel}</span>
                  {selectedTypes.length > 0 && (
                    <button onClick={clearTypes} className="text-xs text-brand-600 font-medium hover:underline">Clear</button>
                  )}
                </div>
                
                <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                  {options.map(option => (
                    <label key={option} className="flex items-start gap-2 cursor-pointer group">
                      <div className="relative flex items-center pt-0.5">
                        <input 
                          type="checkbox" 
                          className="peer sr-only"
                          checked={selectedTypes.includes(option)}
                          onChange={() => toggleType(option)}
                        />
                        <div className="w-4 h-4 border-2 border-slate-300 dark:border-slate-700 rounded transition-colors peer-checked:bg-brand-600 peer-checked:border-brand-500 flex items-center justify-center">
                          <FiSearch size={10} className="text-white opacity-0 peer-checked:opacity-100" />
                        </div>
                      </div>
                      <span className="text-xs text-slate-600 dark:text-slate-400 group-hover:text-[#1D293D] leading-tight">{option}</span>
                    </label>
                  ))}
                </div>
                
                <button 
                  onClick={() => setDropdownOpen(false)}
                  className="w-full mt-4 bg-brand-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-brand-700 transition-colors"
                >
                  Apply
                </button>
              </div>
            )}
          </div>

          {/* Search Input */}
          <div className="flex-1 w-full relative" ref={searchContainerRef}>
            <div className="relative flex items-center border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 focus-within:border-brand-500 transition-colors">
              <FiMapPin className="absolute left-4 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search by location, landmark or project..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setShowSuggestions(true)}
                className="w-full pl-11 pr-10 py-3.5 bg-transparent text-sm text-[#1D293D] placeholder-slate-400 focus:outline-none rounded-xl"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              {searchQuery && (
                <button type="button" onClick={() => { setSearchQuery(''); setShowSuggestions(false); }} className="absolute right-3 text-slate-400 hover:text-slate-600 dark:text-slate-400 focus:outline-none">
                  <FiX size={16} />
                </button>
              )}
            </div>
            
            {/* Suggestions Dropdown */}
            {showSuggestions && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-100 dark:border-slate-800/50 py-3 z-50 max-h-80 overflow-y-auto">
                {!searchQuery.trim() ? (
                  <>
                    {user && savedSearches.length > 0 && (
                      <div className="mb-4">
                        <div className="px-4 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                          <FiBookmark /> Saved Searches
                        </div>
                        {savedSearches.slice(0, 3).map((saved, idx) => (
                          <div 
                            key={idx} 
                            onClick={() => handleSuggestionClick(saved.title || saved.filters?.city || 'Saved Search')}
                            className="px-4 py-2 hover:bg-slate-50 dark:bg-slate-800/50 cursor-pointer flex items-center gap-3 group"
                          >
                            <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                              <FiBookmark size={14} />
                            </div>
                            <div className="truncate">
                              <p className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-blue-600 transition-colors truncate">{saved.title || 'Saved Search'}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{saved.filters?.city} {saved.filters?.locality && `, ${saved.filters.locality}`}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {user && searchHistory.length > 0 && (
                      <div className="mb-4">
                        <div className="px-4 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <FiClock /> Recent Searches
                          </div>
                          <button onClick={handleClearHistory} className="flex items-center gap-1 text-slate-400 hover:text-red-500 transition-colors">
                            <FiTrash2 size={12} /> Clear
                          </button>
                        </div>
                        {searchHistory.slice(0, 3).map((hist, idx) => (
                          <div 
                            key={`hist-${idx}`} 
                            onClick={() => handleSuggestionClick(hist.query || hist.filters?.city || 'Search')}
                            className="px-4 py-2 hover:bg-slate-50 dark:bg-slate-800/50 cursor-pointer flex items-center gap-3 group"
                          >
                            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0">
                              <FiClock size={14} />
                            </div>
                            <div className="truncate">
                              <p className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-brand-600 transition-colors truncate">{hist.query || hist.filters?.city || 'Search'}</p>
                              <span className="text-xs text-slate-400">{new Date(hist.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {frequentSearches.length > 0 && (
                      <div>
                        <div className="px-4 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                          <FiTrendingUp /> Trending Searches
                        </div>
                        {frequentSearches.slice(0, 5).map((freq, idx) => {
                          const label = freq.query || freq.locality || freq.city || freq._id?.locality;
                          return label ? (
                            <div 
                              key={idx} 
                              onClick={() => handleSuggestionClick(label)}
                              className="px-4 py-2 hover:bg-slate-50 dark:bg-slate-800/50 cursor-pointer flex items-center gap-3 group"
                            >
                              <div className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                                <FiTrendingUp size={14} />
                              </div>
                              <span className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-brand-600 transition-colors">
                                {label}
                              </span>
                            </div>
                          ) : null;
                        })}
                      </div>
                    )}
                  </>
                ) : (
                  <div>
                    {loadingSuggestions ? (
                      <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400 text-center">Loading suggestions...</div>
                    ) : suggestions.length > 0 ? (
                      suggestions.map((sugg, idx) => (
                        <div 
                          key={idx} 
                          onClick={() => handleSuggestionClick(sugg.title || sugg.locality || sugg.city)}
                          className="px-4 py-2 hover:bg-slate-50 dark:bg-slate-800/50 cursor-pointer flex items-center gap-3 group"
                        >
                          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0">
                            {sugg.type === 'project' ? <FiSearch size={14} /> : <FiMapPin size={14} />}
                          </div>
                          <div className="truncate">
                            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 group-hover:text-brand-600 transition-colors truncate">
                              {sugg.title || sugg.locality || sugg.city}
                            </p>
                            {(sugg.city || sugg.locality) && (
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {sugg.type === 'project' ? 'Project' : 'Location'} {sugg.locality && `· ${sugg.locality}`} {sugg.city && `· ${sugg.city}`}
                              </p>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400 text-center">No suggestions found for "{searchQuery}"</div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Search Button */}
          <div className="w-full md:w-auto">
            <button 
              onClick={handleSearch}
              className="w-full bg-brand-600 hover:bg-brand-700 text-white px-8 py-3.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm whitespace-nowrap"
            >
              <FiSearch size={16} /> Search
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

