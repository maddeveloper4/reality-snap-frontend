'use client';
import { Search, ChevronDown, Clock, TrendingUp, MapPin, Bookmark, Filter, X, Trash2, Building2, Check, RotateCcw } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import { useSearch } from '@/hooks/useSearch';
import { useAuth } from '@/context/AuthContext';
import { searchAPI, savedSearchAPI, userAPI, builderAPI } from '@/services/api';
import { HYDERABAD_LOCALITIES } from '@/utils/locations';

const POPULAR_BUILDERS = [
  'Prestige Group',
  'Aparna Constructions',
  'My Home Group',
  'Brigade Group',
  'Godrej Properties',
  'Sobha Limited',
  'Rajapushpa Properties',
  'Jayabheri Properties',
  'Ramky Estates',
  'Phoenix Group',
  'Ashoka Builders',
  'Cybercity Builders',
];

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
  { value: 'builder_floor', label: 'Builder Floor' },
  { value: 'office', label: 'Offices / Retail' },
  { value: 'warehouse', label: 'Warehouses' },
  { value: 'shop', label: 'Showrooms' },
  { value: 'coworking', label: 'Coworking Spaces' },
];

const PLOT_TYPES = [
  { value: 'plot', label: 'All Plot/Land' },
  { value: 'residential_plot', label: 'Residential Plot' },
  { value: 'commercial_plot', label: 'Commercial Land/Plot' },
  { value: 'agricultural_land', label: 'Agricultural / Farm Land' },
  { value: 'industrial_plot', label: 'Industrial Plot' },
];

