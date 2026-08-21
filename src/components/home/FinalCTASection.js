import React from 'react';
import Link from 'next/link';
import { FiArrowUpRight } from 'react-icons/fi';

export default function FinalCTASection() {
  return (
    <div className="relative py-24 px-4 overflow-hidden bg-cover bg-center" style={{ backgroundImage: "url('/images/final-cta-bg.jpg')" }}>
      {/* Dark green overlay to match Figma */}
      <div className="absolute inset-0 bg-[#0f3a1e]/95"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-transparent to-[#0f3a1e]/80"></div>
      
      <div className="max-w-3xl mx-auto text-center relative z-10">
        <h2 className="text-[32px] md:text-[40px] font-bold text-white mb-4 leading-tight">
          Ready to Find Your Perfect Property?
        </h2>
        <p className="text-[17px] text-white/90 mb-10">
          Join thousands of buyers and sellers on Hyderabad's smartest real estate platform.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/auth/register" className="px-8 py-3.5 bg-brand-600 hover:bg-brand-500 text-white font-semibold rounded-full transition-colors">
            Get Started Free
          </Link>
          <Link href="/properties" className="px-8 py-3.5 bg-white hover:bg-slate-50 text-brand-700 font-semibold rounded-full transition-colors flex items-center gap-2">
            Browse Properties <FiArrowUpRight className="w-5 h-5 text-brand-500" />
          </Link>
        </div>
      </div>
    </div>
  );
}
