import React from 'react';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import { LuBedDouble, LuBath } from 'react-icons/lu';
import { MdOutlineApartment } from 'react-icons/md';
import ImageWithFallback from '@/components/common/ImageWithFallback';

export default function NewDevelopmentsSection({ properties = [] }) {
  // Ensure properties is an array
  const safeProperties = Array.isArray(properties) ? properties : [];
  
  // Map API fields to UI properties, fallback to defaults for missing fields
  const displayProperties = safeProperties.map(p => ({
    id: p._id || p.id,
    title: p.title,
    price: p.price,
    type: p.propertyType || 'Property',
    beds: p.bedrooms || p.features?.bedrooms || 1,
    baths: p.bathrooms || p.features?.bathrooms || 1,
    image: p.media?.[0]?.url || p.images?.[0]?.url
  }));

  return (
    <section className="bg-[#F2FFFA] dark:bg-ink-900/30">
      <div className="py-20 px-4 max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-[36px] font-extrabold text-[#0b2047] dark:text-white leading-[40px] tracking-tight">New Developments</h2>
            <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-2xl">
              Fulfill your career dreams, enjoy all the achievements of the city center and luxury housing to the fullest.
            </p>
          </div>
          <Link href="/properties" className="text-brand-600 font-semibold hover:text-brand-700 items-center gap-1 hidden md:flex">
            View All <FiArrowRight />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayProperties.map(p => {
            const displayPrice = p.price >= 10000000 
              ? `₹${(p.price / 10000000).toFixed(2)} Cr`
              : p.price >= 100000 
              ? `₹${(p.price / 100000).toFixed(2)} L`
              : p.price ? `₹${p.price}` : 'Price on Request';

            return (
            <Link href={`/properties/${p.id}`} key={p.id} className="group border border-slate-100 dark:border-white/5 rounded-[32px] overflow-hidden hover:shadow-xl transition-all bg-white dark:bg-ink-900 flex flex-col p-4">
              <div className="h-[220px] relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-white dark:bg-slate-900/5">
                 <ImageWithFallback src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                 <div className="absolute top-3 left-3 bg-white dark:bg-ink-900 px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                   <span className="w-2 h-2 rounded-full bg-green-500"></span>
                   <span className="text-[10px] font-extrabold text-slate-800 dark:text-slate-200 tracking-wide">RERA</span>
                 </div>
                 <div 
                   onClick={(e) => {
                     e.preventDefault();
                     e.stopPropagation();
                     // TODO: Implement actual wishlist logic
                   }}
                   className="absolute top-3 right-3 w-8 h-8 bg-black/40 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-brand-600 transition-colors cursor-pointer"
                 >
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                 </div>
              </div>
              <div className="pt-5 flex-1 flex flex-col min-w-0">
                <h3 className="font-[800] text-[#0A1F46] dark:text-white text-[17px] mb-1.5 truncate">{p.title}</h3>
                <p className="text-[12px] text-[#A9AFBA] dark:text-slate-400 mb-4 line-clamp-2 leading-snug font-[400]">A stunning {p.beds}-bedroom, {p.baths}-bathroom {(p.type || 'property').toLowerCase()} in a peaceful suburban neighborhood...</p>
                
                <div className="flex gap-2 mb-5">
                  <span className="flex items-center gap-1 bg-[#F0FDF4] dark:bg-slate-800 px-3 py-1.5 rounded-full text-[11px] font-[700] text-[#0A1F46] dark:text-slate-300">
                    <LuBedDouble size={14} className="text-[#0E9B00]" /> {p.beds}
                  </span>
                  <span className="flex items-center gap-1 bg-[#F0FDF4] dark:bg-slate-800 px-3 py-1.5 rounded-full text-[11px] font-[700] text-[#0A1F46] dark:text-slate-300">
                    <LuBath size={14} className="text-[#0E9B00]" /> {p.baths}
                  </span>
                  <span className="flex items-center gap-1 bg-[#F0FDF4] dark:bg-slate-800 px-3 py-1.5 rounded-full text-[11px] font-[700] text-[#0A1F46] dark:text-slate-300 capitalize">
                    <MdOutlineApartment size={14} className="text-[#0E9B00]" /> {p.type.replace('_', ' ')}
                  </span>
                </div>
                
                <div className="mt-auto flex justify-between items-center pt-2">
                  <div>
                    <p className="text-[11px] text-[#A9AFBA] font-[700] capitalize mb-0.5">Price</p>
                    <p className="text-[18px] font-[800] text-[#0A1F46] dark:text-white">{displayPrice}</p>
                  </div>
                  <button className="bg-[#0E9B00] text-white text-[12px] font-[700] px-4 py-2.5 rounded-lg hover:bg-[#0b7d00] transition-colors">
                    View Property Details
                  </button>
                </div>
              </div>
            </Link>
          )})}
        </div>
      </div>
    </section>
  );
}
