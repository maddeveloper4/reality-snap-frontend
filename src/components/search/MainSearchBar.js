'use client';
import { Search, ChevronDown, Clock, TrendingUp, MapPin, Bookmark, Filter, X, Trash2, Building2 } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { useSearch } from '@/hooks/useSearch';
import { useAuth } from '@/context/AuthContext';
import { searchAPI, savedSearchAPI, userAPI, builderAPI } from '@/services/api';

const RESIDENTIAL_TYPES = [
  { value: '', label: 'All Residential' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'villa', label: 'Villa' },
  { value: 'house', label: 'House' },
  { value: 'builder_floor', label: 'Builder Floor' },
  { value: 'farmhouse', label: 'Farmhouse' },
  { value: 'penthouse', label: 'Penthouse' },
  { value: 'studio', label: 'Studio' },
];

const COMMERCIAL_TYPES = [
  { value: 'commercial', label: 'All Commercial' },
  { value: 'office', label: 'Offices' },
  { value: 'shop', label: 'Shop & Retail' },
  { value: 'warehouse', label: 'Warehouses' },
  { value: 'factory', label: 'Factory & Manufacturing' },
];

const PLOT_TYPES = [
  { value: 'plot', label: 'All Plot/Land' },
  { value: 'residential_plot', label: 'Residential Plot' },
  { value: 'commercial_plot', label: 'Commercial Land/Plot' },
  { value: 'agricultural_land', label: 'Agricultural / Farm Land' },
  { value: 'industrial_plot', label: 'Industrial Plot' },
];

const HYDERABAD_AREAS = [
  { value: '', label: 'All Areas' },
  { value: 'Gachibowli', label: 'Gachibowli' },
  { value: 'Hitec City', label: 'Hitec City' },
  { value: 'Madhapur', label: 'Madhapur' },
  { value: 'Kondapur', label: 'Kondapur' },
  { value: 'Banjara Hills', label: 'Banjara Hills' },
  { value: 'Jubilee Hills', label: 'Jubilee Hills' },
  { value: 'Kokapet', label: 'Kokapet' },
  { value: 'Financial District', label: 'Financial District' },
  { value: 'Tellapur', label: 'Tellapur' },
  { value: 'Manikonda', label: 'Manikonda' },
  { value: 'Kukatpally', label: 'Kukatpally' },
  { value: 'Miyapur', label: 'Miyapur' },
  { value: 'Nanakramguda', label: 'Nanakramguda' },
];

const POPULAR_BUILDERS = [
  { value: '', label: 'All Builders' },
  { value: 'Prestige Group', label: 'Prestige Group' },
  { value: 'Aparna Constructions', label: 'Aparna Constructions' },
  { value: 'My Home Group', label: 'My Home Group' },
  { value: 'Brigade Group', label: 'Brigade Group' },
  { value: 'Godrej Properties', label: 'Godrej Properties' },
  { value: 'Sobha Limited', label: 'Sobha Limited' },
  { value: 'Rajapushpa Properties', label: 'Rajapushpa Properties' },
];

