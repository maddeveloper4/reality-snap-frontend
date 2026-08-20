import React from 'react';
import Link from 'next/link';

export default function PropertyTypesSection() {
  const types = [
    { title: 'Villas', count: '6,300+', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80' },
    { title: 'Residential Apartments', count: '16,000+', image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80' },
    { title: 'Commercial Offices & Shops', count: '4,000+', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80' },
    { title: 'New Projects', count: '600+', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80' },
    { title: 'Plots / Lands', count: '16,000+', image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80' },
    { title: 'Auction Properties', count: '1,900+', image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=600&q=80' },
  ];

  return (
    <div className="py-20 px-4 max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-slate-900">Discover Properties by Type</h2>
        <p className="text-slate-500 mt-2">Find properties in Hyderabad's most sought-after categories</p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {types.map((type, i) => (
          <Link href={`/properties?type=${type.title}`} key={i} className="group relative h-48 rounded-2xl overflow-hidden">
            <img src={type.image} alt={type.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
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
