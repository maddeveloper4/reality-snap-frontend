import React from 'react';
import Link from 'next/link';
import { FiUsers, FiTool, FiTag, FiCpu } from 'react-icons/fi';
import { FaHome, FaMapMarkerAlt, FaSmile, FaStar } from 'react-icons/fa';

export default function ExplorePlatformSection() {
  return (
    <div className="py-20 max-w-[1440px] mx-auto px-4 lg:px-20">
      <div className="text-center mb-12">
        <h2 className="text-[28px] md:text-[32px] font-extrabold text-[#111827] dark:text-[#0D1931] dark:text-[#B8CDF4] mb-2">Explore Our Platform</h2>
      </div>
      
      <div className="flex flex-col lg:flex-row gap-6 mb-20">
        {/* Featured Left Card - Vendors */}
        <Link href="/vendors" className="flex-[1.5] bg-[#f0f8f1] rounded-[24px] p-8 md:p-10 flex flex-col justify-between hover:shadow-xl transition-shadow border border-slate-100 dark:border-white/5 min-h-[420px] relative overflow-hidden group">
          <div className="absolute inset-0 bg-[url('https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/vendor-marketplace.jpg')] bg-cover bg-right z-0 transition-transform duration-700 group-hover:scale-105"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#f0f8f1] via-[#f0f8f1]/95 to-transparent w-full md:w-3/4 z-0"></div>
          
          <div className="relative z-10 w-full max-w-sm">
              <h3 className="text-2xl font-bold text-slate-900 mb-3">Vendors Marketplace</h3>
              <p className="text-slate-600 mb-6 leading-relaxed text-[15px]">Property management, interiors, vastu, furniture, electrical, decor, flooring & tiles.</p>
            <div className="flex flex-col gap-3 mb-8">
               <span className="flex items-center gap-2 font-bold text-green-800 text-[13px]"><FiTool className="text-green-600"/> 1200+ Verified Vendors</span>
               <span className="flex items-center gap-2 font-bold text-green-800 text-[13px]"><FiTool className="text-green-600"/> Transparent Pricing</span>
               <span className="flex items-center gap-2 font-bold text-green-800 text-[13px]"><FiTool className="text-green-600"/> Quality Services</span>
            </div>
            <button className="bg-[#0E9B00] text-white px-6 py-2.5 rounded-lg font-bold shadow hover:bg-[#0F7715] transition-colors text-sm w-max">Explore Marketplace</button>
          </div>
        </Link>
        
        {/* Right Stacked Cards */}
        <div className="flex-1 flex flex-col gap-4">
          <Link href="/brokers" className="bg-white dark:bg-[#0D1931] rounded-[24px] p-3 flex items-center justify-between hover:-translate-y-1 transition-transform border border-white/5 group flex-1">
             <div className="flex items-center gap-5">
                <img src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/explore-brokers.png" alt="Brokers & Agents" className="w-[132px] h-[120px] rounded-[16px] object-cover flex-shrink-0" />
                  <div>
                    <h3 className="text-[17px] font-bold text-slate-900 dark:text-white mb-1">Brokers & Agents</h3>
                    <p className="text-slate-600 dark:text-[#B8CDF4] text-[13px] leading-snug max-w-[280px] line-clamp-2">Connect with verified brokers and agents, browse active listings, and get expert guidance.</p>
                  </div>
             </div>
             <span className="text-[#0D1931] dark:text-[#B8CDF4] group-hover:text-[#0E9B00] transition-colors hidden md:block text-2xl font-light pr-4">›</span>
          </Link>
          
          <Link href="/auction" className="bg-white dark:bg-[#0D1931] rounded-[24px] p-3 flex items-center justify-between hover:-translate-y-1 transition-transform border border-white/5 group flex-1">
             <div className="flex items-center gap-5">
                <img src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/explore-auction.png" alt="Auction Properties" className="w-[132px] h-[120px] rounded-[16px] object-cover flex-shrink-0" />
                  <div>
                    <h3 className="text-[17px] font-bold text-slate-900 dark:text-white mb-1">Auction Properties</h3>
                    <p className="text-slate-600 dark:text-[#B8CDF4] text-[13px] leading-snug max-w-[280px] line-clamp-2">Discover verified bank and DRT auction properties. Find high-value investment opportunities...</p>
                  </div>
             </div>
             <span className="text-[#0D1931] dark:text-[#B8CDF4] group-hover:text-[#0E9B00] transition-colors hidden md:block text-2xl font-light pr-4">›</span>
          </Link>
          
          <Link href="/ai-insights" className="bg-white dark:bg-[#0D1931] rounded-[24px] p-3 flex items-center justify-between hover:-translate-y-1 transition-transform border border-white/5 group flex-1">
             <div className="flex items-center gap-5">
                <img src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/explore-ai.png" alt="AI Scoring" className="w-[132px] h-[120px] rounded-[16px] object-cover flex-shrink-0" />
                  <div>
                    <h3 className="text-[17px] font-bold text-slate-900 dark:text-white mb-1">AI Scoring</h3>
                    <p className="text-slate-600 dark:text-[#B8CDF4] text-[13px] leading-snug max-w-[280px] line-clamp-2">Make smarter property decisions with AI insights. Analyze every property with data-driven confidence.</p>
                  </div>
             </div>
             <span className="text-[#0D1931] dark:text-[#B8CDF4] group-hover:text-[#0E9B00] transition-colors hidden md:block text-2xl font-light pr-4">›</span>
          </Link>
        </div>
      </div>
      
      {/* Stats Cards Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
        <div className="bg-white dark:bg-[#14223A] dark:border dark:border-[#30415A] p-8 rounded-[24px] shadow-[0_48px_80px_0_rgba(17,12,46,0.15)] flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-green-50 dark:bg-[#0FB500]/10 text-[#0E9B00] dark:text-[#0FB500] rounded-full flex items-center justify-center mb-4">
            <FaHome size={20} />
          </div>
          <p className="text-2xl md:text-[28px] font-extrabold text-[#194082] dark:text-[#F5F7F6] mb-1">50,000+</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Properties Listed</p>
        </div>
        
        <div className="bg-white dark:bg-[#14223A] dark:border dark:border-[#30415A] p-8 rounded-[24px] shadow-[0_48px_80px_0_rgba(17,12,46,0.15)] flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-green-50 dark:bg-[#0FB500]/10 text-[#0E9B00] dark:text-[#0FB500] rounded-full flex items-center justify-center mb-4">
            <FaMapMarkerAlt size={20} />
          </div>
          <p className="text-2xl md:text-[28px] font-extrabold text-[#194082] dark:text-[#F5F7F6] mb-1">30+</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Prime Locations</p>
        </div>
        
        <div className="bg-white dark:bg-[#14223A] dark:border dark:border-[#30415A] p-8 rounded-[24px] shadow-[0_48px_80px_0_rgba(17,12,46,0.15)] flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-green-50 dark:bg-[#0FB500]/10 text-[#0E9B00] dark:text-[#0FB500] rounded-full flex items-center justify-center mb-4">
            <FaSmile size={20} />
          </div>
          <p className="text-2xl md:text-[28px] font-extrabold text-[#194082] dark:text-[#F5F7F6] mb-1">10,000+</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Happy Buyers</p>
        </div>
        
        <div className="bg-white dark:bg-[#14223A] dark:border dark:border-[#30415A] p-8 rounded-[24px] shadow-[0_48px_80px_0_rgba(17,12,46,0.15)] flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 bg-green-50 dark:bg-[#0FB500]/10 text-[#0E9B00] dark:text-[#0FB500] rounded-full flex items-center justify-center mb-4">
            <FaStar size={20} />
          </div>
          <p className="text-2xl md:text-[28px] font-extrabold text-[#194082] dark:text-[#F5F7F6] mb-1">5,000+</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Verified Brokers</p>
        </div>
      </div>
    </div>
  );
}
