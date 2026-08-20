import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { FiMapPin, FiArrowRight } from 'react-icons/fi';

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
});

export default function MapPreviewSection({ properties = [] }) {
  return (
    <div className="py-20 px-4 bg-slate-50 border-y border-slate-200">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 items-center">
        <div className="flex-1">
          <h2 className="text-3xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <FiMapPin className="text-brand-500" /> Find Home on the Maps
          </h2>
          <p className="text-slate-600 mb-8 max-w-lg">
            Pan and zoom across the map to explore listings with live price pins - tap a pin to preview the home.
          </p>
          <Link href="/map" className="inline-flex items-center gap-2 bg-brand-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-brand-700 transition-colors">
            Open full map search <FiArrowRight />
          </Link>
        </div>
        
        <div className="flex-1 w-full relative h-[400px] rounded-3xl overflow-hidden shadow-2xl border-4 border-white z-0">
          <PropertyMap properties={properties} />
        </div>
      </div>
    </div>
  );
}
