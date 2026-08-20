import React from 'react';
import Link from 'next/link';
import { FiMapPin, FiArrowRight } from 'react-icons/fi';

export default function MapPreviewSection() {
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
        
        <div className="flex-1 w-full relative h-[400px] rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
          {/* Mock Map Image */}
          <img 
            src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=800&q=80" 
            alt="Map Preview" 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-black/10"></div>
          
          {/* Mock Pin */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-xl p-2 flex gap-3 w-64">
             <img src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=100&q=80" className="w-16 h-16 rounded-lg object-cover" alt="Property" />
             <div>
               <p className="font-bold text-slate-900 truncate">Rustic Retreat Cottage</p>
               <p className="text-brand-600 font-extrabold">₹3.75 Cr</p>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
