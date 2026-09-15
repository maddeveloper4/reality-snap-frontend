import React from 'react';
import Link from 'next/link';
import { FiMapPin } from 'react-icons/fi';
import { LuBedDouble, LuBath, LuRuler } from 'react-icons/lu';
import { MdOutlineApartment } from 'react-icons/md';
import { formatPrice } from '@/utils/cn';


function Chip({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFCE6] px-3 py-1 text-[11.5px] font-bold text-[#1D293D] dark:text-slate-200">
      <Icon size={13} className="text-[#1D293D] dark:text-slate-200" />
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
    ? (description.length > 75 ? description.substring(0, 75) + '...' : description)
    : `A stunning ${bedrooms || 4}-bedroom, ${bathrooms || 3}-bathroom villa in a peaceful suburban neighborhood...`;

  return (
    <article className="group flex flex-col w-[343.5px] h-[371.91px] rounded-[11.07px] border-[0.69px] border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-[19.37px] gap-[5.05px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] transition-all hover:shadow-lg justify-between shrink-0">
      <Link href={link} className="block aspect-[16/10] h-[155px] w-full rounded-[10px] bg-slate-100 dark:bg-slate-800 relative overflow-hidden shrink-0">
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

      <div className="flex flex-col flex-1 justify-between min-h-0 pt-1">
        <div>
          <Link href={link}>
            <h3 className="text-[13.84px] font-semibold text-[#000000] dark:text-white leading-[150%] line-clamp-1 hover:text-[#0E9B00] transition-colors mb-1 font-['Inter']">
              {title || locality}
            </h3>
          </Link>
          <p className="text-[11.5px] font-normal text-slate-400 dark:text-slate-400 line-clamp-2 leading-[150%] mb-2">
            {shortDesc}
          </p>

          <div className="flex flex-wrap gap-2 mb-2">
            {isLand ? (
              <>
                {area > 0 && <Chip icon={LuRuler}>{area} Sq.Yds</Chip>}
                <Chip icon={MdOutlineApartment}>Plot/Land</Chip>
              </>
            ) : (
              <>
                {bedrooms > 0 && <Chip icon={LuBedDouble}>{bedrooms}</Chip>}
                {bathrooms > 0 && <Chip icon={LuBath}>{bathrooms}</Chip>}
                {propertyType && (
                  <Chip icon={MdOutlineApartment}>
                    <span className="capitalize">{propertyType.replace(/_/g, ' ')}</span>
                  </Chip>
                )}
              </>
            )}
          </div>
        </div>

        <div className="flex justify-between items-center w-[303.37px] h-[34.37px] gap-[27.68px] pt-1">
          <div>
            <span className="text-[10.5px] text-slate-400 font-semibold block mb-0.5">Price</span>
            <p className="text-[15px] font-bold text-[#000000] dark:text-white leading-none">
              {price >= 10000000 ? `₹${(price/10000000).toFixed(2)} Cr` : price >= 100000 ? `₹${(price/100000).toFixed(2)} L` : `$${(price || 550000).toLocaleString('en-US')}`}
            </p>
          </div>
          <Link href={link} className="w-[208.69px] h-[34.37px] bg-[#0E9B00] hover:bg-[#0c8500] text-white rounded-[5.54px] text-[12px] font-semibold transition-colors shrink-0 flex items-center justify-center gap-[5.54px] px-[13.84px] py-[9.69px]">
            View Property Details
          </Link>
        </div>
      </div>
    </article>
  );
}
