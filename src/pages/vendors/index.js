import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { vendorAPI, userAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { CITY } from '@/utils/locations';
import {
  FiSearch, FiMapPin, FiStar, FiChevronDown, FiHeart, FiShield, FiBriefcase, FiCheckCircle, FiCheck
} from 'react-icons/fi';
import {
  MdOutlineDesignServices, MdOutlineElectricalServices,
  MdOutlineChair, MdOutlineGavel, MdOutlineApps, MdOutlineWidgets
} from 'react-icons/md';
import { FiHome, FiSettings, FiGrid, FiSun, FiMap } from 'react-icons/fi';

const categories = [
  { id: '', name: 'All', icon: <MdOutlineApps size={28} />, iconColor: 'text-[#0E9B00]', bg: 'bg-[#F4FDF4]' },
  { id: 'home_vastu', name: 'Home Vastu', icon: <FiSun size={28} />, iconColor: 'text-blue-500', bg: 'bg-blue-50' },
  { id: 'property_management', name: 'Property Management', icon: <FiSettings size={28} />, iconColor: 'text-purple-500', bg: 'bg-purple-50' },
  { id: 'interiors', name: 'Interiors', icon: <MdOutlineDesignServices size={28} />, iconColor: 'text-teal-500', bg: 'bg-teal-50' },
  { id: 'legal_analysis', name: 'Legal Analysis', icon: <MdOutlineGavel size={28} />, iconColor: 'text-slate-600', bg: 'bg-slate-100' },
  { id: 'furniture', name: 'Furniture', icon: <MdOutlineChair size={28} />, iconColor: 'text-rose-500', bg: 'bg-rose-50' },
  { id: 'electrical', name: 'Electrical', icon: <MdOutlineElectricalServices size={28} />, iconColor: 'text-yellow-600', bg: 'bg-yellow-50' },
  { id: 'decor', name: 'Decor', icon: <MdOutlineWidgets size={28} />, iconColor: 'text-indigo-500', bg: 'bg-indigo-50' },
  { id: 'flooring_tiles', name: 'Flooring & Tiles', icon: <FiGrid size={28} />, iconColor: 'text-emerald-500', bg: 'bg-emerald-50' },
];

export default function VendorsPage() {
  const { user } = useAuth();
  const [savedVendorIds, setSavedVendorIds] = useState(new Set());
  const [vendors, setVendors] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');

  // Custom dropdown states
  const [isRatingOpen, setIsRatingOpen] = useState(false);
  const [rating, setRating] = useState('');
  const ratingRef = useRef(null);

  // Sidebar Filter States
  const [locationSearch, setLocationSearch] = useState('');
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [selectedSpecializations, setSelectedSpecializations] = useState([]);
  const [selectedSubcategories, setSelectedSubcategories] = useState([]);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(50000000);

  // Search Specialization State
  const [searchSpec, setSearchSpec] = useState('');
  const [isSearchSpecOpen, setIsSearchSpecOpen] = useState(false);
  const searchSpecRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (ratingRef.current && !ratingRef.current.contains(event.target)) {
        setIsRatingOpen(false);
      }
      if (searchSpecRef.current && !searchSpecRef.current.contains(event.target)) {
        setIsSearchSpecOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => { setPage(1); }, [selectedCategory, rating, selectedLocations, selectedSpecializations, minPrice, maxPrice, searchSpec, search]);

  useEffect(() => { fetchVendors(); }, [selectedCategory, rating, selectedLocations, selectedSpecializations, minPrice, maxPrice, searchSpec, search, page]);

  useEffect(() => {
    if (user) {
      fetchSavedVendors();
    } else {
      setSavedVendorIds(new Set());
    }
  }, [user]);

  const fetchSavedVendors = async () => {
    try {
      const { data } = await userAPI.getSavedVendors();
      setSavedVendorIds(new Set(data.data.map(v => v._id)));
    } catch (err) {
      console.error('Failed to fetch saved vendors');
    }
  };

  const toggleSave = async (vendorId, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Please login to save vendors');
      return;
    }
    const isSaved = savedVendorIds.has(vendorId);

    // Optimistic update
    const newSet = new Set(savedVendorIds);
    if (isSaved) newSet.delete(vendorId);
    else newSet.add(vendorId);
    setSavedVendorIds(newSet);

    try {
      if (isSaved) {
        await userAPI.unsaveVendor(vendorId);
        toast.success('Vendor removed from saved list');
      } else {
        await userAPI.saveVendor(vendorId);
        toast.success('Vendor saved successfully');
      }
    } catch (err) {
      // Revert on failure
      const revertSet = new Set(savedVendorIds);
      if (isSaved) revertSet.add(vendorId);
      else revertSet.delete(vendorId);
      setSavedVendorIds(revertSet);
      toast.error('Failed to update saved status');
    }
  };

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const params = { city: CITY, limit: 12, page };
      if (selectedCategory) params.category = selectedCategory;
      if (search) params.search = search;
      if (rating) params.rating = rating;
      if (selectedLocations.length > 0) {
        // If multiple, just use the first for the global city filter or combine into search
        params.city = selectedLocations.join(' ');
      }
      if (selectedSpecializations.length > 0) {
        params.specializations = searchSpec ? [...selectedSpecializations, searchSpec] : selectedSpecializations;
      } else if (searchSpec) {
        params.specializations = [searchSpec];
      }
      if (minPrice !== 50000 || maxPrice !== 1000000) {
        params.minPrice = minPrice;
        params.maxPrice = maxPrice;
      }

      const { data } = await vendorAPI.getAll(params);
      setVendors(data.data || []);
      setTotal(data.meta?.total ?? (data.data?.length || 0));
      setTotalPages(data.meta?.totalPages || 1);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const displayVendors = vendors;

  return (
    <>
      <Head>
        <title>Vendors & Services Marketplace · Reality Snap</title>
        <meta name="description" content="Connect with trusted property-related service providers in Hyderabad." />
      </Head>

      <div className="bg-[#F4F6F9] min-h-screen pb-20 relative">

        {/* Hero Background (Absolutely positioned behind everything) */}
        <div className="absolute top-0 left-0 right-0 h-[calc(100vh-64px)] bg-[#183129] z-0 overflow-hidden">
          <img src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/vendors-bg.png" alt="Vendors Hero" className="w-full h-full object-cover opacity-80" onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/1200x400'; }} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#183129]/80 to-transparent mix-blend-multiply"></div>
        </div>

        {/* Content Wrapper */}
        <div className="relative z-10 w-full flex flex-col">

          {/* Hero Text Spacer */}
          <div className="h-[calc(50vh-32px)] flex flex-col items-center justify-end px-4 text-center pb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-lg">Vendors</h1>
            <p className="text-sm md:text-base text-white/95 drop-shadow-lg max-w-2xl leading-relaxed">
              Connect with trusted property-related vendors in Hyderabad across 7 categories. From interiors to property management, find the right professional for your needs.
            </p>
          </div>

          {/* Sticky Search Bar */}
          <div className="w-[95%] max-w-[1000px] mx-auto sticky top-[120px] z-50">
            <form onSubmit={(e) => { e.preventDefault(); fetchVendors(); setIsRatingOpen(false); }} className="w-full flex flex-col md:flex-row gap-6 items-center bg-white dark:bg-slate-900 p-6 rounded-[16px] shadow-sm">
              
              {/* Inputs Container */}
              <div className="flex-1 flex flex-col md:flex-row w-full bg-white dark:bg-slate-900 border border-[#E6E9ED] dark:border-slate-800 rounded-[12px] divide-y md:divide-y-0 md:divide-x divide-[#E6E9ED] dark:divide-slate-800 shadow-sm">
                
                {/* Search Location */}
                <div className="flex-1 flex items-center px-4 relative h-[52px]">
                  <FiMapPin className="text-[#626A78] absolute left-4 size-4" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by location"
                    className="w-full pl-8 py-0 h-full bg-transparent text-sm focus:outline-none text-[#1D293D] placeholder-[#626A78] font-medium"
                  />
                </div>

                {/* Custom Rating Dropdown */}
                <div className="w-full md:w-[180px] relative h-[52px]" ref={ratingRef}>
                  <div
                    className="w-full h-full flex items-center justify-between px-5 cursor-pointer"
                    onClick={() => setIsRatingOpen(!isRatingOpen)}
                  >
                    <span className="text-sm font-bold text-[#4B566B]">
                      {rating ? `${rating} Stars & Up` : 'Rating'}
                    </span>
                    <FiChevronDown className="text-[#4B566B]" />
                  </div>

                  {isRatingOpen && (
                    <div className="absolute top-full left-0 mt-2 w-full bg-white dark:bg-slate-900 border border-[#E6E9ED] dark:border-slate-800 shadow-xl rounded-[12px] py-2 z-50">
                      <div className="px-4 py-2 hover:bg-slate-50 dark:bg-slate-800/50 cursor-pointer flex items-center justify-between" onClick={() => { setRating(''); setIsRatingOpen(false); }}>
                        <span className="text-sm font-bold text-[#1D293D]">All Ratings</span>
                      </div>
                      {[5, 4, 3, 2, 1].map(num => (
                        <div key={num} className="px-4 py-2 hover:bg-slate-50 dark:bg-slate-800/50 cursor-pointer flex items-center gap-2" onClick={() => { setRating(num.toString()); setIsRatingOpen(false); }}>
                          <span className="text-sm font-bold text-[#1D293D]">{num}</span>
                          <div className="flex gap-0.5">
                            {[...Array(5)].map((_, i) => (
                              <FiStar key={i} size={14} className={i < num ? "fill-[#0E9B00] text-[#0E9B00]" : "fill-slate-200 text-slate-200"} />
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Specialization */}
                <div className="w-full md:w-[220px] relative h-[52px]" ref={searchSpecRef}>
                  <div
                    className="w-full h-full pl-5 pr-5 flex items-center justify-between cursor-pointer"
                    onClick={() => setIsSearchSpecOpen(!isSearchSpecOpen)}
                  >
                    <span className={`text-sm font-bold ${searchSpec ? 'text-[#1D293D] dark:text-white' : 'text-[#4B566B] dark:text-slate-300'}`}>
                      {searchSpec || 'Specialization'}
                    </span>
                    <FiChevronDown className="text-[#4B566B]" size={16} />
                  </div>

                  {isSearchSpecOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-[#E6E9ED] rounded-[12px] py-2 z-50 shadow-xl">
                      {['Residential Interiors', 'Commercial Spaces', 'Turnkey Projects'].map((spec) => (
                        <div
                          key={spec}
                          className="px-5 py-3 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer text-sm font-bold text-[#1D293D] dark:text-white"
                          onClick={() => { setSearchSpec(spec); setIsSearchSpecOpen(false); }}
                        >
                          {spec}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Search Button */}
              <button type="submit" className="w-full md:w-[120px] h-[52px] bg-white dark:bg-slate-900 border border-[#0E9B00] text-[#0E9B00] font-bold text-sm rounded-[12px] hover:bg-[#ECFCE6] transition-colors flex items-center justify-center gap-2 shrink-0 shadow-sm">
                <FiSearch size={16} /> Search
              </button>
            </form>
          </div>

          {/* Spacer to complete hero height */}
          <div className="h-[calc(50vh-120px)]"></div>

          <div className="w-full bg-[#F4F6F9] relative z-10 pt-8">
            <div className="max-w-[1248px] mx-auto px-4 w-full">

              {/* Categories Grid */}
              <div className="w-full mb-16">
                <div className="flex flex-wrap justify-center gap-6 w-full">
                  {categories.map((cat, i) => (
                    <button
                      key={cat.id || 'all'}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`flex flex-col items-center justify-center text-center transition-all bg-white dark:bg-slate-900 rounded-[20px] p-4 h-[143px] ${i < 5 ? 'w-[calc(20%-19.2px)]' : 'w-[calc(25%-18px)]'} ${selectedCategory === cat.id ? 'border border-[#0E9B00] shadow-[0_8px_24px_0_rgba(149,157,165,0.2)]' : 'border border-slate-100 dark:border-slate-800/50 hover:border-slate-300 dark:border-slate-700 shadow-[0_8px_24px_0_rgba(149,157,165,0.2)]'}`}
                    >
                      <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-3 transition-colors shrink-0 ${cat.bg}`}>
                        <div className={cat.iconColor}>
                          {cat.icon}
                        </div>
                      </div>
                      <span className={`text-[14px] font-bold px-1 leading-tight ${selectedCategory === cat.id ? 'text-[#0E9B00]' : 'text-[#626A78]'}`}>{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col lg:flex-row gap-8">

                {/* Sidebar Filters */}
                <div className="w-full lg:w-[280px] shrink-0 bg-white dark:bg-slate-900 rounded-[16px] shadow-[2px_0px_11px_0px_rgba(0,0,0,0.14)] border border-[#E6E9ED] dark:border-slate-800 p-[20px] self-start">
                  <div className="flex items-center justify-between mb-6 border-b border-slate-200 dark:border-slate-800 pb-4">
                    <h2 className="text-lg font-bold text-[#1D293D] dark:text-white">Filters</h2>
                    <button
                      onClick={() => {
                        setSelectedLocations([]);
                        setSelectedSpecializations([]);
                        setSelectedSubcategories([]);
                        setRating('');
                        setMinPrice(50000);
                        setMaxPrice(1000000);
                        setLocationSearch('');
                      }}
                      className="text-xs font-bold text-[#0E9B00] hover:underline"
                    >
                      Clear All
                    </button>
                  </div>

                  <div className="space-y-[26px]">

                    {/* Subcategory */}
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
                      <h3 className="text-[13px] font-bold text-[#1D293D] dark:text-white mb-4">Subcategory</h3>
                      <div className="flex flex-wrap gap-2">
                        {['Electrical Installation', 'Lighting Installation', 'Solar Solutions', 'CCTV Installation', 'EV Charging Station', 'Generator & Inverter', 'Electrical Maintenance', 'Smart Home Automation'].map(sub => {
                          const isSelected = selectedSubcategories.includes(sub);
                          return (
                            <span
                              key={sub}
                              onClick={() => setSelectedSubcategories(prev => isSelected ? prev.filter(s => s !== sub) : [...prev, sub])}
                              className={`px-3 py-1.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${isSelected ? 'bg-[#0E9B00] text-white border border-[#0E9B00]' : 'bg-[#F8F9FA] dark:bg-slate-800 text-[#4B566B] dark:text-slate-300 border border-[#E6E9ED] dark:border-slate-700 hover:border-[#0E9B00]'}`}
                            >
                              {sub}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Location */}
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
                      <h3 className="text-[13px] font-bold text-[#1D293D] dark:text-white mb-4">Location</h3>
                      <div className="relative mb-4">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-[#4B566B] size-3.5" />
                        <input
                          type="text"
                          placeholder="Search location"
                          value={locationSearch}
                          onChange={(e) => setLocationSearch(e.target.value)}
                          className="w-full pl-8 py-2 bg-white dark:bg-slate-900 border border-[#E6E9ED] dark:border-slate-800 rounded-lg text-xs font-medium text-[#1D293D] dark:text-white placeholder-[#626A78] focus:outline-none focus:border-[#0E9B00]"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {['Hyderabad', 'Secunderabad', 'Kondapur', 'Madhapur', 'HITEC City', 'Banjara Hills', 'Gachibowli']
                          .filter(loc => loc.toLowerCase().includes(locationSearch.toLowerCase()))
                          .map(loc => {
                            const isSelected = selectedLocations.includes(loc);
                            return (
                              <button
                                key={loc}
                                onClick={() => setSelectedLocations(prev => isSelected ? prev.filter(l => l !== loc) : [...prev, loc])}
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold transition-colors ${isSelected ? 'bg-[#2B3C9B] text-white border border-[#2B3C9B]' : 'bg-[#F8F9FA] dark:bg-slate-800 text-[#4B566B] dark:text-slate-300 border border-[#E6E9ED] dark:border-slate-700 hover:border-[#2B3C9B]'}`}
                              >
                                {loc} {isSelected ? <FiCheckCircle size={10} /> : <span className="text-slate-400 font-normal">+</span>}
                              </button>
                            );
                          })}
                      </div>
                    </div>

                    {/* Specialization */}
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
                      <h3 className="text-[13px] font-bold text-[#1D293D] dark:text-white mb-4">Specialization</h3>
                      <div className="flex flex-wrap gap-2">
                        {['Residential Interiors', 'Commercial Spaces', 'Turnkey Projects'].map(spec => {
                          const isSelected = selectedSpecializations.includes(spec);
                          return (
                            <span
                              key={spec}
                              onClick={() => setSelectedSpecializations(prev => isSelected ? prev.filter(s => s !== spec) : [...prev, spec])}
                              className={`px-3 py-1.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${isSelected ? 'bg-[#2B3C9B] text-white border border-[#2B3C9B]' : 'bg-[#F8F9FA] dark:bg-slate-800 text-[#4B566B] dark:text-slate-300 border border-[#E6E9ED] dark:border-slate-700 hover:border-[#2B3C9B]'}`}
                            >
                              {spec}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {/* Rating */}
                    <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
                      <h3 className="text-[13px] font-bold text-[#1D293D] dark:text-white mb-4">Rating</h3>
                      <div className="flex flex-wrap gap-2">
                        {[5, 4, 3, 2, 1].map(stars => {
                          const isSelected = Number(rating) === stars;
                          return (
                            <button
                              key={stars}
                              onClick={() => setRating(isSelected ? '' : stars.toString())}
                              className={`flex items-center gap-1.5 px-4 py-2.5 rounded-[12px] text-[13px] font-bold transition-colors ${isSelected ? 'bg-[#2B3C9B] text-white' : 'bg-[#F4F5F8] dark:bg-slate-800 text-[#1D293D] dark:text-white hover:bg-[#EAECEF]'}`}
                            >
                              <span>{stars}</span>
                              <div className="flex gap-0.5 text-[#0E9B00]">
                                {[...Array(stars)].map((_, i) => <FiStar key={i} className="fill-current" size={12} />)}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Price Range */}
                    <div>
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-[13px] font-bold text-[#1D293D] dark:text-white">Price Range</h3>
                        <span className="text-[11px] font-bold text-[#4B566B] dark:text-slate-300">
                          {minPrice >= 10000000 ? `₹${(minPrice / 10000000).toFixed(1)} Cr` : minPrice >= 100000 ? `₹${(minPrice / 100000).toFixed(1)} L` : minPrice > 0 ? `₹${(minPrice / 1000).toFixed(0)} K` : '₹0'} - {maxPrice >= 10000000 ? `₹${(maxPrice / 10000000).toFixed(1)} Cr` : maxPrice >= 100000 ? `₹${(maxPrice / 100000).toFixed(1)} L` : `₹${(maxPrice / 1000).toFixed(0)} K`}
                        </span>
                      </div>

                      {/* Range Slider */}
                      <div className="w-full relative py-2 mb-6">
                        <input
                          type="range"
                          min="0"
                          max="50000000"
                          step="100000"
                          value={minPrice}
                          onChange={(e) => setMinPrice(Math.min(Number(e.target.value), maxPrice - 100000))}
                          className="absolute w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto z-20 top-1/2 -translate-y-1/2 opacity-0"
                          style={{ cursor: 'pointer' }}
                        />
                        <input
                          type="range"
                          min="0"
                          max="50000000"
                          step="100000"
                          value={maxPrice}
                          onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice + 100000))}
                          className="absolute w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none pointer-events-none [&::-webkit-slider-thumb]:pointer-events-auto [&::-moz-range-thumb]:pointer-events-auto z-20 top-1/2 -translate-y-1/2 opacity-0"
                          style={{ cursor: 'pointer' }}
                        />
                        {/* Visual Track */}
                        <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 h-1 bg-[#E6E9ED] dark:bg-slate-700 rounded-full pointer-events-none z-10">
                          <div
                            className="absolute h-full bg-[#2B3C9B] rounded-full"
                            style={{ left: `${Math.max(0, Math.min(100, (minPrice / 50000000) * 100))}%`, right: `${100 - Math.max(0, Math.min(100, (maxPrice / 50000000) * 100))}%` }}
                          ></div>
                        </div>
                        {/* Thumbs */}
                        <div className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-[#2B3C9B] rounded-full shadow-sm pointer-events-none z-30" style={{ left: `calc(${Math.max(0, Math.min(100, (minPrice / 50000000) * 100))}% - 7px)` }}></div>
                        <div className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 bg-[#2B3C9B] rounded-full shadow-sm pointer-events-none z-30" style={{ left: `calc(${Math.max(0, Math.min(100, (maxPrice / 50000000) * 100))}% - 7px)` }}></div>
                      </div>

                      {/* Manual Inputs */}
                      <div className="flex items-center gap-2">
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#626A78] text-[11px] font-bold">₹</span>
                          <input
                            type="number"
                            min="0"
                            max="50000000"
                            value={minPrice}
                            onChange={(e) => setMinPrice(Math.min(Number(e.target.value), maxPrice))}
                            className="w-full pl-6 pr-2 py-2 bg-[#F8F9FA] dark:bg-slate-800 border border-[#E6E9ED] dark:border-slate-700 rounded-lg text-[11px] font-bold text-[#1D293D] dark:text-white focus:outline-none focus:border-[#2B3C9B]"
                            placeholder="Min"
                          />
                        </div>
                        <span className="text-[#626A78]">-</span>
                        <div className="relative flex-1">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#626A78] text-[11px] font-bold">₹</span>
                          <input
                            type="number"
                            min="0"
                            max="50000000"
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(Math.max(Number(e.target.value), minPrice))}
                            className="w-full pl-6 pr-2 py-2 bg-[#F8F9FA] dark:bg-slate-800 border border-[#E6E9ED] dark:border-slate-700 rounded-lg text-[11px] font-bold text-[#1D293D] dark:text-white focus:outline-none focus:border-[#2B3C9B]"
                            placeholder="Max"
                          />
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Vendor Grid */}
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-6">
                    <p className="text-[14px] font-bold text-[#626A78]">{total} {total === 1 ? 'result' : 'results'}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-[14px] text-[#626A78]">Sort by:</span>
                      <div className="relative border border-[#E6E9ED] rounded-[8px] bg-white dark:bg-slate-900">
                        <select className="appearance-none bg-transparent pl-4 pr-10 py-2 text-[14px] font-bold text-[#1D293D] dark:text-white focus:outline-none cursor-pointer w-full min-w-[140px]">
                          <option className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">Recommended</option>
                          <option className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white">Highest Rated</option>
                        </select>
                        <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1D293D] dark:text-white pointer-events-none" />
                      </div>
                    </div>
                  </div>

                  {loading ? (
                    <div className="flex flex-wrap gap-[24px]">
                      {[...Array(4)].map((_, i) => <div key={i} className="w-[413px] h-[554px] bg-slate-200 dark:bg-slate-700 rounded-[20px] animate-pulse"></div>)}
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-[24px] mb-10">
                        {displayVendors.map((vendor) => (
                          <div key={vendor._id} className="w-full sm:w-[413px] bg-white dark:bg-slate-900 rounded-[20px] p-[20px] border border-[#E6E9ED] dark:border-slate-800 shadow-[0px_6px_20px_rgba(11,32,71,0.08)] hover:shadow-lg transition-shadow flex flex-col gap-[12px] group relative shrink-0">

                            {/* Top Image */}
                            <div className="h-[220px] w-full bg-slate-200 dark:bg-slate-700 relative rounded-[12px] overflow-hidden shrink-0">
                              <img src={vendor.coverImage || vendor.banner || vendor.image || vendor.logo || `https://via.placeholder.com/600x400?text=${vendor.name}`} alt={vendor.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                              <div className="absolute top-3 left-3 bg-white px-3 py-1.5 rounded-full shadow-sm flex items-center">
                                <span className="text-[11px] font-bold text-[#1D293D] capitalize">{vendor.category?.replace(/_/g, ' ') || 'Interiors'}</span>
                              </div>
                              <button
                                onClick={(e) => toggleSave(vendor._id, e)}
                                className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${savedVendorIds.has(vendor._id) ? 'bg-white text-[#FF1F2A] shadow-md' : 'bg-slate-900/50 backdrop-blur-sm text-white hover:text-[#FF1F2A] hover:bg-white dark:hover:bg-slate-900'}`}
                              >
                                <FiHeart size={16} className={savedVendorIds.has(vendor._id) ? 'fill-[#FF1F2A]' : ''} />
                              </button>
                            </div>

                            {/* Bottom Info */}
                            <div className="flex-1 flex flex-col bg-white dark:bg-slate-900">
                              <div className="flex justify-between items-start mb-2">
                                <h3 className="text-[18px] font-bold text-[#1D293D] truncate pr-2">{vendor.name}</h3>
                              </div>

                              <div className="flex items-center gap-1.5 text-xs text-[#626A78] mb-3">
                                <FiStar className="text-[#FFB800] fill-[#FFB800]" size={14} />
                                <span className="font-bold text-[#1D293D]">{vendor.rating ? vendor.rating.toFixed(1) : '4.4'}</span>
                                <span>({vendor.reviewCount || 245} Reviews)</span>
                              </div>

                              <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#1D293D] mb-4 truncate">
                                <FiMapPin className="text-[#0E9B00] shrink-0" size={14} />
                                {vendor.address?.city || 'Madhapur, Hyderabad'}
                              </div>

                              <div className="flex gap-2 text-[11px] text-[#1D293D] font-bold mb-5 min-h-[24px]">
                                {vendor.isVerified && (
                                  <span className="pl-1.5 pr-3 py-1.5 bg-[#F0FDF4] rounded-full flex items-center gap-1.5">
                                    <div className="w-[18px] h-[18px] bg-[#1D293D] rounded-full flex items-center justify-center">
                                      <FiCheck className="text-[#0E9B00] w-3 h-3" strokeWidth={4} />
                                    </div>
                                    Verified Vendor
                                  </span>
                                )}
                                {true && (
                                  <span className="pl-1.5 pr-3 py-1.5 bg-[#F0FDF4] rounded-full flex items-center gap-1.5">
                                    <div className="w-[18px] h-[18px] bg-[#1D293D] rounded-full flex items-center justify-center">
                                      <FiCheck className="text-[#0E9B00] w-3 h-3" strokeWidth={4} />
                                    </div>
                                    {vendor.completedProjects || '120+' } Projects
                                  </span>
                                )}
                              </div>

                              <div className="mt-auto flex justify-between items-center pt-4 border-t border-dashed border-[#E6E9ED] dark:border-slate-800">
                                <div className="flex flex-col">
                                  <p className="text-[11px] text-[#626A78] font-bold">Starting</p>
                                  <p className="font-bold text-[#1D293D] text-[16px]">{vendor.price || (vendor.pricing?.startingPrice ? `₹${vendor.pricing.startingPrice}` : '₹3 Lakhs')}</p>
                                </div>
                                <Link href={`/vendors/${vendor._id}`} className="px-6 py-2 bg-white dark:bg-slate-900 border border-[#0E9B00] text-[#0E9B00] font-bold text-[12px] rounded-full hover:bg-[#ECFCE6] transition-colors">
                                  View Profile
                                </Link>
                              </div>
                            </div>

                          </div>
                        ))}
                      </div>

                      {/* Real Pagination Controls */}
                      {totalPages > 1 && (
                        <div className="flex justify-center items-center gap-2 mt-8 mb-4">
                          <button
                            onClick={() => setPage(Math.max(1, page - 1))}
                            disabled={page === 1}
                            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed"
                          >&lt;</button>
                          {Array.from({ length: Math.max(1, Math.min(totalPages, 10)) }, (_, i) => (
                            <button
                              key={i}
                              onClick={() => setPage(i + 1)}
                              className={`w-10 h-10 rounded-lg text-sm font-bold flex items-center justify-center ${page === i + 1 ? 'bg-[#0E9B00] text-white border-[#0E9B00]' : 'border border-slate-200 dark:border-slate-800 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00]'}`}
                            >{i + 1}</button>
                          ))}
                          <button
                            onClick={() => setPage(Math.min(totalPages, page + 1))}
                            disabled={page >= totalPages}
                            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] disabled:opacity-50 disabled:cursor-not-allowed"
                          >&gt;</button>
                        </div>
                      )}
                    </>
                  )}
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