export default function MainSearchBar() {
  const { performSearch, results, loading, error } = useSearch();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('buy');
  const [propertyType, setPropertyType] = useState('');
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Area and Builder filter states (Issue #6)
  const [selectedArea, setSelectedArea] = useState('');
  const [showAreaDropdown, setShowAreaDropdown] = useState(false);
  const [selectedBuilder, setSelectedBuilder] = useState('');
  const [showBuilderDropdown, setShowBuilderDropdown] = useState(false);
  const [buildersList, setBuildersList] = useState(POPULAR_BUILDERS);

  // Search suggestions state
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [frequentSearches, setFrequentSearches] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [savedSearches, setSavedSearches] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const searchContainerRef = useRef(null);

  const currentPropertyTypes = activeTab === 'commercial'
    ? COMMERCIAL_TYPES
    : activeTab === 'plot_land'
      ? PLOT_TYPES
      : RESIDENTIAL_TYPES;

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

      // Fetch dynamic builders list for Property by Builder dropdown
      try {
        const bRes = await builderAPI.getAll({ limit: 25 });
        const list = bRes.data?.data || [];
        if (list.length > 0) {
          const apiBuilders = list.map(b => ({ value: b.name, label: b.name }));
          const existing = new Set(POPULAR_BUILDERS.map(b => b.value));
          const merged = [...POPULAR_BUILDERS];
          apiBuilders.forEach(b => {
            if (b.value && !existing.has(b.value)) merged.push(b);
          });
          setBuildersList(merged);
        }
      } catch (err) { }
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

  const handleSearchClick = (e) => {
    e?.preventDefault();
    setShowSuggestions(false);
    setShowTypeDropdown(false);
    setShowAreaDropdown(false);
    setShowBuilderDropdown(false);
    const query = new URLSearchParams();
    if (searchQuery.trim()) query.append('search', searchQuery.trim());
    if (selectedArea) query.append('locality', selectedArea);
    if (selectedBuilder) query.append('builder', selectedBuilder);

    if (activeTab === 'rent') {
      query.append('listingType', 'rent');
    } else if (activeTab === 'lease') {
      query.append('listingType', 'lease');
    } else {
      query.append('listingType', 'sale');
    }

    if (propertyType) {
      query.set('propertyType', propertyType);
    } else if (activeTab === 'commercial') {
      query.append('propertyType', 'commercial');
    } else if (activeTab === 'plot_land') {
      query.append('propertyType', 'plot');
    }

    router.push(`/properties?${query.toString()}`);
  };

  const router = useRouter();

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
    // Since state updates are async, we can just push directly
    const query = new URLSearchParams();
    query.append('search', text);
    if (activeTab === 'rent') query.append('listingType', 'rent');
    else if (activeTab === 'lease') query.append('listingType', 'lease');
    else query.append('listingType', 'sale');
    if (activeTab === 'commercial') query.append('propertyType', 'commercial');
    else if (activeTab === 'plot_land') query.append('propertyType', 'land');
    else if (activeTab === 'new_homes') query.append('possessionStatus', 'ready_to_move');
    if (propertyType) query.set('propertyType', propertyType);
    router.push(`/properties?${query.toString()}`);
  };

  return (
    <div className="w-full max-w-[880px]">
      <div className="bg-white dark:bg-[#14223A] transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.12)] p-6 md:p-8 rounded-2xl w-[95%] sm:w-full">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => { setActiveTab('buy'); setPropertyType(''); }}
            className={`px-6 py-2 text-base font-semibold rounded-full transition-colors ${activeTab === 'buy' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-white'}`}>
            Buy
          </button>
          <button
            onClick={() => { setActiveTab('rent'); setPropertyType(''); }}
            className={`px-6 py-2 text-base font-semibold rounded-full transition-colors ${activeTab === 'rent' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-white'}`}>
            Rent
          </button>
          <button
            onClick={() => { setActiveTab('lease'); setPropertyType(''); }}
            className={`px-6 py-2 text-base font-semibold rounded-full transition-colors ${activeTab === 'lease' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-white'}`}>
            Lease
          </button>
          <button
            onClick={() => { setActiveTab('commercial'); setPropertyType('commercial'); }}
            className={`px-6 py-2 text-base font-semibold rounded-full transition-colors ${activeTab === 'commercial' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-white'}`}>
            Commercial
          </button>
          {/* <button
            onClick={() => { setActiveTab('new_homes'); setPropertyType(''); }}
            className={`px-6 py-2 text-base font-semibold rounded-full transition-colors ${activeTab === 'new_homes' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-white'}`}>
            New Homes
          </button> */}
          <button
            onClick={() => { setActiveTab('plot_land'); setPropertyType('plot'); }}
            className={`px-6 py-2 text-base font-semibold rounded-full transition-colors ${activeTab === 'plot_land' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-white'}`}>
            Plot/Land
          </button>
        </div>

        {/* Quick Area & Builder Selector Badges for Responsive Access (Issue #6) */}
        <div className="flex xl:hidden flex-wrap items-center gap-2 mt-4">
          <div className="relative">
            <button
              type="button"
              onClick={() => { setShowAreaDropdown(!showAreaDropdown); setShowBuilderDropdown(false); setShowTypeDropdown(false); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${selectedArea
                ? 'bg-[#ECFCE6] text-[#0E9B00] border-[#0E9B00]/40 font-bold dark:bg-[#0E9B00]/15 dark:text-[#0FB500]'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-[#B4BFBA] border-slate-200 dark:border-white/10 hover:border-slate-300'
                }`}
            >
              <MapPin size={13} className="text-[#0E9B00]" />
              <span>{selectedArea ? `Area: ${selectedArea}` : 'Property by Area'}</span>
              <ChevronDown size={14} />
            </button>
            {showAreaDropdown && (
              <>
                <div className="fixed inset-0 z-[40]" onClick={() => setShowAreaDropdown(false)} />
                <div className="absolute top-full left-0 mt-1 w-52 max-h-60 overflow-y-auto bg-white dark:bg-[#192A45] rounded-xl shadow-xl border border-slate-100 dark:border-white/10 py-1.5 z-[50]">
                  {HYDERABAD_AREAS.map(area => (
                    <div
                      key={area.value}
                      onClick={() => { setSelectedArea(area.value); setShowAreaDropdown(false); }}
                      className={`px-3.5 py-1.5 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 ${selectedArea === area.value ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10' : 'text-slate-700 dark:text-[#B4BFBA]'}`}
                    >
                      {area.label}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => { setShowBuilderDropdown(!showBuilderDropdown); setShowAreaDropdown(false); setShowTypeDropdown(false); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${selectedBuilder
                ? 'bg-[#ECFCE6] text-[#0E9B00] border-[#0E9B00]/40 font-bold dark:bg-[#0E9B00]/15 dark:text-[#0FB500]'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-[#B4BFBA] border-slate-200 dark:border-white/10 hover:border-slate-300'
                }`}
            >
              <Building2 size={13} className="text-[#0E9B00]" />
              <span>{selectedBuilder ? `Builder: ${selectedBuilder}` : 'Property by Builder'}</span>
              <ChevronDown size={14} />
            </button>
            {showBuilderDropdown && (
              <>
                <div className="fixed inset-0 z-[40]" onClick={() => setShowBuilderDropdown(false)} />
                <div className="absolute top-full left-0 mt-1 w-56 max-h-60 overflow-y-auto bg-white dark:bg-[#192A45] rounded-xl shadow-xl border border-slate-100 dark:border-white/10 py-1.5 z-[50]">
                  {buildersList.map(b => (
                    <div
                      key={b.value}
                      onClick={() => { setSelectedBuilder(b.value); setShowBuilderDropdown(false); }}
                      className={`px-3.5 py-1.5 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 ${selectedBuilder === b.value ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10' : 'text-slate-700 dark:text-[#B4BFBA]'}`}
                    >
                      {b.label}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          {(selectedArea || selectedBuilder) && (
            <button
              type="button"
              onClick={() => { setSelectedArea(''); setSelectedBuilder(''); }}
              className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline ml-1"
            >
              Reset filters
            </button>
          )}
        </div>

        <form onSubmit={handleSearchClick} className="flex flex-col md:flex-row gap-4 relative z-20 mt-6">
          <div className="flex-1 w-full flex items-center h-[53px] min-h-[53px] border border-slate-200 dark:border-white/5 rounded-[12px] bg-white dark:bg-[#101D33] relative shadow-sm">

            {/* Property Types Dropdown (Context-Aware for Residential, Commercial, Plot/Land) */}
            <div className="relative hidden md:flex h-full w-[170px] shrink-0">
              <div
                onClick={() => {
                  setShowTypeDropdown(!showTypeDropdown);
                  setShowAreaDropdown(false);
                  setShowBuilderDropdown(false);
                }}
                className="flex items-center justify-between px-4 gap-2 h-full w-full border-r border-slate-200 dark:border-white/5 text-[15px] font-semibold text-[#626A78] dark:text-[#B4BFBA] cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-l-[12px]"
              >
                <span className="truncate text-left w-full">
                  {propertyType
                    ? currentPropertyTypes.find(t => t.value === propertyType)?.label || (activeTab === 'commercial' ? 'Commercial' : activeTab === 'plot_land' ? 'Plot/Land' : 'Property Types')
                    : (activeTab === 'commercial' ? 'Commercial' : activeTab === 'plot_land' ? 'Plot/Land' : 'Property Types')}
                </span>
                <ChevronDown className="text-slate-500 shrink-0" size={18} />
              </div>
              {showTypeDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-[40]"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowTypeDropdown(false);
                    }}
                  />
                  <div
                    className="absolute top-[calc(100%+8px)] left-0 w-52 max-h-64 overflow-y-auto bg-white dark:bg-[#192A45] rounded-[12px] shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-slate-100 dark:border-white/5 py-2 z-[50]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {currentPropertyTypes.map((type) => (
                      <div
                        key={type.value}
                        onClick={() => {
                          setPropertyType(type.value);
                          setShowTypeDropdown(false);
                        }}
                        className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 ${propertyType === type.value ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10' : 'text-slate-700 dark:text-[#B4BFBA]'}`}
                      >
                        {type.label}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Property by Area Dropdown (Issue #6) */}
            <div className="relative hidden lg:flex h-full w-[170px] shrink-0">
              <div
                onClick={() => {
                  setShowAreaDropdown(!showAreaDropdown);
                  setShowTypeDropdown(false);
                  setShowBuilderDropdown(false);
                }}
                className="flex items-center justify-between px-3.5 gap-1.5 h-full w-full border-r border-slate-200 dark:border-white/5 text-[15px] font-semibold text-[#626A78] dark:text-[#B4BFBA] cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50"
              >
                <div className="flex items-center gap-1.5 truncate">
                  <MapPin size={15} className="text-[#0E9B00] shrink-0" />
                  <span className="truncate">{selectedArea || 'Property by Area'}</span>
                </div>
                <ChevronDown className="text-slate-500 shrink-0" size={18} />
              </div>
              {showAreaDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-[40]"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowAreaDropdown(false);
                    }}
                  />
                  <div
                    className="absolute top-[calc(100%+8px)] left-0 w-52 max-h-64 overflow-y-auto bg-white dark:bg-[#192A45] rounded-[12px] shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-slate-100 dark:border-white/5 py-2 z-[50]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {HYDERABAD_AREAS.map((area) => (
                      <div
                        key={area.value}
                        onClick={() => {
                          setSelectedArea(area.value);
                          setShowAreaDropdown(false);
                        }}
                        className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 ${selectedArea === area.value ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10' : 'text-slate-700 dark:text-[#B4BFBA]'}`}
                      >
                        {area.label}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Property by Builder Dropdown (Issue #6) */}
            <div className="relative hidden xl:flex h-full w-[175px] shrink-0">
              <div
                onClick={() => {
                  setShowBuilderDropdown(!showBuilderDropdown);
                  setShowTypeDropdown(false);
                  setShowAreaDropdown(false);
                }}
                className="flex items-center justify-between px-3.5 gap-1.5 h-full w-full border-r border-slate-200 dark:border-white/5 text-[15px] font-semibold text-[#626A78] dark:text-[#B4BFBA] cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50"
              >
                <div className="flex items-center gap-1.5 truncate">
                  <Building2 size={15} className="text-[#0E9B00] shrink-0" />
                  <span className="truncate">{selectedBuilder || 'Property by Builder'}</span>
                </div>
                <ChevronDown className="text-slate-500 shrink-0" size={18} />
              </div>
              {showBuilderDropdown && (
                <>
                  <div
                    className="fixed inset-0 z-[40]"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowBuilderDropdown(false);
                    }}
                  />
                  <div
                    className="absolute top-[calc(100%+8px)] left-0 w-56 max-h-64 overflow-y-auto bg-white dark:bg-[#192A45] rounded-[12px] shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-slate-100 dark:border-white/5 py-2 z-[50]"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {buildersList.map((b) => (
                      <div
                        key={b.value}
                        onClick={() => {
                          setSelectedBuilder(b.value);
                          setShowBuilderDropdown(false);
                        }}
                        className={`px-4 py-2.5 text-sm cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 ${selectedBuilder === b.value ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10' : 'text-slate-700 dark:text-[#B4BFBA]'}`}
                      >
                        {b.label}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="flex-1 w-full relative" ref={searchContainerRef}>
              <div className="relative flex items-center h-full bg-transparent transition-colors">
                <Search className="absolute left-4 text-slate-400 hidden md:block" size={18} />
                <input
                  type="text"
                  placeholder="Search by location, landmark or project..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setShowSuggestions(true)}
                  className="w-full h-full pl-11 pr-10 bg-transparent text-sm text-[#1D293D] dark:text-[#F5F7F6] placeholder-slate-400 focus:outline-none rounded-r-xl"
                  onKeyDown={(e) => e.key === 'Enter' && handleSearchClick()}
                />
                <Search className="text-slate-400 absolute left-3 md:left-4 md:hidden" size={18} />
                {searchQuery && (
                  <button type="button" onClick={() => { setSearchQuery(''); setShowSuggestions(false); }} className="absolute right-3 text-slate-400 hover:text-slate-600 dark:text-[#B4BFBA] focus:outline-none">
                    <X size={16} />
                  </button>
                )}
              </div>

              {/* Suggestions Dropdown */}
              {showSuggestions && (
                <div
                  onMouseDown={(e) => e.preventDefault()}
                  className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#192A45] rounded-xl shadow-xl border border-slate-100 dark:border-white/5 py-3 z-50 max-h-80 overflow-y-auto"
                >
                  {!searchQuery.trim() ? (
                    <>
                      {user && savedSearches.length > 0 && (
                        <div className="mb-4">
                          <div className="px-4 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                            <Bookmark /> Saved Searches
                          </div>
                          {savedSearches.slice(0, 3).map((saved, idx) => (
                            <div
                              key={idx}
                              onClick={() => handleSuggestionClick(saved.title || saved.filters?.city || 'Saved Search')}
                              className="px-4 py-2 hover:bg-slate-50 dark:bg-[#14223A]/50 cursor-pointer flex items-center gap-3 group"
                            >
                              <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                <Bookmark size={14} />
                              </div>
                              <div className="truncate">
                                <p className="text-sm font-medium text-slate-700 dark:text-[#B4BFBA] group-hover:text-blue-600 transition-colors truncate">{saved.title || 'Saved Search'}</p>
                                <p className="text-xs text-slate-500 dark:text-[#B4BFBA] truncate">{saved.filters?.city} {saved.filters?.locality && `, ${saved.filters.locality}`}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {user && searchHistory.length > 0 && (
                        <div className="mb-4">
                          <div className="px-4 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Clock /> Recent Searches
                            </div>
                            <button onClick={handleClearHistory} className="flex items-center gap-1 text-slate-400 hover:text-red-500 transition-colors">
                              <Trash2 size={12} /> Clear
                            </button>
                          </div>
                          {searchHistory.slice(0, 3).map((hist, idx) => (
                            <div
                              key={`hist-${idx}`}
                              onClick={() => handleSuggestionClick(hist.query || hist.filters?.city || 'Search')}
                              className="px-4 py-2 hover:bg-slate-50 dark:bg-[#14223A]/50 cursor-pointer flex items-center gap-3 group"
                            >
                              <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-[#14223A] text-slate-500 dark:text-[#B4BFBA] flex items-center justify-center shrink-0">
                                <Clock size={14} />
                              </div>
                              <div className="truncate">
                                <p className="text-sm font-medium text-slate-700 dark:text-[#B4BFBA] group-hover:text-brand-600 transition-colors truncate">{hist.query || hist.filters?.city || 'Search'}</p>
                                <span className="text-xs text-slate-400">{new Date(hist.createdAt).toLocaleDateString()}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {frequentSearches.length > 0 && (
                        <div>
                          <div className="px-4 mb-2 text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                            <TrendingUp /> Trending Searches
                          </div>
                          {frequentSearches.slice(0, 5).map((freq, idx) => {
                            const label = freq.query || freq.locality || freq.city || freq._id?.locality;
                            return label ? (
                              <div
                                key={idx}
                                onClick={() => handleSuggestionClick(label)}
                                className="px-4 py-2 hover:bg-slate-50 dark:bg-[#14223A]/50 cursor-pointer flex items-center gap-3 group"
                              >
                                <div className="w-8 h-8 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                                  <TrendingUp size={14} />
                                </div>
                                <span className="text-sm font-medium text-slate-700 dark:text-[#B4BFBA] group-hover:text-brand-600 transition-colors">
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
                        <div className="px-4 py-3 text-sm text-slate-500 dark:text-[#B4BFBA] text-center">Loading suggestions...</div>
                      ) : suggestions.length > 0 ? (
                        suggestions.map((sugg, idx) => (
                          <div
                            key={idx}
                            onClick={() => handleSuggestionClick(sugg.title || sugg.locality || sugg.city)}
                            className="px-4 py-2 hover:bg-slate-50 dark:bg-[#14223A]/50 cursor-pointer flex items-center gap-3 group"
                          >
                            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-[#14223A] text-slate-500 dark:text-[#B4BFBA] flex items-center justify-center shrink-0">
                              {sugg.type === 'project' ? <Search size={14} /> : <MapPin size={14} />}
                            </div>
                            <div className="truncate">
                              <p className="text-sm font-medium text-slate-700 dark:text-[#B4BFBA] group-hover:text-brand-600 transition-colors truncate">
                                {sugg.title || sugg.locality || sugg.city}
                              </p>
                              {(sugg.city || sugg.locality) && (
                                <p className="text-xs text-slate-500 dark:text-[#B4BFBA] truncate">
                                  {sugg.type === 'project' ? 'Project' : 'Location'} {sugg.locality && `· ${sugg.locality}`} {sugg.city && `· ${sugg.city}`}
                                </p>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="px-4 py-3 text-sm text-slate-500 dark:text-[#B4BFBA] text-center">No suggestions found for "{searchQuery}"</div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>

          {/* Search Button moved outside to match Figma 16px gap */}
          <button type="submit" className="hidden md:flex px-8 h-[53px] bg-[#0E9B00] text-white font-bold rounded-xl hover:bg-[#0c8500] transition-colors items-center justify-center gap-2 text-base shadow-sm shrink-0">
            <Search size={18} /> Search
          </button>

          {/* Mobile Search Button */}
          <button type="submit" className="md:hidden w-full h-[53px] px-8 bg-[#0E9B00] text-white font-bold rounded-xl hover:bg-[#0F7715] transition-colors flex items-center justify-center gap-2 mt-4">
            <Search size={16} /> Search
          </button>
        </form>
      </div>
    </div>
  );
}
