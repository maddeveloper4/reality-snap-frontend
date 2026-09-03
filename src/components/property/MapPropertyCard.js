import React from 'react';
import Link from 'next/link';
import { FiMapPin } from 'react-icons/fi';
import { LuBedDouble, LuBath, LuRuler } from 'react-icons/lu';
import { MdOutlineApartment } from 'react-icons/md';
import { formatPrice } from '@/utils/cn';

export default function MapPropertyCard({ property }) {
  if (!property) return null;

  const {
    _id: propId,
    title,
    price,
    media,
    address,
    propertyType,
    description
  } = property;

  const bedrooms = property.features?.bedrooms || property.bedrooms;
  const bathrooms = property.features?.bathrooms || property.bathrooms;
  const area = property.features?.areaSqFt || property.area;

  const link = `/properties/${property.slug || propId}`;
  const cover = media?.[0]?.url || media?.[0];
  const locality = [address?.locality, address?.city].filter(Boolean).join(', ');

  const shortDesc = description 
    ? (description.length > 60 ? description.substring(0, 60) + '...' : description)
    : `A stunning property located in ${locality}...`;

  return (
    <article className="group flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-[0_2px_12px_rgba(0,0,0,0.04)] transition-all hover:shadow-lg">
      <Link href={link} className="block aspect-[16/9] w-full rounded-xl bg-slate-100 dark:bg-slate-800 relative overflow-hidden mb-4">
        {cover ? (
          <img
            src={cover}
            alt={title || 'Property'}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <span className="grid h-full w-full place-items-center text-slate-300">
            <MdOutlineApartment size={40} />
          </span>
        )}
      </Link>

      <div className="flex flex-col flex-1">
        <Link href={link}>
          <h3 className="text-[15px] font-bold text-[#1D293D] dark:text-white line-clamp-1 hover:text-[#0E9B00] transition-colors mb-1.5">
            {title || locality}
          </h3>
        </Link>
        <p className="text-[11px] font-medium text-[#8F949F] dark:text-slate-400 line-clamp-2 leading-relaxed mb-4">
          {shortDesc}
        </p>

        <div className="flex flex-wrap gap-2 mb-6">
          {bedrooms && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F0FDF4] dark:bg-slate-800 text-[10px] font-bold text-[#1D293D] dark:text-slate-300">
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="12" width="12" xmlns="http://www.w3.org/2000/svg"><path d="M2 4v16"></path><path d="M2 8h18a2 2 0 0 1 2 2v10"></path><path d="M2 17h20"></path><path d="M6 8v9"></path></svg> 
              {bedrooms}-Bedroom
            </span>
          )}
          {bathrooms && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F0FDF4] dark:bg-slate-800 text-[10px] font-bold text-[#1D293D] dark:text-slate-300">
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="12" width="12" xmlns="http://www.w3.org/2000/svg"><path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.683 3 4 3.683 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"></path><line x1="10" y1="5" x2="8" y2="7"></line><line x1="2" y1="12" x2="22" y2="12"></line><line x1="7" y1="19" x2="7" y2="21"></line><line x1="17" y1="19" x2="17" y2="21"></line></svg>
              {bathrooms}-Bathroom
            </span>
          )}
          {propertyType && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F0FDF4] dark:bg-slate-800 text-[10px] font-bold text-[#1D293D] dark:text-slate-300 capitalize">
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="12" width="12" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"></rect><path d="M9 22v-4h6v4"></path><path d="M8 6h.01"></path><path d="M16 6h.01"></path><path d="M12 6h.01"></path><path d="M12 10h.01"></path><path d="M12 14h.01"></path><path d="M16 10h.01"></path><path d="M16 14h.01"></path><path d="M8 10h.01"></path><path d="M8 14h.01"></path></svg>
              {propertyType.replace('_', ' ')}
            </span>
          )}
        </div>

        <div className="flex justify-between items-end mt-auto">
          <div>
            <span className="text-[9px] text-[#8F949F] font-bold block mb-0.5">Price</span>
            <p className="text-[16px] font-bold text-[#1D293D] dark:text-white leading-none">
              {price >= 10000000 ? `₹${(price/10000000).toFixed(2)} Cr` : price >= 100000 ? `₹${(price/100000).toFixed(2)} L` : `₹${price}`}
            </p>
          </div>
          <Link href={link} className="px-5 py-2.5 bg-[#0E9B00] text-white rounded-md text-[11px] font-bold hover:bg-[#0F7715] transition-colors shadow-sm">
            View Property Details
          </Link>
        </div>
      </div>
    </article>
  );
}
