import { FiCheckCircle, FiSearch, FiMap, FiTrendingUp } from 'react-icons/fi';
import ImageWithFallback from '@/components/common/ImageWithFallback';

export default function WhyChooseUsSection() {
  return (
    <div className="py-24 px-4 bg-white dark:bg-[#0B162B]">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-20 flex flex-c+ol lg:flex-row gap-16 items-center">
        {/* Left Side: Text and Image */}
        <div className="flex-1 w-full text-center lg:text-left">
          <h2 className="text-[28px] md:text-[32px] font-extrabold text-[#0D1931] dark:text-[#F5F7F6] mb-6">
            Why Choose Reality Snap?
          </h2>
          <p className="text-slate-600 dark:text-[#B8CDF4] mb-10 max-w-lg mx-auto lg:mx-0 text-[15px] leading-relaxed">
            AI-powered platform with verified listings and comprehensive tools for property buyers, sellers, and investors.
          </p>
          
          <div className="relative w-full max-w-xl mx-auto lg:mx-0">
            <ImageWithFallback 
              src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/why-choose-us.png" 
              alt="Modern House" 
              className="w-full h-auto object-contain" 
            />
          </div>
        </div>
        
        {/* Right Side: 2x2 Grid of Cards */}
        <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-6 lg:gap-8">
          <div className="bg-white dark:bg-[#14223A] shadow-[0_48px_80px_rgba(17,12,46,0.15)] dark:shadow-none border border-slate-100 dark:border-[#30415A] p-8 rounded-[24px] text-center hover:-translate-y-1 transition-transform">
            <div className="w-14 h-14 bg-[#0E9B00]/10 dark:bg-[#0E9B00]/20 text-[#0E9B00] rounded-full flex items-center justify-center mx-auto mb-5">
              <FiSearch className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-3 text-[17px]">AI-Powered Search</h3>
            <p className="text-[13px] text-slate-600 dark:text-[#B8CDF4] leading-relaxed">Smart recommendations based on your preferences and browsing patterns.</p>
          </div>
          
          <div className="bg-white dark:bg-[#14223A] shadow-[0_48px_80px_rgba(17,12,46,0.15)] dark:shadow-none border border-slate-100 dark:border-[#30415A] p-8 rounded-[24px] text-center hover:-translate-y-1 transition-transform">
            <div className="w-14 h-14 bg-brand-50 dark:bg-[#194082]/40 text-brand-600 dark:text-[#B8CDF4] rounded-full flex items-center justify-center mx-auto mb-5">
              <FiCheckCircle className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-3 text-[17px]">Verified Listings</h3>
            <p className="text-[13px] text-slate-600 dark:text-[#B8CDF4] leading-relaxed">Every listing goes through an ownership document verification process.</p>
          </div>
          
          <div className="bg-white dark:bg-[#14223A] shadow-[0_48px_80px_rgba(17,12,46,0.15)] dark:shadow-none border border-slate-100 dark:border-[#30415A] p-8 rounded-[24px] text-center hover:-translate-y-1 transition-transform">
            <div className="w-14 h-14 bg-brand-50 dark:bg-[#194082]/40 text-brand-600 dark:text-[#B8CDF4] rounded-full flex items-center justify-center mx-auto mb-5">
              <FiMap className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-3 text-[17px]">Map Discovery</h3>
            <p className="text-[13px] text-slate-600 dark:text-[#B8CDF4] leading-relaxed">Interactive map with price pins, satellite view, and nearby landmarks.</p>
          </div>
          
          <div className="bg-white dark:bg-[#14223A] shadow-[0_48px_80px_rgba(17,12,46,0.15)] dark:shadow-none border border-slate-100 dark:border-[#30415A] p-8 rounded-[24px] text-center hover:-translate-y-1 transition-transform">
            <div className="w-14 h-14 bg-[#0E9B00]/10 dark:bg-[#0E9B00]/20 text-[#0E9B00] rounded-full flex items-center justify-center mx-auto mb-5">
              <FiTrendingUp className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white mb-3 text-[17px]">Investment Insights</h3>
            <p className="text-[13px] text-slate-600 dark:text-[#B8CDF4] leading-relaxed">AI-generated investment score (1-10) for every property with detailed analysis.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
