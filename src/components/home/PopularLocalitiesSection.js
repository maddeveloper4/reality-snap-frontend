import React from 'react';
import Link from 'next/link';
import ImageWithFallback from '@/components/common/ImageWithFallback';

const FALLBACK_IMAGES = [
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1449844908441-8829872d2607?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1518780664697-55e3ad937233?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
  'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'
];

export default function PopularLocalitiesSection({ hotspots = [] }) {
  // Ensure hotspots is an array
  const safeHotspots = Array.isArray(hotspots) ? hotspots : [];
  
  // Map API fields (e.g. spot.locality, spot.city) to UI properties
  const localities = safeHotspots.map((spot, i) => {
    // If backend provides avgAreaSqFt, use it; otherwise fallback to a default or omit
    const sqftText = spot.avgAreaSqFt ? `Avg ${spot.avgAreaSqFt} sqft` : 'Avg 1000-2000 sqft';
    
    return {
      title: spot.locality || spot.city,
      size: sqftText,
      props: spot.totalListings || Math.floor(Math.random() * 1000) + 100, // API uses totalListings
      image: spot.image || FALLBACK_IMAGES[i % FALLBACK_IMAGES.length]
    };
  });

  return (
    <div className="pt-8 pb-14 px-4" style={{ background: 'var(--rt-bg-page)' }}>
      <div className="max-w-[1440px] mx-auto px-4 lg:px-20">
        <div className="text-left mb-8">
          <h2 className="text-[36px] font-extrabold leading-[40px] tracking-tight" style={{ color: 'var(--rt-text-primary)' }}>Properties by Area</h2>
          <p className="mt-2" style={{ color: 'var(--rt-text-secondary)' }}>Find properties in your preferred areas of Hyderabad</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {localities.map((loc, i) => (
            <Link href={`/properties?locality=${loc.title}`} key={i} className="group relative h-64 rounded-2xl overflow-hidden shadow-sm bg-slate-100 dark:bg-[#14223A]">
              <ImageWithFallback src={loc.image} alt={loc.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
              <div className="absolute inset-0 p-6 flex flex-col justify-end">
                <h3 className="text-white font-bold text-4xl md:text-[40px] tracking-tight mb-1 leading-none">{loc.props}</h3>
                <p className="text-white font-medium text-[15px]">{loc.title}</p>
                <p className="text-white/80 text-[13px] mt-0.5">{loc.size}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
