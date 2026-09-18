import React from 'react';
import Link from 'next/link';
import { FiArrowRight } from 'react-icons/fi';
import ImageWithFallback from '@/components/common/ImageWithFallback';

const BedIcon = ({ className }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M4.66602 4.37203V5.7987C5.09217 5.91476 5.53168 5.9746 5.97335 5.9767C6.43243 5.97922 6.88973 5.91934 7.33268 5.7987V4.37203C6.45586 4.16492 5.54284 4.16492 4.66602 4.37203ZM8.66602 5.7987V4.37203C9.54278 4.1644 10.4559 4.1644 11.3327 4.37203V5.7987C10.8897 5.91934 10.4324 5.97922 9.97335 5.9767C9.53168 5.9746 9.09217 5.91476 8.66602 5.7987Z" fill="currentColor"/>
    <path fillRule="evenodd" clipRule="evenodd" d="M13.9993 6.7895V1.3335H1.99935V6.7895C1.61047 6.92647 1.27354 7.18046 1.0348 7.5166C0.796065 7.85274 0.66724 8.25454 0.666016 8.66683V12.6668H2.34802L1.54802 14.6668H2.98402L3.78402 12.6668H12.2147L13.0147 14.6668H14.4507L13.6507 12.6668H15.3327V8.66683C15.3315 8.25454 15.2026 7.85274 14.9639 7.5166C14.7252 7.18046 14.3882 6.92647 13.9993 6.7895ZM3.33268 2.66683H12.666V6.66683H3.33268V2.66683ZM13.9993 11.3335H1.99935V8.66683C1.99935 8.2995 2.29868 8.00016 2.66602 8.00016H13.3327C13.7 8.00016 13.9993 8.2995 13.9993 8.66683V11.3335Z" fill="currentColor"/>
  </svg>
);

const BathIcon = ({ className }) => (
  <svg width="16" height="15" viewBox="0 0 16 15" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M11.232 5.33333C11.5007 5.71133 11.6627 6.16933 11.6653 6.66667H13.6967C13.6602 6.76296 13.6312 6.86192 13.61 6.96267L12.8053 11.4493C12.7387 11.768 12.412 12 12.0293 12H3.97067C3.588 12 3.262 11.768 3.19867 11.468L2.386 6.94333C2.3658 6.84929 2.33884 6.75683 2.30533 6.66667H7.37933C7.724 6.69133 8 6.97 8 7.32267V8.66667H10.6667V6.66667C10.6667 6.31305 10.5262 5.97391 10.2761 5.72386C10.0261 5.47381 9.68696 5.33333 9.33333 5.33333H6V2.19C6 1.66133 6.38467 1.33333 7.00333 1.33333C7.618 1.33333 8 1.66133 8 2.19V2.662H9.33333V2.19C9.33333 0.92 8.35333 0 7.00333 0C5.65 0 4.66667 0.920667 4.66667 2.19V5.33333H0V6.66667H0.305333C0.688 6.66667 1.014 6.89867 1.07733 7.19867L1.89 11.7227C2.00733 12.2827 2.372 12.7467 2.86067 13.0313L2.20867 14.6667H3.644L4.176 13.3333H11.8247L12.356 14.6667H13.7913L13.1387 13.0307C13.628 12.744 13.994 12.2753 14.114 11.704L14.9187 7.218C14.986 6.898 15.312 6.66667 15.6947 6.66667H16V5.33333H11.232Z" fill="currentColor"/>
  </svg>
);

