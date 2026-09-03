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
    <article className="group flex flex-col rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition-all hover:shadow-md">
      <Link href={link} className="block aspect-[16/9] w-full bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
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

      <div className="p-4 flex flex-col flex-1">
        <Link href={link}>
          <h3 className="text-base font-bold text-[#1D293D] dark:text-white line-clamp-1 group-hover:text-[#0E9B00] transition-colors">
            {title || locality}
          </h3>
        </Link>
        <p className="text-xs text-[#626A78] dark:text-slate-400 mt-1 line-clamp-2">
          {shortDesc}
        </p>

        <div className="flex flex-wrap gap-2 mt-3">
          {bedrooms && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#F4F6F9] dark:bg-slate-800 text-[10px] font-bold text-[#1D293D] dark:text-slate-300">
              <LuBedDouble size={14} /> {bedrooms}-Bedroom
            </span>
          )}
          {bathrooms && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#F4F6F9] dark:bg-slate-800 text-[10px] font-bold text-[#1D293D] dark:text-slate-300">
              <LuBath size={14} /> {bathrooms}-Bathroom
            </span>
          )}
          {propertyType && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-[#F4F6F9] dark:bg-slate-800 text-[10px] font-bold text-[#1D293D] dark:text-slate-300 capitalize">
              <MdOutlineApartment size={14} /> {propertyType.replace('_', ' ')}
            </span>
          )}
        </div>

        <div className="mt-4 pt-3 flex items-end justify-between border-t border-slate-100 dark:border-slate-800">
          <div>
            <span className="text-[10px] text-[#626A78] dark:text-slate-400 font-medium block mb-0.5">Price</span>
            <p className="text-[15px] font-bold text-[#1D293D] dark:text-white leading-none">
              {formatPrice(price)}
            </p>
          </div>
          <Link href={link} className="px-5 py-2 bg-[#0E9B00] text-white rounded-md text-[11px] font-bold hover:bg-[#0F7715] transition-colors">
            View Property Details
          </Link>
        </div>
      </div>
    </article>
  );
}
