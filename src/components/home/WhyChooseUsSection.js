import { FiCheckCircle, FiSearch, FiMap, FiTrendingUp } from 'react-icons/fi';
import ImageWithFallback from '@/components/common/ImageWithFallback';

const features = [
  {
    icon: <FiSearch className="w-6 h-6" />,
    title: 'AI-Powered Search',
    desc: 'Smart recommendations based on your preferences and browsing patterns.',
    iconBg: 'color-mix(in srgb, var(--rt-green) 15%, transparent)',
    iconColor: 'var(--rt-green)',
  },
  {
    icon: <FiCheckCircle className="w-6 h-6" />,
    title: 'Verified Listings',
    desc: 'Every listing goes through an ownership document verification process.',
    iconBg: 'color-mix(in srgb, var(--rt-green) 15%, transparent)',
    iconColor: 'var(--rt-green)',
  },
  {
    icon: <FiMap className="w-6 h-6" />,
    title: 'Map Discovery',
    desc: 'Interactive map with price pins, satellite view, and nearby landmarks.',
    iconBg: 'color-mix(in srgb, var(--rt-green) 15%, transparent)',
    iconColor: 'var(--rt-green)',
  },
  {
    icon: <FiTrendingUp className="w-6 h-6" />,
    title: 'Investment Insights',
    desc: 'AI-generated investment score (1-10) for every property with detailed analysis.',
    iconBg: 'color-mix(in srgb, var(--rt-green) 15%, transparent)',
    iconColor: 'var(--rt-green)',
  },
];

export default function WhyChooseUsSection() {
  return (
    <div className="py-24 px-4" style={{ background: 'var(--rt-bg-page)' }}>
      <div className="max-w-[1440px] mx-auto px-4 lg:px-20 flex flex-col lg:flex-row gap-16 items-center">
        {/* Left Side: Text and Image */}
        <div className="flex-1 w-full text-center lg:text-left">
          <h2 className="text-[28px] md:text-[32px] font-extrabold mb-6" style={{ color: 'var(--rt-text-primary)' }}>
            Why Choose Reality Snap?
          </h2>
          <p className="mb-10 max-w-lg mx-auto lg:mx-0 text-[15px] leading-relaxed" style={{ color: 'var(--rt-text-secondary)' }}>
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
          {features.map(f => (
            <div
              key={f.title}
              className="p-8 rounded-[24px] text-center hover:-translate-y-1 transition-transform shadow-[0_48px_80px_rgba(17,12,46,0.15)]"
              style={{ background: 'var(--rt-bg-card)', border: '1px solid var(--rt-border)' }}
            >
              <div
                className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-5"
                style={{ background: f.iconBg, color: f.iconColor }}
              >
                {f.icon}
              </div>
              <h3 className="font-bold mb-3 text-[17px]" style={{ color: 'var(--rt-text-primary)' }}>{f.title}</h3>
              <p className="text-[13px] leading-relaxed" style={{ color: 'var(--rt-text-secondary)' }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
