import React from 'react';
import Link from 'next/link';
import ImageWithFallback from '@/components/common/ImageWithFallback';

export default function PropertyTypesSection() {
  const types = [
    { title: 'Villas', count: '6,300+', image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80' },
    { title: 'Residential\nApartments', count: '16,000+', image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80' },
    { title: 'Builder\nFloors', count: '3,200+', image: 'https://images.unsplash.com/photo-1613553507747-5f8d62ad5904?w=800&q=80' },
    { title: 'Commercial\nOffices & Shops', count: '4,000+', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80' },
    { title: 'Plots / Lands', count: '16,000+', image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80' },
    { title: 'Auction\nProperties', count: '1,900+', image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=800&q=80' },
    { title: 'Farmhouse', count: '1,200+', image: 'https://images.unsplash.com/photo-1590001155093-a3c66ab0c3ff?w=800&q=80' },
    { title: 'Farm Land', count: '800+', image: 'https://images.unsplash.com/photo-1500076656116-558758c991c1?w=800&q=80' },
  ];

  return (
    <div className="py-24 max-w-[1440px] mx-auto px-4 lg:px-20">
      <div className="mb-12 text-left">
        <h2 className="text-[36px] font-extrabold leading-[40px] tracking-tight" style={{ color: 'var(--rt-text-primary)' }}>Discover Properties by Type</h2>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
        {types.map((type, i) => (
          <Link href={`/properties?type=${type.title.replace('\n', ' ')}`} key={i} className="group relative aspect-[4/3] rounded-[24px] overflow-hidden bg-slate-100 dark:bg-[#14223A] shadow-sm hover:shadow-md transition-shadow">
            <ImageWithFallback src={type.image} alt={type.title.replace('\n', ' ')} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-in-out" />
            
            {/* Gradient overlay for text readability matching design */}
            <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent"></div>
            
            <div className="absolute inset-0 p-6 flex flex-col justify-end">
              <h3 className="text-white font-bold text-[22px] md:text-[24px] leading-[1.2] mb-1.5 whitespace-pre-line">
                {type.title}
              </h3>
              <p className="text-white/80 text-[13px] font-medium tracking-wide">
                {type.count} Properties
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
