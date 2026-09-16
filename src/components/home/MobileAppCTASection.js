import React from 'react';
import Link from 'next/link';
import { FaApple, FaGooglePlay } from 'react-icons/fa';

export default function MobileAppCTASection() {
  return (
    <div className="relative min-h-[calc(100vh-64px)] flex flex-col justify-center px-4 overflow-hidden bg-cover bg-center" style={{ backgroundImage: "url('https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/app-cta-bg.png')" }}>
      <div className="max-w-[1140px] mx-auto flex flex-col md:flex-row items-center justify-between h-full relative z-10 px-4 md:px-0">
        <div className="flex-1 w-full text-center md:text-left pt-10 md:pt-0 md:mt-[-80px]">
          <h2 className="text-[42px] md:text-[80px] font-[700] text-[#000000] mb-6 leading-none tracking-[-3px]">
            Take Reality Snap<br />Wherever You Go
          </h2>
          <p className="text-[16px] md:text-[20px] font-[500] text-[#575757] dark:text-slate-300 mb-10 max-w-[548px] mx-auto md:mx-0 leading-[26px]">
            Search properties, connect with owners and manage everything on the go.
          </p>
          
          <div className="flex flex-wrap justify-center md:justify-start gap-4">
            <Link href="#" className="inline-block bg-black hover:bg-slate-900 transition-colors rounded-xl overflow-hidden px-4 py-2 flex gap-3 items-center min-w-[160px]">
              <FaApple className="w-7 h-7 text-white" />
              <div className="text-left">
                 <p className="text-[10px] text-white font-medium leading-none mb-1">Download on the</p>
                 <p className="text-white text-[18px] font-semibold leading-none">App Store</p>
              </div>
            </Link>
            
            <Link href="#" className="inline-block bg-black hover:bg-slate-900 transition-colors rounded-xl overflow-hidden px-4 py-2 flex gap-3 items-center min-w-[160px]">
              <FaGooglePlay className="w-6 h-6 text-white" />
              <div className="text-left">
                 <p className="text-[10px] text-white font-medium leading-none mb-1">GET IT ON</p>
                 <p className="text-white text-[18px] font-semibold leading-none">Google Play</p>
              </div>
            </Link>
          </div>
        </div>
        
        <div className="hidden md:block relative self-end md:mr-12 xl:mr-0 md:mb-[50px]">
           <img 
             src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/iphone-mockup.png" 
             alt="Reality Snap Mobile App" 
             className="w-[252px] h-[520px] object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.2)]" 
           />
        </div>
      </div>
    </div>
  );
}
