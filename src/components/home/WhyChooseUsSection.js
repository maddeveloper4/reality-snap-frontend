import React from 'react';
import { FiCheckCircle, FiSearch, FiMap, FiTrendingUp } from 'react-icons/fi';

export default function WhyChooseUsSection() {
  return (
    <div className="py-20 px-4 bg-slate-50 border-y border-slate-200">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12 items-center">
        <div className="flex-1 w-full text-center lg:text-left">
          <p className="text-brand-600 font-bold uppercase tracking-wider text-sm mb-2">why choose us</p>
          <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-6">Why Choose Reality Snap?</h2>
          <p className="text-slate-600 mb-8 max-w-lg mx-auto lg:mx-0">
            AI-powered platform with verified listings and comprehensive tools for property buyers, sellers, and investors.
          </p>
          
          {/* Decorative Home Image */}
          <div className="relative w-full max-w-md mx-auto lg:mx-0 aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl">
            <img src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80" className="w-full h-full object-cover" alt="Modern House" />
          </div>
        </div>
        
        <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-green-50 text-brand-600 rounded-full flex items-center justify-center mx-auto mb-4">
               <FiSearch className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">AI-Powered Search</h3>
            <p className="text-sm text-slate-500">Smart recommendations based on your preferences and browsing patterns.</p>
          </div>
          
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
               <FiCheckCircle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">Verified Listings</h3>
            <p className="text-sm text-slate-500">Every listing goes through an ownership document verification process.</p>
          </div>
          
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
               <FiMap className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">Map Discovery</h3>
            <p className="text-sm text-slate-500">Interactive map with price pins, satellite view, and nearby landmarks.</p>
          </div>
          
          <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm text-center hover:-translate-y-1 transition-transform">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
               <FiTrendingUp className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 mb-2">Investment Insights</h3>
            <p className="text-sm text-slate-500">AI-generated investment score (1-10) for every property with detailed analysis.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
