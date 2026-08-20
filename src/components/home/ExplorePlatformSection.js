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
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/brokers" className="bg-slate-50 rounded-3xl p-8 flex items-start gap-6 hover:bg-slate-100 transition-colors border border-slate-100">
          <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center flex-shrink-0">
            <FiUsers className="w-8 h-8 text-brand-500" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Brokers & Agents</h3>
            <p className="text-slate-600 mb-4">Connect with verified brokers and agents, browse active listings, and get expert guidance.</p>
            <span className="text-brand-600 font-bold text-sm">5,000+ verified brokers →</span>
          </div>
        </Link>
        
        <Link href="/vendors" className="bg-slate-50 rounded-3xl p-8 flex items-start gap-6 hover:bg-slate-100 transition-colors border border-slate-100">
          <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center flex-shrink-0">
            <FiTool className="w-8 h-8 text-brand-500" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Vendors Marketplace</h3>
            <p className="text-slate-600 mb-4">Property management, interiors, vastu, furniture, electrical, decor, flooring & tiles.</p>
            <span className="text-brand-600 font-bold text-sm">1200+ Verified Vendors →</span>
          </div>
        </Link>
        
        <Link href="/auction" className="bg-slate-50 rounded-3xl p-8 flex items-start gap-6 hover:bg-slate-100 transition-colors border border-slate-100">
          <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center flex-shrink-0">
            <FiTag className="w-8 h-8 text-brand-500" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">Auction Properties</h3>
            <p className="text-slate-600 mb-4">Discover verified bank and DRT auction properties. Find high-value investment opportunities at competitive rates.</p>
            <span className="text-brand-600 font-bold text-sm">Explore Marketplace →</span>
          </div>
        </Link>
        
        <Link href="/ai-insights" className="bg-slate-50 rounded-3xl p-8 flex items-start gap-6 hover:bg-slate-100 transition-colors border border-slate-100">
          <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center flex-shrink-0">
            <FiCpu className="w-8 h-8 text-brand-500" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">AI Scoring & Insights</h3>
            <p className="text-slate-600 mb-4">Make smarter property decisions with AI insights. Analyze every property with data-driven confidence.</p>
            <span className="text-brand-600 font-bold text-sm">Learn about our AI →</span>
          </div>
        </Link>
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
