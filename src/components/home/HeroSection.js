import React from 'react';
import MainSearchBar from '@/components/search/MainSearchBar';

export default function HeroSection() {
  return (
    <div suppressHydrationWarning className="relative flex flex-col justify-center w-full min-h-[75vh] min-h-[660px] md:min-h-[700px] lg:min-h-[740px] py-20 md:py-28">
      <div className="absolute inset-0 z-0 bg-[url('https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/hero-bg.jpg')] bg-cover bg-center">
        <div className="absolute inset-0 bg-slate-900/40 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/60"></div>
      </div>

      <div suppressHydrationWarning className="relative z-10 w-full max-w-[1440px] mx-auto px-4 lg:px-[80px] text-white text-left">
        <h1 suppressHydrationWarning className="text-4xl md:text-[54px] lg:text-[60px] font-black mb-8 drop-shadow-md text-white text-left tracking-tight leading-[1.12]">Find Your Dream Property</h1>
        <div className="w-full">
          <MainSearchBar />
        </div>
      </div>
    </div>
  );
}
