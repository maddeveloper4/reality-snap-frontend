import React from 'react';
import MainSearchBar from '@/components/search/MainSearchBar';

export default function HeroSection() {
  return (
    <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 flex flex-col items-center justify-center text-center px-4 min-h-[500px] lg:min-h-[600px]">
      <div className="absolute inset-0 z-0 bg-[url('https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/hero-bg.jpg')] bg-cover bg-center">
        <div className="absolute inset-0 bg-slate-900/40 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/60"></div>
      </div>
      
      <div className="relative z-10 w-full max-w-4xl mx-auto text-white mt-12">
        <h1 className="text-[40px] md:text-[64px] leading-[1.1] md:leading-[70px] font-black mb-10 drop-shadow-md text-white">Find Your Dream Property</h1>
        <div className="w-full max-w-4xl mx-auto">
          <MainSearchBar />
        </div>
      </div>
    </div>
  );
}
