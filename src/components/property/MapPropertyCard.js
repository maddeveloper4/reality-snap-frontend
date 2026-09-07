import React from 'react';
import Link from 'next/link';
import { FiMapPin } from 'react-icons/fi';
import { LuBedDouble, LuBath, LuRuler } from 'react-icons/lu';
import { MdOutlineApartment } from 'react-icons/md';
import { formatPrice } from '@/utils/cn';


function Chip({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFCE6] border border-[#0E9B00]/20 px-3 py-1.5 text-[11px] font-bold text-[#0E9B00]">
      <Icon size={13} />
      {children}
    </span>
  );
}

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
  const isLand = propertyType === 'land' || propertyType === 'plot';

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
          {isLand ? (
            <>
              {area > 0 && <Chip icon={LuRuler}>{area} Sq.Yds</Chip>}
              <Chip icon={MdOutlineApartment}>Plot/Land</Chip>
            </>
          ) : (
            <>
              {bedrooms > 0 && <Chip icon={LuBedDouble}>{bedrooms} Bed</Chip>}
              {bathrooms > 0 && <Chip icon={LuBath}>{bathrooms} Bath</Chip>}
              {propertyType && (
                <Chip icon={MdOutlineApartment}>
                  <span className="capitalize">{propertyType.replace(/_/g, ' ')}</span>
                </Chip>
              )}
            </>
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
