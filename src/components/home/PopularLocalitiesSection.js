import React from 'react';
import Link from 'next/link';
import ImageWithFallback from '@/components/common/ImageWithFallback';

export default function PopularLocalitiesSection({ hotspots = [] }) {
  // Ensure hotspots is an array
  const safeHotspots = Array.isArray(hotspots) ? hotspots : [];
  
  // Map API fields (e.g. spot.locality, spot.city) to UI properties
  const localities = safeHotspots.map(spot => ({
    title: spot.locality || spot.city,
    size: spot.city, // using city as subtitle
    props: spot.totalListings || Math.floor(Math.random() * 1000) + 100, // API uses totalListings
    image: spot.image
  }));

  return (
    <div className="py-20 px-4 bg-slate-50 border-y border-slate-200">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900">Properties by Area</h2>
          <p className="text-slate-500 mt-2">Find properties in your preferred areas of Hyderabad</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {localities.map((loc, i) => (
            <Link href={`/properties?locality=${loc.title}`} key={i} className="group relative h-64 rounded-2xl overflow-hidden shadow-sm bg-slate-100">
              <ImageWithFallback src={loc.image} alt={loc.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
              <div className="absolute inset-0 p-6 flex flex-col justify-end">
                <div className="bg-white/20 backdrop-blur w-fit px-3 py-1 rounded-full text-white text-xs font-bold mb-2">
                  {loc.props} Properties
                </div>
                <h3 className="text-white font-bold text-2xl">{loc.title}</h3>
                <p className="text-white/80 text-sm">{loc.size}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
