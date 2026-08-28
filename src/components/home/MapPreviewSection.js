import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { FiMapPin, FiArrowRight } from 'react-icons/fi';

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
});

export default function MapPreviewSection({ properties = [] }) {
  return (
    <div className="py-20 px-4 bg-slate-50 dark:bg-ink-900/40 border-y border-slate-200 dark:border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-8">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Find Home on the Maps</h2>
            <p className="text-slate-600 dark:text-slate-300">Pan and zoom across the map to explore listings with live price pins - tap a pin to preview the home.</p>
          </div>
          <Link href="/map" className="inline-flex items-center gap-2 bg-brand-600 text-white px-5 py-2.5 rounded-full font-bold hover:bg-brand-700 transition-colors text-sm hidden md:flex">
            Open full map search
          </Link>
        </div>
        
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="flex-[2] relative h-[500px] rounded-3xl overflow-hidden shadow-sm border border-slate-200 dark:border-white/10 z-0">
            <PropertyMap properties={properties} />
          </div>
          
          <div className="flex-[1] flex flex-col gap-4 overflow-y-auto max-h-[500px]">
            {properties.slice(0, 3).map((prop, i) => (
              <Link href={`/properties/${prop._id}`} key={i} className="flex gap-4 bg-white dark:bg-ink-900 p-4 rounded-2xl border border-slate-200 dark:border-white/10 hover:shadow-lg transition-all group">
                <div className="w-28 h-28 rounded-xl overflow-hidden bg-slate-100 dark:bg-white dark:bg-slate-900/5 flex-shrink-0">
                  <img src={prop.media?.[0]?.url || prop.images?.[0]?.url || 'https://via.placeholder.com/150'} alt={prop.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
                <div className="flex flex-col justify-center flex-1">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm line-clamp-1 mb-1">{prop.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-2">{prop.description || prop.location?.address}</p>
                  <p className="font-bold text-brand-600 text-sm mb-2">{prop.price ? `₹${(prop.price/10000000).toFixed(2)} Cr` : 'Price on Request'}</p>
                  <div className="flex gap-2 text-xs font-bold text-slate-600 dark:text-slate-300">
                    <span className="flex items-center gap-1 bg-slate-100 dark:bg-white dark:bg-slate-900/5 px-2 py-0.5 rounded-md">🛏 {prop.bedrooms || prop.features?.bedrooms || 0}</span>
                    <span className="flex items-center gap-1 bg-slate-100 dark:bg-white dark:bg-slate-900/5 px-2 py-0.5 rounded-md">🚿 {prop.bathrooms || prop.features?.bathrooms || 0}</span>
                    <span className="bg-slate-100 dark:bg-white dark:bg-slate-900/5 px-2 py-0.5 rounded-md truncate max-w-[80px] capitalize">{prop.propertyType?.replace('_', ' ')}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
