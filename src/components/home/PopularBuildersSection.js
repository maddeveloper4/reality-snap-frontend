import React from 'react';
import Link from 'next/link';
import { FiCheckCircle } from 'react-icons/fi';

export default function PopularBuildersSection() {
  const builders = [
    { name: 'Prestige Group', location: 'Bangalore, Karnataka', projects: 58, ongoing: 15, price: '₹3 Lakhs', logo: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=100&q=80', bg: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80' },
    { name: 'SHOBHA Limited', location: 'Bangalore, Karnataka', projects: 58, ongoing: 15, price: '₹3 Lakhs', logo: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=100&q=80', bg: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=600&q=80' },
    { name: 'Lodha Group', location: 'Mumbai, Maharashtra', projects: 67, ongoing: 27, price: '₹3 Lakhs', logo: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=100&q=80', bg: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80' },
  ];

  return (
    <div className="py-20 px-4 max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-slate-900">Popular Builders</h2>
        <p className="text-slate-500 mt-2">Partnering with the finest real estate developers</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {builders.map((b, i) => (
          <div key={i} className="border border-slate-200 rounded-2xl overflow-hidden bg-white hover:shadow-xl transition-all">
            <div className="h-40 relative">
              <img src={b.bg} className="w-full h-full object-cover" alt="Builder Project" />
              <div className="absolute -bottom-8 left-6 w-16 h-16 bg-white rounded-xl shadow border border-slate-100 overflow-hidden p-1">
                <img src={b.logo} className="w-full h-full object-cover rounded-lg" alt="Logo" />
              </div>
            </div>
            <div className="pt-10 p-6">
              <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                {b.name} <FiCheckCircle className="text-brand-500 w-4 h-4" />
              </h3>
              <p className="text-sm text-slate-500 mb-4">{b.location}</p>
              
              <div className="flex justify-between text-sm mb-4">
                <div>
                  <p className="text-slate-500">Projects</p>
                  <p className="font-bold text-slate-900">{b.projects}</p>
                </div>
                <div>
                  <p className="text-slate-500">Ongoing</p>
                  <p className="font-bold text-slate-900">{b.ongoing}</p>
                </div>
                <div>
                  <p className="text-slate-500">Starting</p>
                  <p className="font-bold text-brand-600">{b.price}</p>
                </div>
              </div>
              
              <div className="flex justify-between items-center text-xs text-slate-500 border-t border-slate-100 pt-4">
                <span className="bg-slate-100 px-2 py-1 rounded">RERA Registered</span>
                <span>3 days ago</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
