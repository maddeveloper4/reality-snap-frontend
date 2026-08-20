import React from 'react';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
// import PropertyCard from '@/components/property/PropertyCard'; // Assume this exists or build inline for now

export default function NewDevelopmentsSection({ properties = [] }) {
  // Use mock data if properties is empty
  const mockProperties = properties.length > 0 ? properties : [
    { id: 1, title: 'Seaside Serenity Villa', price: 27500000, type: 'Villa', beds: 4, baths: 3, image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80' },
    { id: 2, title: 'Metropolitan Haven', price: 37500000, type: 'Apartment', beds: 2, baths: 2, image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=600&q=80' },
    { id: 3, title: 'Rustic Retreat Cottage', price: 17500000, type: 'Townhouse', beds: 3, baths: 2, image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80' }
  ];

  return (
    <div className="py-20 px-4 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-10">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">New Developments</h2>
          <p className="text-slate-500 mt-2 max-w-2xl">
            Fulfill your career dreams, enjoy all the achievements of the city center and luxury housing to the fullest.
          </p>
        </div>
        <Link href="/properties" className="text-brand-600 font-semibold hover:text-brand-700 items-center gap-1 hidden md:flex">
          View All <FiArrowRight />
        </Link>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {mockProperties.map(p => (
          <Link href={`/properties/${p.id}`} key={p.id} className="group border border-slate-200 rounded-2xl overflow-hidden hover:shadow-xl transition-all bg-white flex flex-col">
            <div className="h-56 relative overflow-hidden">
               <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
               <div className="absolute top-3 left-3 bg-white/90 backdrop-blur text-xs font-bold px-2 py-1 rounded">RERA</div>
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <h3 className="font-bold text-slate-900 text-lg mb-1 truncate">{p.title}</h3>
              <p className="text-sm text-slate-500 mb-4 line-clamp-2">A stunning {p.beds}-bedroom, {p.baths}-bathroom {p.type.toLowerCase()} in a peaceful neighborhood.</p>
              
              <div className="mt-auto flex justify-between items-center pt-4 border-t border-slate-100">
                <p className="text-xl font-extrabold text-brand-600">₹{(p.price / 10000000).toFixed(2)} Cr</p>
                <span className="text-sm text-brand-600 font-semibold">View Details</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