const HouseIcon = ({ className }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M1.33398 14.6665H14.6673" stroke="currentColor" strokeWidth="1.2" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M1.9668 14.6665L2.00013 6.6465C2.00013 6.23983 2.19346 5.8532 2.51346 5.59987L7.18013 1.96652C7.66013 1.59319 8.33346 1.59319 8.82013 1.96652L13.4868 5.59319C13.8135 5.84653 14.0001 6.23316 14.0001 6.6465V14.6665" stroke="currentColor" strokeWidth="1.2" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path d="M8.66732 11.3335H7.33398C6.78065 11.3335 6.33398 11.7802 6.33398 12.3335V14.6668H9.66732V12.3335C9.66732 11.7802 9.22065 11.3335 8.66732 11.3335Z" stroke="currentColor" strokeWidth="1.2" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path d="M6.33398 9.16683H5.00065C4.63398 9.16683 4.33398 8.86683 4.33398 8.50016V7.50016C4.33398 7.1335 4.63398 6.8335 5.00065 6.8335H6.33398C6.70065 6.8335 7.00065 7.1335 7.00065 7.50016V8.50016C7.00065 8.86683 6.70065 9.16683 6.33398 9.16683Z" stroke="currentColor" strokeWidth="1.2" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path d="M11 9.16683H9.66667C9.3 9.16683 9 8.86683 9 8.50016V7.50016C9 7.1335 9.3 6.8335 9.66667 6.8335H11C11.3667 6.8335 11.6667 7.1335 11.6667 7.50016V8.50016C11.6667 8.86683 11.3667 9.16683 11 9.16683Z" stroke="currentColor" strokeWidth="1.2" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path d="M12.6662 4.6665L12.6462 2.6665H9.71289" stroke="currentColor" strokeWidth="1.2" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default function NewDevelopmentsSection({ properties = [] }) {
  // Ensure properties is an array
  const safeProperties = Array.isArray(properties) ? properties : [];
  
  // Map API fields to UI properties, fallback to defaults for missing fields
  const displayProperties = safeProperties.map(p => ({
    id: p._id || p.id,
    title: p.title,
    price: p.price,
    type: p.propertyType || 'Property',
    beds: p.bedrooms || p.features?.bedrooms || 1,
    baths: p.bathrooms || p.features?.bathrooms || 1,
    image: p.media?.[0]?.url || p.images?.[0]?.url
  }));

  return (
    <section style={{ background: 'var(--rt-bg-section)' }}>
      <div className="max-w-[1440px] mx-auto px-4 lg:px-20 py-20">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-[36px] font-extrabold leading-[40px] tracking-tight" style={{ color: 'var(--rt-text-primary)' }}>New Developments</h2>
            <p className="mt-2 max-w-2xl" style={{ color: 'var(--rt-text-secondary)' }}>
              Fulfill your career dreams, enjoy all the achievements of the city center and luxury housing to the fullest.
            </p>
          </div>
          <Link href="/properties" className="text-brand-600 font-semibold hover:text-brand-700 items-center gap-1 hidden md:flex">
            View All <FiArrowRight />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayProperties.slice(0, 3).map(p => {
            const displayPrice = p.price >= 10000000 
              ? `₹${(p.price / 10000000).toFixed(2)} Cr`
              : p.price >= 100000 
              ? `₹${(p.price / 100000).toFixed(2)} L`
              : p.price ? `₹${p.price}` : 'Price on Request';

            return (
            <Link href={`/properties/${p.id}`} key={p.id} className="group border border-white/5 rounded-[32px] overflow-hidden hover:shadow-xl transition-all bg-white dark:bg-[#14223A] flex flex-col p-4">
              <div className="h-[220px] relative overflow-hidden rounded-2xl bg-slate-100 dark:bg-[#101D33]">
                 <ImageWithFallback src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                 <div className="absolute top-3 left-3 bg-white dark:bg-[#14223A] px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                   <span className="w-2 h-2 rounded-full bg-green-500"></span>
                   <span className="text-[10px] font-extrabold text-slate-800 dark:text-[#F5F7F6] tracking-wide">RERA</span>
                 </div>
                 <div 
                   onClick={(e) => {
                     e.preventDefault();
                     e.stopPropagation();
                     // TODO: Implement actual wishlist logic
                   }}
                   className="absolute top-3 right-3 w-8 h-8 bg-black/40 backdrop-blur rounded-full flex items-center justify-center text-white hover:bg-brand-600 transition-colors cursor-pointer"
                 >
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
                 </div>
              </div>
              <div className="pt-5 flex-1 flex flex-col min-w-0">
                <h3 className="font-[800] text-[#0A1F46] dark:text-[#F5F7F6] text-[17px] mb-1.5 truncate">{p.title}</h3>
                <p className="text-[12px] text-[#A9AFBA] dark:text-[#0D1931] dark:text-[#F5F7F6] mb-4 line-clamp-2 leading-snug font-[400]">A stunning {p.beds}-bedroom, {p.baths}-bathroom {(p.type || 'property').toLowerCase().replace(/_/g, ' ')} in a peaceful suburban neighborhood...</p>
                
                <div className="flex gap-2 mb-5">
                  <span className="flex items-center gap-[3px] bg-white dark:bg-[#101D33] border border-white/10 px-[10.5px] py-[4.5px] rounded-[21px] text-[11px] font-[700] text-[#0D1931] dark:text-[#F5F7F6] h-[25px] whitespace-nowrap">
                    <BedIcon className="text-[#222222] dark:text-[#F5F7F6]" /> {p.beds}
                  </span>
                  <span className="flex items-center gap-[3px] bg-white dark:bg-[#101D33] border border-white/10 px-[10.5px] py-[4.5px] rounded-[21px] text-[11px] font-[700] text-[#0D1931] dark:text-[#F5F7F6] h-[25px] whitespace-nowrap">
                    <BathIcon className="text-[#222222] dark:text-[#F5F7F6]" /> {p.baths}
                  </span>
                  <span className="flex items-center gap-[3px] bg-[#ECFCE6] dark:bg-[#14223A] px-[10.5px] py-[4.5px] rounded-[21px] text-[11px] font-[700] text-[#0A1F46] dark:text-[#0D1931] dark:text-[#F5F7F6] h-[25px] whitespace-nowrap capitalize">
                    <HouseIcon className="text-[#222222] dark:text-[#F5F7F6]" /> {p.type.replace(/_/g, ' ')}
                  </span>
                </div>
                
                <div className="mt-auto flex justify-between items-center pt-2">
                  <div>
                    <p className="text-[11px] text-[#A9AFBA] font-[700] capitalize mb-0.5">Price</p>
                    <p className="text-[18px] font-[800] text-white">{displayPrice}</p>
                  </div>
                  <button className="bg-[#0E9B00] text-white text-[12px] font-[700] px-4 py-2.5 rounded-lg hover:bg-[#0b7d00] transition-colors">
                    View Property Details
                  </button>
                </div>
              </div>
            </Link>
          )})}
        </div>
      </div>
    </section>
  );
}
