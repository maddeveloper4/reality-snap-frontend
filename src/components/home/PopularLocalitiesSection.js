import React from 'react';
import Link from 'next/link';

export default function PopularLocalitiesSection() {
  const localities = [
    { title: 'Jubilee Hills', size: 'Avg 2000-3000 sqft', props: 1013, image: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=600&q=80' },
    { title: 'Banjara Hills', size: 'Avg 1000-2000 sqft', props: 579, image: 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=600&q=80' },
    { title: 'HITEC City', size: 'Under 1000 sqft', props: 579, image: 'https://images.unsplash.com/photo-1628108427958-817812165181?auto=format&fit=crop&w=600&q=80' }
  ];

  return (
    <div className="py-20 px-4 bg-slate-50 border-y border-slate-200">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900">Properties by Area</h2>
          <p className="text-slate-500 mt-2">Find properties in your preferred areas of Hyderabad</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {localities.map((loc, i) => (
            <Link href={`/properties?locality=${loc.title}`} key={i} className="group relative h-64 rounded-2xl overflow-hidden shadow-sm">
              <img src={loc.image} alt={loc.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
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
