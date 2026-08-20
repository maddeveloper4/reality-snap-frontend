import React from 'react';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';

export default function MagazineSection() {
  const articles = [
    { title: 'Top 10 Home Buying Mistakes to Avoid', category: 'Buyer Guides', image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=600&q=80', desc: 'Etiam eget elementum elit. Aenean dignissim dapibus vestibulum' },
    { title: 'How to Stage Your Home for a Quick Sale', category: 'Selling Tips', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80', desc: 'Etiam eget elementum elit. Aenean dignissim dapibus vestibulum' },
    { title: '5 Tips for First-Time Home Sellers', category: 'Selling Tips', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80', desc: 'Etiam eget elementum elit. Aenean dignissim dapibus vestibulum' }
  ];

  return (
    <div className="py-20 px-4 max-w-7xl mx-auto">
      <div className="flex justify-between items-end mb-10">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold text-slate-900 mb-2 flex items-center gap-2">
            <span className="bg-brand-500 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">M</span> 
            Magazine
          </h2>
          <p className="text-slate-500">Market reports, buyer guides, investment tips, and area insights for the Hyderabad real estate market.</p>
        </div>
        <Link href="/magazine" className="text-brand-600 font-semibold hover:text-brand-700 items-center gap-1 hidden md:flex">
          View All <FiArrowRight />
        </Link>
      </div>
      
      {/* Search / Nav */}
      <div className="flex flex-wrap items-center justify-between mb-8 pb-4 border-b border-slate-200 gap-4">
         <div className="flex gap-6 text-sm font-semibold text-slate-500 overflow-x-auto">
            <span className="text-brand-600 border-b-2 border-brand-600 pb-2 cursor-pointer whitespace-nowrap">All</span>
            <span className="hover:text-brand-600 cursor-pointer whitespace-nowrap">News</span>
            <span className="hover:text-brand-600 cursor-pointer whitespace-nowrap">Market Reports</span>
            <span className="hover:text-brand-600 cursor-pointer whitespace-nowrap">Buyer Guides</span>
            <span className="hover:text-brand-600 cursor-pointer whitespace-nowrap">Investment Tips</span>
            <span className="hover:text-brand-600 cursor-pointer whitespace-nowrap">Area Insights</span>
         </div>
         <div className="relative">
            <input type="text" placeholder="Search articles..." className="pl-4 pr-10 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
            <button className="absolute right-3 top-2.5 text-brand-600 font-bold text-xs">Search</button>
         </div>
      </div>
      
      {/* Featured Guides Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
         {/* Buyer Guides Row */}
         <div className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
            <p className="text-brand-600 text-xs font-bold uppercase tracking-wider mb-2">Buyer Guides</p>
            <h3 className="font-bold text-slate-900 text-lg mb-2">First-Time Buyer Guide</h3>
            <p className="text-sm text-slate-500 mb-4">Step-by-step walkthrough of the property purchase process in Hyderabad.</p>
            <Link href="#" className="text-brand-600 text-sm font-bold flex items-center gap-1">Read Guide <FiArrowRight/></Link>
         </div>
         <div className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
            <p className="text-brand-600 text-xs font-bold uppercase tracking-wider mb-2">Buyer Guides</p>
            <h3 className="font-bold text-slate-900 text-lg mb-2">NRI Buying Guide</h3>
            <p className="text-sm text-slate-500 mb-4">FEMA guidelines, taxation, and documentation for NRI property purchases.</p>
            <Link href="#" className="text-brand-600 text-sm font-bold flex items-center gap-1">Read Guide <FiArrowRight/></Link>
         </div>
         <div className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-lg transition-shadow">
            <p className="text-brand-600 text-xs font-bold uppercase tracking-wider mb-2">Buyer Guides</p>
            <h3 className="font-bold text-slate-900 text-lg mb-2">Home Loan Walkthrough</h3>
            <p className="text-sm text-slate-500 mb-4">Eligibility criteria, documents, comparing offers, and the application process.</p>
            <Link href="#" className="text-brand-600 text-sm font-bold flex items-center gap-1">Read Guide <FiArrowRight/></Link>
         </div>
      </div>

      {/* Standard Articles Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {articles.map((art, i) => (
          <Link href="#" key={i} className="group border border-slate-200 rounded-2xl overflow-hidden hover:shadow-xl transition-all">
            <div className="h-48 relative overflow-hidden">
               <img src={art.image} alt={art.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
            </div>
            <div className="p-6 bg-white">
              <span className="text-xs font-bold text-brand-600 uppercase tracking-wider">{art.category}</span>
              <h3 className="font-bold text-slate-900 text-lg mb-2 mt-1">{art.title}</h3>
              <p className="text-sm text-slate-500 line-clamp-2">{art.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
