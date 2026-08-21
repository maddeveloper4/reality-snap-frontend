import React from 'react';
import Link from 'next/link';
import { FiCheck } from 'react-icons/fi';

export default function MobileAppCTASection() {
  return (
    <div className="relative py-24 px-4 overflow-hidden bg-brand-50">
      <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-bl from-brand-200/40 via-brand-50/10 to-transparent pointer-events-none"></div>

      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-12 relative z-10">
        <div className="flex-1 w-full text-center md:text-left">
          <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6">Take Reality Snap Wherever You Go</h2>
          <p className="text-lg text-slate-600 mb-8 max-w-lg">
            Search properties, connect with owners and manage everything on the go.
          </p>
          
          <ul className="mb-10 space-y-3 inline-block text-left mx-auto md:mx-0">
             <li className="flex items-center gap-2 text-slate-700 font-medium"><FiCheck className="text-brand-500" /> Real-time price alerts</li>
             <li className="flex items-center gap-2 text-slate-700 font-medium"><FiCheck className="text-brand-500" /> Direct chat with owners</li>
             <li className="flex items-center gap-2 text-slate-700 font-medium"><FiCheck className="text-brand-500" /> Saved searches & favorites</li>
          </ul>

          <div className="flex flex-wrap justify-center md:justify-start gap-4">
            <Link href="#" className="inline-block bg-slate-900 hover:bg-black transition-colors rounded-xl overflow-hidden px-4 py-2 flex gap-3 items-center">
              <svg className="w-8 h-8 text-white fill-current" viewBox="0 0 24 24"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91 1.65.17 3.19.88 4.22 2.45-3.01 1.81-2.55 6.13.56 7.42-.71 1.85-1.55 3.61-2.99 4.79zm-4.71-11.4c.73-.89 1.22-2.14 1.09-3.37-1.07.04-2.38.71-3.13 1.62-.68.81-1.25 2.1-1.09 3.31 1.18.09 2.4-.6 3.13-1.56z"/></svg>
              <div className="text-left">
                 <p className="text-[10px] text-white/80 uppercase font-medium">Download on the</p>
                 <p className="text-white text-lg font-bold leading-tight">App Store</p>
              </div>
            </Link>
            
            <Link href="#" className="inline-block bg-slate-900 hover:bg-black transition-colors rounded-xl overflow-hidden px-4 py-2 flex gap-3 items-center">
              <svg className="w-8 h-8 text-white fill-current" viewBox="0 0 24 24"><path d="M3.609 1.814L13.792 12 3.61 22.186a1.981 1.981 0 0 1-.22-.924V2.738c0-.342.079-.661.219-.924zM14.542 12.75l2.673 2.673-10.973 6.335c-.32.185-.688.232-1.036.14l9.336-9.148zm.75-1.5l5.127 5.127c.451.26.758.742.758 1.286 0 .544-.307 1.026-.758 1.286l-2.028-2.028-3.1-3.1 3.1-3.1 2.028-2.028c.451.26.758.742.758 1.286 0 .544-.307 1.026-.758 1.286L15.292 11.25zM14.542 11.25L5.206 2.102a1.986 1.986 0 0 1 1.036.14l10.973 6.335-2.673 2.673z"/></svg>
              <div className="text-left">
                 <p className="text-[10px] text-white/80 uppercase font-medium">Get it on</p>
                 <p className="text-white text-lg font-bold leading-tight">Google Play</p>
              </div>
            </Link>
          </div>
        </div>
        
        <div className="flex-1 w-full max-w-sm relative hidden md:block">
           <div className="w-full aspect-[9/19] bg-slate-50 rounded-[3rem] shadow-2xl border-[12px] border-slate-900 scale-110 overflow-hidden relative">
             {/* iPhone Notch */}
             <div className="absolute top-0 inset-x-0 h-6 bg-slate-900 rounded-b-xl w-32 mx-auto z-20"></div>
             
             {/* Mock App Header */}
             <div className="w-full h-[40%] bg-brand-600 rounded-b-[2rem] p-6 text-white flex flex-col justify-end pb-12 relative">
               <div className="w-12 h-12 bg-white/20 backdrop-blur rounded-full mb-4"></div>
               <div className="h-4 bg-white/50 w-3/4 rounded mb-2"></div>
               <div className="h-4 bg-white/30 w-1/2 rounded"></div>
             </div>
             
             {/* Mock App Content */}
             <div className="px-6 -mt-6 space-y-4 relative z-10">
               <div className="w-full h-24 bg-white shadow-xl shadow-slate-200/50 rounded-xl border border-slate-100 flex p-3 gap-3">
                 <div className="w-16 h-full bg-slate-100 rounded-lg"></div>
                 <div className="flex-1 space-y-2 py-1">
                   <div className="h-3 bg-slate-200 w-full rounded"></div>
                   <div className="h-3 bg-slate-200 w-2/3 rounded"></div>
                 </div>
               </div>
               <div className="w-full h-24 bg-white shadow-xl shadow-slate-200/50 rounded-xl border border-slate-100 flex p-3 gap-3">
                 <div className="w-16 h-full bg-slate-100 rounded-lg"></div>
                 <div className="flex-1 space-y-2 py-1">
                   <div className="h-3 bg-slate-200 w-full rounded"></div>
                   <div className="h-3 bg-slate-200 w-2/3 rounded"></div>
                 </div>
               </div>
               <div className="w-full h-24 bg-white shadow-xl shadow-slate-200/50 rounded-xl border border-slate-100 flex p-3 gap-3">
                 <div className="w-16 h-full bg-slate-100 rounded-lg"></div>
                 <div className="flex-1 space-y-2 py-1">
                   <div className="h-3 bg-slate-200 w-full rounded"></div>
                   <div className="h-3 bg-slate-200 w-2/3 rounded"></div>
                 </div>
               </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