export default function MainSearchBar() {
  const router = useRouter();
  const { performSearch, results, loading, error } = useSearch();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('buy');
  const [propertyType, setPropertyType] = useState('');
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Dropdown Categories: 'type' | 'area' | 'builder'
  const [dropdownTab, setDropdownTab] = useState('type');
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedBuilder, setSelectedBuilder] = useState('');
  const [areaSearchText, setAreaSearchText] = useState('');
  const [builderSearchText, setBuilderSearchText] = useState('');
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
    const query = new URLSearchParams();
    if (searchQuery.trim()) query.append('search', searchQuery.trim());

    if (activeTab === 'projects') {
      const pQuery = new URLSearchParams();
      if (searchQuery.trim()) pQuery.append('search', searchQuery.trim());
      if (selectedArea) pQuery.append('locality', selectedArea);
      router.push(`/projects?${pQuery.toString()}`);
      return;
    }

    if (activeTab === 'rent') {
      query.append('listingType', 'rent');
    } else if (activeTab === 'lease') {
      query.append('listingType', 'lease');
    } else {
      query.append('listingType', 'sale');
    }

    if (propertyType) {
      if (propertyType === 'coworking') {
        query.set('propertyType', 'commercial');
        if (!searchQuery.trim() && !selectedBuilder) query.set('search', 'coworking');
      } else {
        query.set('propertyType', propertyType);
      }
    } else if (activeTab === 'commercial') {
      query.append('propertyType', 'commercial');
    } else if (activeTab === 'plot_land') {
      query.append('propertyType', 'plot');
    }

    if (selectedArea) {
      query.append('locality', selectedArea);
    }

    if (selectedBuilder) {
      query.append('builder', selectedBuilder);
      if (!searchQuery.trim()) query.set('search', selectedBuilder);
    }

    router.push(`/properties?${query.toString()}`);
  };

  useEffect(() => {
    builderAPI.getAll({ limit: 50 }).then((res) => {
      const list = res.data?.data?.builders || res.data?.data || [];
      if (Array.isArray(list) && list.length > 0) {
        const names = list.map((b) => b.name || b.companyName || b.title).filter(Boolean);
        const combined = Array.from(new Set([...names, ...POPULAR_BUILDERS]));
        setBuildersList(combined);
      }
    }).catch(() => {});
  }, []);

  const getDropdownLabel = () => {
    const parts = [];
    if (propertyType) {
      const found = [...RESIDENTIAL_TYPES, ...COMMERCIAL_TYPES, ...PLOT_TYPES].find(t => t.value === propertyType);
      if (found && found.value) parts.push(found.label);
    }
    if (selectedArea) {
      parts.push(`Area: ${selectedArea}`);
    }
    if (selectedBuilder) {
      parts.push(`Builder: ${selectedBuilder}`);
    }

    if (parts.length > 0) {
      return parts.join(' · ');
    }

    if (activeTab === 'commercial') return 'Commercial Types';
    if (activeTab === 'plot_land') return 'Plot & Land';
    return 'Property Type';
  };

  const hasAnyFilter = Boolean(propertyType || selectedArea || selectedBuilder);

  const handleClearFilters = (e) => {
    e?.stopPropagation();
    setPropertyType('');
    setSelectedArea('');
    setSelectedBuilder('');
  };

  const filteredAreas = HYDERABAD_LOCALITIES.filter((loc) =>
    loc.toLowerCase().includes(areaSearchText.toLowerCase())
  );

  const filteredBuilders = buildersList.filter((b) =>
    b.toLowerCase().includes(builderSearchText.toLowerCase())
  );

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
    if (activeTab === 'projects') {
      const pQuery = new URLSearchParams();
      pQuery.append('search', text);
      router.push(`/projects?${pQuery.toString()}`);
      return;
    }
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
    <div className="w-full max-w-[880px] mx-auto flex justify-center">
      <div className="bg-white dark:bg-[#14223A] transition-all duration-300 shadow-[0_8px_30px_rgba(0,0,0,0.12)] p-6 md:p-8 rounded-2xl w-full">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => { setActiveTab('buy'); setPropertyType(''); }}
            className={`px-6 py-2 text-base font-bold rounded-full transition-colors ${activeTab === 'buy' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-white'}`}>
            Buy
          </button>
          <button
            onClick={() => { setActiveTab('rent'); setPropertyType(''); }}
            className={`px-6 py-2 text-base font-bold rounded-full transition-colors ${activeTab === 'rent' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-white'}`}>
            Rent
          </button>
          <button
            onClick={() => { setActiveTab('lease'); setPropertyType(''); }}
            className={`px-6 py-2 text-base font-bold rounded-full transition-colors ${activeTab === 'lease' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-white'}`}>
            Lease
          </button>
          <button
            onClick={() => { setActiveTab('commercial'); setPropertyType('commercial'); }}
            className={`px-6 py-2 text-base font-bold rounded-full transition-colors ${activeTab === 'commercial' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-white'}`}>
            Commercial
          </button>
          <button
            onClick={() => { setActiveTab('projects'); setPropertyType(''); }}
            className={`px-6 py-2 text-base font-bold rounded-full transition-colors ${activeTab === 'projects' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-white'}`}>
            Projects
          </button>
          <button
            onClick={() => { setActiveTab('plot_land'); setPropertyType('plot'); }}
            className={`px-6 py-2 text-base font-bold rounded-full transition-colors ${activeTab === 'plot_land' ? 'bg-[#0E9B00] text-white shadow-sm' : 'bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-white'}`}>
            Plot/Land
          </button>
        </div>

        <form onSubmit={handleSearchClick} className="flex flex-col md:flex-row gap-4 relative z-20 mt-6">
          {/* Mobile Filter Button */}
          <div className="md:hidden flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowTypeDropdown(!showTypeDropdown)}
              className={`px-4 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-colors ${
                hasAnyFilter
                  ? 'border-[#0E9B00] bg-[#ECFCE6] dark:bg-[#0E9B00]/15 text-[#0E9B00] dark:text-[#22c55e]'
                  : 'border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-[#B4BFBA]'
              }`}
            >
              <Filter size={13} />
              <span className="truncate max-w-[200px]">{getDropdownLabel()}</span>
              <ChevronDown size={13} />
            </button>
            {hasAnyFilter && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-xs text-red-500 font-semibold px-2 py-1 flex items-center gap-1"
              >
                <RotateCcw size={11} /> Reset
              </button>
            )}
          </div>

          <div className="flex-1 w-full flex items-center h-[53px] min-h-[53px] border border-slate-200 dark:border-white/5 rounded-[12px] bg-white dark:bg-[#101D33] relative shadow-sm">

            {/* Combined Filter Dropdown: Property Types, By Area, By Builder */}
            <div className="relative hidden md:flex h-full w-[220px] shrink-0">
              <div
                onClick={() => setShowTypeDropdown(!showTypeDropdown)}
                className={`flex items-center justify-between px-4 gap-2 h-full w-full border-r border-slate-200 dark:border-white/5 text-[14px] font-semibold cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-l-[12px] select-none transition-colors ${
                  hasAnyFilter ? 'text-[#0E9B00] dark:text-[#22c55e]' : 'text-[#626A78] dark:text-[#B4BFBA]'
                }`}
                title={getDropdownLabel()}
              >
                <span className="truncate text-left flex-1">
                  {getDropdownLabel()}
                </span>
                {hasAnyFilter && (
                  <button
                    type="button"
                    onClick={handleClearFilters}
                    className="p-1 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
                    title="Clear filter"
                  >
                    <X size={13} />
                  </button>
                )}
                <ChevronDown className={`text-slate-500 shrink-0 transition-transform duration-200 ${showTypeDropdown ? 'rotate-180' : ''}`} size={16} />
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
                    className="absolute top-[calc(100%+8px)] left-0 w-80 max-w-[90vw] bg-white dark:bg-[#192A45] rounded-[16px] shadow-[0_10px_35px_rgba(0,0,0,0.2)] border border-slate-100 dark:border-white/10 z-[50] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Category Tabs Header */}
                    <div className="p-2 border-b border-slate-100 dark:border-white/10 bg-slate-50/80 dark:bg-slate-900/40">
                      <div className="flex items-center p-1 bg-slate-200/60 dark:bg-slate-800/80 rounded-xl gap-1">
                        <button
                          type="button"
                          onClick={() => setDropdownTab('type')}
                          className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1 ${
                            dropdownTab === 'type'
                              ? 'bg-white dark:bg-[#14223A] text-[#0E9B00] dark:text-[#22c55e] shadow-sm'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <span>Type</span>
                          {propertyType && <span className="w-1.5 h-1.5 rounded-full bg-[#0E9B00]"></span>}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDropdownTab('area')}
                          className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1 ${
                            dropdownTab === 'area'
                              ? 'bg-white dark:bg-[#14223A] text-[#0E9B00] dark:text-[#22c55e] shadow-sm'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <MapPin size={12} />
                          <span>By Area</span>
                          {selectedArea && <span className="w-1.5 h-1.5 rounded-full bg-[#0E9B00]"></span>}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDropdownTab('builder')}
                          className={`flex-1 py-1.5 px-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1 ${
                            dropdownTab === 'builder'
                              ? 'bg-white dark:bg-[#14223A] text-[#0E9B00] dark:text-[#22c55e] shadow-sm'
                              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          <Building2 size={12} />
                          <span>By Builder</span>
                          {selectedBuilder && <span className="w-1.5 h-1.5 rounded-full bg-[#0E9B00]"></span>}
                        </button>
                      </div>

                      {hasAnyFilter && (
                        <div className="flex items-center justify-between px-2 pt-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="truncate max-w-[200px]">Selected: <strong className="text-slate-700 dark:text-slate-200">{getDropdownLabel()}</strong></span>
                          <button
                            type="button"
                            onClick={handleClearFilters}
                            className="text-red-500 hover:text-red-600 font-semibold flex items-center gap-0.5"
                          >
                            <RotateCcw size={10} /> Reset
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Tab Content Body */}
                    <div className="max-h-72 overflow-y-auto py-2">
                      {/* TAB 1: PROPERTY TYPE */}
                      {dropdownTab === 'type' && (
                        <div className="divide-y divide-slate-100 dark:divide-white/5">
                          {activeTab === 'commercial' ? (
                            <div>
                              <div className="px-3.5 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                Commercial Properties
                              </div>
                              {COMMERCIAL_TYPES.map((type) => (
                                <div
                                  key={type.value}
                                  onClick={() => {
                                    setPropertyType(type.value);
                                    setShowTypeDropdown(false);
                                  }}
                                  className={`px-4 py-2 text-sm cursor-pointer flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 ${
                                    propertyType === type.value
                                      ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10'
                                      : 'text-slate-700 dark:text-[#B4BFBA]'
                                  }`}
                                >
                                  <span>{type.label}</span>
                                  {propertyType === type.value && <Check size={14} className="text-[#0E9B00]" />}
                                </div>
                              ))}
                            </div>
                          ) : activeTab === 'plot_land' ? (
                            <div>
                              <div className="px-3.5 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                Plot & Land
                              </div>
                              {PLOT_TYPES.map((type) => (
                                <div
                                  key={type.value}
                                  onClick={() => {
                                    setPropertyType(type.value);
                                    setShowTypeDropdown(false);
                                  }}
                                  className={`px-4 py-2 text-sm cursor-pointer flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 ${
                                    propertyType === type.value
                                      ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10'
                                      : 'text-slate-700 dark:text-[#B4BFBA]'
                                  }`}
                                >
                                  <span>{type.label}</span>
                                  {propertyType === type.value && <Check size={14} className="text-[#0E9B00]" />}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <>
                              <div className="pb-2">
                                <div className="px-3.5 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                  Residential
                                </div>
                                {RESIDENTIAL_TYPES.map((type) => (
                                  <div
                                    key={type.value || 'all-res'}
                                    onClick={() => {
                                      setPropertyType(type.value);
                                      setShowTypeDropdown(false);
                                    }}
                                    className={`px-4 py-1.5 text-sm cursor-pointer flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 ${
                                      propertyType === type.value
                                        ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10'
                                        : 'text-slate-700 dark:text-[#B4BFBA]'
                                    }`}
                                  >
                                    <span>{type.label}</span>
                                    {propertyType === type.value && <Check size={14} className="text-[#0E9B00]" />}
                                  </div>
                                ))}
                              </div>

                              <div className="py-2">
                                <div className="px-3.5 py-1 text-[11px] font-bold text-[#0E9B00] uppercase tracking-wider">
                                  Commercial Properties
                                </div>
                                {COMMERCIAL_TYPES.map((type) => (
                                  <div
                                    key={type.value}
                                    onClick={() => {
                                      setPropertyType(type.value);
                                      setShowTypeDropdown(false);
                                    }}
                                    className={`px-4 py-1.5 text-sm cursor-pointer flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 ${
                                      propertyType === type.value
                                        ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10'
                                        : 'text-slate-700 dark:text-[#B4BFBA]'
                                    }`}
                                  >
                                    <span>{type.label}</span>
                                    {propertyType === type.value && <Check size={14} className="text-[#0E9B00]" />}
                                  </div>
                                ))}
                              </div>

                              <div className="pt-2">
                                <div className="px-3.5 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                                  Plot / Land
                                </div>
                                {PLOT_TYPES.map((type) => (
                                  <div
                                    key={type.value}
                                    onClick={() => {
                                      setPropertyType(type.value);
                                      setShowTypeDropdown(false);
                                    }}
                                    className={`px-4 py-1.5 text-sm cursor-pointer flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 ${
                                      propertyType === type.value
                                        ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10'
                                        : 'text-slate-700 dark:text-[#B4BFBA]'
                                    }`}
                                  >
                                    <span>{type.label}</span>
                                    {propertyType === type.value && <Check size={14} className="text-[#0E9B00]" />}
                                  </div>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      )}

                      {/* TAB 2: FILTER BY AREA */}
                      {dropdownTab === 'area' && (
                        <div>
                          <div className="px-3 pb-2">
                            <div className="relative">
                              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                              <input
                                type="text"
                                placeholder="Search Hyderabad area..."
                                value={areaSearchText}
                                onChange={(e) => setAreaSearchText(e.target.value)}
                                className="w-full pl-8 pr-7 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-lg text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-[#0E9B00]"
                              />
                              {areaSearchText && (
                                <button
                                  type="button"
                                  onClick={() => setAreaSearchText('')}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                  <X size={12} />
                                </button>
                              )}
                            </div>
                          </div>

                          <div
                            onClick={() => {
                              setSelectedArea('');
                              setShowTypeDropdown(false);
                            }}
                            className={`px-4 py-2 text-sm cursor-pointer flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 ${
                              !selectedArea
                                ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10'
                                : 'text-slate-700 dark:text-[#B4BFBA]'
                            }`}
                          >
                            <span>All Hyderabad Localities</span>
                            {!selectedArea && <Check size={14} className="text-[#0E9B00]" />}
                          </div>

                          {filteredAreas.map((loc) => (
                            <div
                              key={loc}
                              onClick={() => {
                                setSelectedArea(loc);
                                setShowTypeDropdown(false);
                              }}
                              className={`px-4 py-2 text-sm cursor-pointer flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 ${
                                selectedArea === loc
                                  ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10'
                                  : 'text-slate-700 dark:text-[#B4BFBA]'
                              }`}
                            >
                              <span className="flex items-center gap-2">
                                <MapPin size={13} className="text-slate-400 shrink-0" />
                                {loc}
                              </span>
                              {selectedArea === loc && <Check size={14} className="text-[#0E9B00]" />}
                            </div>
                          ))}
                          {filteredAreas.length === 0 && (
                            <div className="py-4 text-center text-xs text-slate-400">No locality matching "{areaSearchText}"</div>
                          )}
                        </div>
                      )}

                      {/* TAB 3: FILTER BY BUILDER */}
                      {dropdownTab === 'builder' && (
                        <div>
                          <div className="px-3 pb-2">
                            <div className="relative">
                              <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                              <input
                                type="text"
                                placeholder="Search builder..."
                                value={builderSearchText}
                                onChange={(e) => setBuilderSearchText(e.target.value)}
                                className="w-full pl-8 pr-7 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-lg text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-[#0E9B00]"
                              />
                              {builderSearchText && (
                                <button
                                  type="button"
                                  onClick={() => setBuilderSearchText('')}
                                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                  <X size={12} />
                                </button>
                              )}
                            </div>
                          </div>

                          <div
                            onClick={() => {
                              setSelectedBuilder('');
                              setShowTypeDropdown(false);
                            }}
                            className={`px-4 py-2 text-sm cursor-pointer flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 ${
                              !selectedBuilder
                                ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10'
                                : 'text-slate-700 dark:text-[#B4BFBA]'
                            }`}
                          >
                            <span>All Builders</span>
                            {!selectedBuilder && <Check size={14} className="text-[#0E9B00]" />}
                          </div>

                          {filteredBuilders.map((builder) => (
                            <div
                              key={builder}
                              onClick={() => {
                                setSelectedBuilder(builder);
                                setShowTypeDropdown(false);
                              }}
                              className={`px-4 py-2 text-sm cursor-pointer flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 ${
                                selectedBuilder === builder
                                  ? 'text-[#0E9B00] font-bold bg-[#ECFCE6] dark:bg-[#0E9B00]/10'
                                  : 'text-slate-700 dark:text-[#B4BFBA]'
                              }`}
                            >
                              <span className="flex items-center gap-2 truncate">
                                <Building2 size={13} className="text-slate-400 shrink-0" />
                                <span className="truncate">{builder}</span>
                              </span>
                              {selectedBuilder === builder && <Check size={14} className="text-[#0E9B00] shrink-0" />}
                            </div>
                          ))}
                          {filteredBuilders.length === 0 && (
                            <div className="py-4 text-center text-xs text-slate-400">No builder matching "{builderSearchText}"</div>
                          )}
                        </div>
                      )}
                    </div>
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
