import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { propertyAPI } from '@/services/api';
import { FiSearch, FiX, FiChevronDown, FiSliders, FiMapPin, FiBriefcase, FiShoppingBag, FiCoffee } from 'react-icons/fi';

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-slate-100">
      <div className="animate-pulse flex flex-col items-center">
        <div className="w-12 h-12 bg-slate-300 rounded-full mb-4"></div>
        <div className="text-slate-400 font-bold">Loading Map...</div>
      </div>
    </div>
  ),
});

export default function MapExplorerPage() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('Gachibowli, Hyderabad');

  useEffect(() => {
    propertyAPI.getAll({ limit: 50 })
      .then(res => setProperties(res.data?.data || []))
      .catch(err => console.error("Failed to fetch map properties:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex flex-col w-full h-[calc(100vh-64px)] relative overflow-hidden">
      <Head>
        <title>Map Explorer | Reality Snap</title>
      </Head>
      
      {/* Map Container - Full bleed */}
      <div className="absolute inset-0 z-0">
        <PropertyMap properties={properties} />
      </div>

      {/* Floating Top Bar (Search & Filters) */}
      <div className="absolute top-4 left-4 right-4 z-[400] flex flex-wrap items-start justify-between gap-4 pointer-events-none">
        
        {/* Search Input */}
        <div className="flex items-center bg-white/80 backdrop-blur-xl border border-white/40 shadow-lg rounded-full px-2 py-1.5 pointer-events-auto">
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none px-4 text-sm font-semibold text-ink-900 w-64"
          />
          <button className="p-2 text-ink-400 hover:text-ink-600 rounded-full hover:bg-black/5 transition">
            <FiX size={16} />
          </button>
          <div className="w-px h-6 bg-ink-200 mx-1"></div>
          <button className="p-2 text-brand-600 hover:bg-brand-50 rounded-full transition">
            <FiSearch size={18} />
          </button>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pointer-events-auto">
          {['Rent', 'Price', 'Beds & baths', 'Property type'].map((filter) => (
            <button key={filter} className="flex items-center gap-2 bg-white/80 backdrop-blur-xl border border-white/40 shadow-sm rounded-full px-4 py-2.5 text-sm font-semibold text-ink-700 hover:bg-white transition">
              {filter} <FiChevronDown size={14} className="text-ink-400" />
            </button>
          ))}
          <button className="flex items-center gap-2 bg-white/80 backdrop-blur-xl border border-white/40 shadow-sm rounded-full px-4 py-2.5 text-sm font-semibold text-ink-700 hover:bg-white transition">
            <FiSliders size={14} className="text-brand-600" /> Filters <FiChevronDown size={14} className="text-ink-400" />
          </button>
        </div>
      </div>

      {/* Floating Nearby Places Widget */}
      <div className="absolute top-24 right-6 w-[340px] z-[400] bg-white/80 backdrop-blur-2xl border border-white/50 shadow-2xl rounded-3xl p-5 pointer-events-auto">
        <h3 className="text-lg font-bold text-ink-900 mb-4">Nearby Places</h3>
        
        <div className="relative mb-5">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" size={16} />
          <input 
            type="text" 
            placeholder="Search location"
            className="w-full bg-white/60 border border-white shadow-inner rounded-xl py-3 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div className="space-y-3">
          {[
            { icon: FiBriefcase, name: 'Kondapur Metro Station', dist: '1.2 km', color: 'text-indigo-600', bg: 'bg-indigo-100' },
            { icon: FiBriefcase, name: 'Delhi Public School', dist: '2.1 km', color: 'text-amber-600', bg: 'bg-amber-100' },
            { icon: FiBriefcase, name: 'Care Hospitals', dist: '3.6 km', color: 'text-teal-600', bg: 'bg-teal-100' },
            { icon: FiShoppingBag, name: 'Inorbit Mall', dist: '2.6 km', color: 'text-rose-600', bg: 'bg-rose-100' },
            { icon: FiMapPin, name: 'Gachibowli', dist: '6.2 km', color: 'text-slate-600', bg: 'bg-slate-200' },
          ].map((place, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-white/60 hover:bg-white transition cursor-pointer border border-transparent hover:border-white shadow-sm">
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center ${place.bg} ${place.color}`}>
                  <place.icon size={16} />
                </div>
                <span className="text-sm font-bold text-ink-800">{place.name}</span>
              </div>
              <span className="text-xs font-semibold text-ink-500">{place.dist}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
