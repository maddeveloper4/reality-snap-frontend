'use client';
import { useState } from 'react';
import { useSearch } from '@/hooks/useSearch';
import { FiSearch, FiChevronDown } from 'react-icons/fi';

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
  const [activeTab, setActiveTab] = useState('Buy');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Selected types
  const [selectedTypes, setSelectedTypes] = useState([]);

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

  const handleSearch = () => {
    // Use the new search hook to perform a global search with pagination defaults
    performSearch(searchQuery, { activeTab, selectedTypes });
  };

  const isCommercial = activeTab === 'Commercial';
  const typeLabel = isCommercial ? 'Commercial Types' : 'Property Types';
  const options = isCommercial ? COMMERCIAL_TYPES : RESIDENTIAL_TYPES;

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Tabs */}
      <div className="flex bg-white rounded-t-xl overflow-hidden w-max shadow-[0_-4px_10px_rgba(0,0,0,0.02)] relative z-10">
        {['Buy', 'Rent', 'Commercial', 'New Homes'].map(tab => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setSelectedTypes([]); setDropdownOpen(false); }}
            className={`px-6 py-3 text-sm font-medium transition-colors ${
              activeTab === tab 
                ? 'bg-white text-[#0E9B00] border-t-2 border-[#0E9B00]' 
                : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700 border-t-2 border-transparent'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Search Bar Container */}
      <div className="bg-white rounded-b-xl rounded-tr-xl shadow-lg border border-slate-100 p-2 relative z-20 flex flex-col md:flex-row items-center gap-2">
        
        {/* Dropdown Trigger */}
        <div className="relative w-full md:w-auto">
          <button 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="w-full md:w-48 flex items-center justify-between px-4 py-3 bg-slate-50 rounded-lg text-sm text-[#1D293D] font-medium border border-transparent hover:border-slate-200 transition-colors"
          >
            <span className="truncate">{selectedTypes.length > 0 ? `${selectedTypes.length} Selected` : typeLabel}</span>
            <FiChevronDown className={`transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {/* Dropdown Panel */}
          {dropdownOpen && (
            <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-slate-100 p-4 z-50">
              <div className="flex justify-between items-center mb-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{typeLabel}</span>
                {selectedTypes.length > 0 && (
                  <button onClick={clearTypes} className="text-xs text-[#0E9B00] font-medium hover:underline">Clear</button>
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
                      <div className="w-4 h-4 border-2 border-slate-300 rounded transition-colors peer-checked:bg-[#0E9B00] peer-checked:border-[#0E9B00] flex items-center justify-center">
                        <FiSearch size={10} className="text-white opacity-0 peer-checked:opacity-100" />
                      </div>
                    </div>
                    <span className="text-xs text-slate-600 group-hover:text-[#1D293D] leading-tight">{option}</span>
                  </label>
                ))}
              </div>
              
              <button 
                onClick={() => setDropdownOpen(false)}
                className="w-full mt-4 bg-[#0E9B00] text-white py-2 rounded-lg text-sm font-medium hover:bg-[#0F7715] transition-colors"
              >
                Apply
              </button>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="hidden md:block w-px h-8 bg-slate-200"></div>

        {/* Search Input */}
        <div className="flex-1 w-full relative">
          <input 
            type="text" 
            placeholder="Search by location, landmark or project..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-3 bg-transparent text-sm text-[#1D293D] placeholder-slate-400 focus:outline-none"
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
        </div>

        {/* Search Button */}
        <button 
          onClick={handleSearch}
          className="w-full md:w-auto bg-[#0E9B00] hover:bg-[#0F7715] text-white px-8 py-3 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
        >
          <FiSearch size={16} /> Search
        </button>
      </div>
    </div>
  );
}
