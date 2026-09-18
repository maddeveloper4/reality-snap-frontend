import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { FiMapPin } from 'react-icons/fi';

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

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
});

export default function MapPreviewSection({ properties = [] }) {
  return (
    <div className="py-20 px-4 bg-white dark:bg-[#0D1931]">
      <div className="max-w-[1440px] mx-auto px-4 lg:px-20">
        <div className="mb-6">
          <h2 className="text-[36px] font-extrabold text-[#0b2047] dark:text-[#0D1931] dark:text-[#B8CDF4] leading-[40px] tracking-tight mb-2">Find Home on the Maps</h2>
          <p className="text-[#626A78] dark:text-[#0D1931] dark:text-[#B8CDF4] text-sm mb-4">Pan and zoom across the map to explore listings with live price pins - tap a pin to preview the home.</p>
          <Link
            href="/properties?view=map"
            className="inline-flex items-center justify-center gap-2 bg-[#0E9B00] text-white px-5 py-2.5 rounded-full font-bold hover:bg-[#0c8500] transition-colors text-sm shadow-sm"
          >
            <FiMapPin size={16} /> Open full map search
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row gap-[24px]">
          {/* Map */}
          <div className="flex-1 relative h-[624px] rounded-2xl overflow-hidden shadow-sm border border-[#e6e9ed] dark:border-white/10 z-0 bg-slate-100">
            <PropertyMap properties={properties} />
          </div>

          {/* Right side: vertical property cards */}
          <div className="w-full lg:w-[400px] shrink-0 flex flex-col justify-between gap-[10px] h-[624px] pr-1">
            {properties.slice(0, 3).map((prop, i) => {
              const cover = prop.media?.[0]?.url || prop.images?.[0]?.url;
              const bedrooms = prop.features?.bedrooms || prop.bedrooms;
              const bathrooms = prop.features?.bathrooms || prop.bathrooms;
              const locality = [prop.address?.locality, prop.address?.city, prop.address?.state].filter(Boolean).join(', ') || 'Location unavailable';
              const price = prop.price >= 10000000
                ? `₹${(prop.price / 10000000).toFixed(2)} Cr`
                : prop.price >= 100000
                ? `₹${(prop.price / 100000).toFixed(2)} L`
                : prop.price ? `₹${prop.price}` : 'Price on Request';

              return (
                <Link
                  href={`/properties/${prop.slug || prop._id}`}
                  key={i}
                  className="bg-white dark:bg-[#112240] rounded-2xl border border-[#e6e9ed] dark:border-white/5 hover:shadow-lg transition-all group overflow-hidden flex flex-row flex-1 p-4 gap-4"
                >
                  {/* Left Side: Photo & Price overlay */}
                  <div className="w-[140px] h-full overflow-hidden bg-slate-100 dark:bg-[#112240]/50 flex-shrink-0 rounded-[12px]">
                    {cover ? (
                      <img
                        src={cover}
                        alt={prop.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <MdOutlineApartment size={36} />
                      </div>
                    )}
                  </div>

                  {/* Details */}
                  <div className="flex-1 flex flex-col py-1 min-w-0">
                    <h4 className="font-[800] text-[#0A1F46] dark:text-[#F5F7F6] text-[16px] leading-relaxed pb-1 truncate shrink-0">{prop.title}</h4>
                    <p className="text-[12px] text-[#A9AFBA] dark:text-[#0D1931] dark:text-[#B8CDF4] line-clamp-2 leading-snug mb-2 font-[400] shrink-0">{prop.description || `An elegant ${bedrooms || 3}-bedroom, ${bathrooms || 2.5}-bathroom ${(prop.propertyType || 'townhouse').toLowerCase().replace('_', ' ')} in a gated community...`}</p>
                    <p className="font-[800] text-[#1b4b82] dark:text-[#3b82f6] text-[18px] mb-1.5 shrink-0">{price}</p>
                    
                    <div className="flex items-center gap-1.5 mb-3 shrink-0">
                      <svg width="12" height="16" viewBox="0 0 16 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                        <path d="M16 8C16 12.418 8 20 8 20C8 20 0 12.418 0 8C0 5.87827 0.842855 3.84344 2.34315 2.34315C3.84344 0.842855 5.87827 0 8 0C10.1217 0 12.1566 0.842855 13.6569 2.34315C15.1571 3.84344 16 5.87827 16 8Z" fill="#0E9B00"/>
                        <circle cx="8" cy="8" r="3.5" fill="white" />
                      </svg>
                      <p className="text-[12px] text-[#0A1F46] dark:text-[#F5F7F6] truncate font-[700]">{locality}</p>
                    </div>

                    <div className="flex gap-2 mt-auto">
                      <span className="flex items-center gap-[3px] bg-[#ECFCE6] dark:bg-[#0D1931] border border-transparent dark:border-white/10 px-[10.5px] py-[4.5px] rounded-[21px] text-[11px] font-[700] text-[#0A1F46] dark:text-[#0D1931] dark:text-[#B8CDF4] h-[25px] whitespace-nowrap">
                        <BedIcon className="text-[#222222] dark:text-[#0D1931] dark:text-[#B8CDF4]" /> {bedrooms || 3}
                      </span>
                      <span className="flex items-center gap-[3px] bg-[#ECFCE6] dark:bg-[#0D1931] border border-transparent dark:border-white/10 px-[10.5px] py-[4.5px] rounded-[21px] text-[11px] font-[700] text-[#0A1F46] dark:text-[#0D1931] dark:text-[#B8CDF4] h-[25px] whitespace-nowrap">
                        <BathIcon className="text-[#222222] dark:text-[#0D1931] dark:text-[#B8CDF4]" /> {bathrooms || 2}
                      </span>
                      <span className="flex items-center gap-[3px] bg-[#ECFCE6] dark:bg-[#0D1931] border border-transparent dark:border-white/10 px-[10.5px] py-[4.5px] rounded-[21px] text-[11px] font-[700] text-[#0A1F46] dark:text-[#0D1931] dark:text-[#B8CDF4] h-[25px] whitespace-nowrap capitalize">
                        <HouseIcon className="text-[#222222] dark:text-[#F5F7F6]" /> {(prop.propertyType || 'Apartment').replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

