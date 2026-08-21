import React from 'react';
import Link from 'next/link';
import ImageWithFallback from '@/components/common/ImageWithFallback';

export default function PropertyTypesSection() {
  const types = [
    { title: 'Villas', count: '6,300+', image: null },
    { title: 'Residential Apartments', count: '16,000+', image: null },
    { title: 'Commercial Offices & Shops', count: '4,000+', image: null },
    { title: 'New Projects', count: '600+', image: null },
    { title: 'Plots / Lands', count: '16,000+', image: null },
    { title: 'Auction Properties', count: '1,900+', image: null },
  ];

  return (
    <div className="py-20 px-4 max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-slate-900">Discover Properties by Type</h2>
        <p className="text-slate-500 mt-2">Find properties in Hyderabad's most sought-after categories</p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {types.map((type, i) => (
          <Link href={`/properties?type=${type.title}`} key={i} className="group relative h-48 rounded-2xl overflow-hidden bg-slate-100">
            <ImageWithFallback src={type.image} alt={type.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/50 transition-colors"></div>
            <div className="absolute inset-0 p-6 flex flex-col justify-end">
              <h3 className="text-white font-bold text-xl">{type.title}</h3>
              <p className="text-white/80 text-sm">{type.count} Properties</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
