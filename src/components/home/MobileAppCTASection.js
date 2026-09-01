import React from 'react';
import Link from 'next/link';
import { FaApple, FaGooglePlay } from 'react-icons/fa';

export default function MobileAppCTASection() {
  return (
    <div className="relative min-h-[calc(100vh-64px)] flex flex-col justify-center px-4 overflow-hidden bg-cover bg-center" style={{ backgroundImage: "url('https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/app-cta-bg.png')" }}>
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12 relative z-10">
        <div className="flex-1 w-full text-center md:text-left pt-10">
          <h2 className="text-[32px] md:text-[42px] font-extrabold text-[#111827] mb-6 leading-tight">
            Take Reality Snap<br />Wherever You Go
          </h2>
          <p className="text-[15px] text-slate-600 dark:text-slate-300 mb-10 max-w-sm mx-auto md:mx-0 leading-relaxed">
            Search properties, connect with owners and manage everything on the go.
          </p>
          
          <div className="flex flex-wrap justify-center md:justify-start gap-4">
            <Link href="#" className="inline-block bg-black hover:bg-slate-900 transition-colors rounded-xl overflow-hidden px-5 py-2.5 flex gap-3 items-center">
              <FaApple className="w-8 h-8 text-white" />
              <div className="text-left">
                 <p className="text-[10px] text-white uppercase font-semibold">Download on the</p>
                 <p className="text-white text-[19px] font-bold leading-none mt-0.5">App Store</p>
              </div>
            </Link>
            
            <Link href="#" className="inline-block bg-black hover:bg-slate-900 transition-colors rounded-xl overflow-hidden px-5 py-2.5 flex gap-3 items-center">
              <FaGooglePlay className="w-7 h-7 text-white" />
              <div className="text-left">
                 <p className="text-[10px] text-white uppercase font-semibold">Get it on</p>
                 <p className="text-white text-[19px] font-bold leading-none mt-0.5">Google Play</p>
              </div>
            </Link>
          </div>
        </div>
        
        <div className="flex-1 w-full max-w-sm relative hidden md:block">
           <img src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/iphone-mockup.png" alt="Reality Snap Mobile App" className="w-[300px] mx-auto drop-shadow-2xl" />
        </div>
      </div>
    </div>
  );
}
