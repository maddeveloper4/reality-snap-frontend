import React from 'react';
import Link from 'next/link';
import { FiUsers, FiTool, FiTag, FiCpu } from 'react-icons/fi';

export default function ExplorePlatformSection() {
  return (
    <div className="py-20 px-4 max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-slate-900">Explore Our Platform</h2>
        <p className="text-slate-500 mt-2">One platform for all your real estate needs</p>
      </div>
      
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Featured Left Card - Vendors */}
        <Link href="/vendors" className="flex-1 bg-[#eaf4ea] rounded-3xl p-8 md:p-10 flex flex-col justify-between hover:shadow-xl transition-shadow border border-slate-100 min-h-[400px] relative overflow-hidden group">
          <div className="relative z-10 w-full max-w-sm">
            <h3 className="text-3xl font-bold text-slate-900 mb-3">Vendors Marketplace</h3>
            <p className="text-slate-700 mb-6 leading-relaxed">Property management, interiors, vastu, furniture, electrical, decor, flooring & tiles.</p>
            <div className="flex flex-col gap-3 mb-8">
               <span className="flex items-center gap-2 font-bold text-green-800 text-sm"><FiTool className="text-green-600"/> 1200+ Verified Vendors</span>
               <span className="flex items-center gap-2 font-bold text-green-800 text-sm"><FiTool className="text-green-600"/> Transparent Pricing</span>
               <span className="flex items-center gap-2 font-bold text-green-800 text-sm"><FiTool className="text-green-600"/> Quality Services</span>
            </div>
            <button className="bg-green-600 text-white px-6 py-3 rounded-full font-bold shadow-md hover:bg-green-700 transition-colors text-sm">Explore Marketplace</button>
          </div>
          <div className="absolute right-0 bottom-0 w-2/3 h-full mix-blend-multiply flex justify-end items-end opacity-90 transition-transform duration-500 group-hover:scale-105 pointer-events-none">
             <img src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80" alt="Vendor Services" className="object-cover w-full h-full rounded-tl-full opacity-60" />
          </div>
        </Link>
        
        {/* Right Stacked Cards */}
        <div className="flex-1 flex flex-col gap-4">
          <Link href="/brokers" className="bg-slate-50 rounded-3xl p-5 md:p-6 flex items-center justify-between hover:bg-slate-100 transition-colors border border-slate-100 group flex-1">
             <div className="flex items-center gap-5">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center flex-shrink-0">
                  <FiUsers className="w-8 h-8 md:w-10 md:h-10 text-brand-500" />
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-1">Brokers & Agents</h3>
                  <p className="text-slate-500 text-xs md:text-sm max-w-[280px] line-clamp-2">Connect with all verified brokers and agents, browse active listings, and get expert guidance.</p>
                </div>
             </div>
             <span className="text-slate-300 group-hover:text-brand-500 transition-colors hidden md:block text-2xl font-light">›</span>
          </Link>
          
          <Link href="/auction" className="bg-slate-50 rounded-3xl p-5 md:p-6 flex items-center justify-between hover:bg-slate-100 transition-colors border border-slate-100 group flex-1">
             <div className="flex items-center gap-5">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center flex-shrink-0">
                  <FiTag className="w-8 h-8 md:w-10 md:h-10 text-brand-500" />
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-1">Auction Properties</h3>
                  <p className="text-slate-500 text-xs md:text-sm max-w-[280px] line-clamp-2">Discover verified bank and DRT auction properties. Find high-value investment opportunities...</p>
                </div>
             </div>
             <span className="text-slate-300 group-hover:text-brand-500 transition-colors hidden md:block text-2xl font-light">›</span>
          </Link>
          
          <Link href="/ai-insights" className="bg-slate-50 rounded-3xl p-5 md:p-6 flex items-center justify-between hover:bg-slate-100 transition-colors border border-slate-100 group flex-1">
             <div className="flex items-center gap-5">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-white rounded-2xl shadow-sm flex items-center justify-center flex-shrink-0">
                  <FiCpu className="w-8 h-8 md:w-10 md:h-10 text-brand-500" />
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-1">AI Scoring</h3>
                  <p className="text-slate-500 text-xs md:text-sm max-w-[280px] line-clamp-2">Make smarter property decisions with AI insights. Analyze every property with data-driven...</p>
                </div>
             </div>
             <span className="text-slate-300 group-hover:text-brand-500 transition-colors hidden md:block text-2xl font-light">›</span>
          </Link>
        </div>
      </div>
      
      <div className="mt-16 flex flex-wrap justify-center gap-8 md:gap-16 text-center border-t border-slate-200 pt-10">
        <div>
           <p className="text-3xl font-extrabold text-brand-600">50,000+</p>
           <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Properties Listed</p>
        </div>
        <div>
           <p className="text-3xl font-extrabold text-brand-600">30+</p>
           <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Prime Locations</p>
        </div>
        <div>
           <p className="text-3xl font-extrabold text-brand-600">10,000+</p>
           <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Happy Buyers</p>
        </div>
        <div>
           <p className="text-3xl font-extrabold text-brand-600">5,000+</p>
           <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Verified Brokers</p>
        </div>
      </div>
    </div>
  );
}
