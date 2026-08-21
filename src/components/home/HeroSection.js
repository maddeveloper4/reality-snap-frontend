import React from 'react';
import MainSearchBar from '@/components/search/MainSearchBar';

export default function HeroSection() {
  return (
    <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden flex flex-col items-center justify-center text-center px-4">
      <div className="absolute inset-0 z-0 bg-gradient-to-br from-brand-900 via-slate-900 to-ink-900">
        <div className="absolute inset-0 bg-[url('/noise.png')] opacity-10 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/60"></div>
      </div>
      
      <div className="relative z-10 w-full max-w-4xl mx-auto text-white">
        <h1 className="text-4xl md:text-6xl font-bold mb-6 drop-shadow-md text-white">Find Your Dream Property</h1>
        <p className="text-lg md:text-xl mb-10 drop-shadow max-w-2xl mx-auto text-white">
          Explore thousands of verified properties across Hyderabad with AI-powered insights, investment scoring, and smart recommendations.
        </p>
        <div className="w-full max-w-4xl mx-auto">
          <MainSearchBar />
        </div>
      </div>
    </div>
  );
}
