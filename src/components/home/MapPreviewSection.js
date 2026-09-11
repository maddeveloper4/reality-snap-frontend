import React from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { FiMapPin } from 'react-icons/fi';
import { LuBedDouble, LuBath } from 'react-icons/lu';
import { MdOutlineApartment } from 'react-icons/md';

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
});

export default function MapPreviewSection({ properties = [] }) {
  return (
    <div className="py-20 px-4 bg-white dark:bg-slate-900/40">
      <div className="w-full max-w-[1248px] mx-auto">
        <div className="mb-6">
          <h2 className="text-[36px] font-extrabold text-[#0b2047] dark:text-white leading-[40px] tracking-tight mb-2">Find Home on the Maps</h2>
          <p className="text-[#626A78] dark:text-slate-300 text-sm mb-4">Pan and zoom across the map to explore listings with live price pins - tap a pin to preview the home.</p>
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
          <div className="w-full lg:w-[400px] shrink-0 flex flex-col justify-between h-[624px] pr-1">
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
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-[#e6e9ed] dark:border-slate-700 hover:shadow-lg transition-all group overflow-hidden flex flex-row h-[190px] p-4 gap-4"
                >
                  {/* Image */}
                  <div className="w-[140px] h-full overflow-hidden bg-slate-100 dark:bg-slate-800 flex-shrink-0 rounded-[12px]">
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
                  <div className="flex-1 flex flex-col justify-center py-1 min-w-0">
                    <h4 className="font-[800] text-[#0A1F46] dark:text-white text-[16px] leading-tight mb-1 truncate">{prop.title}</h4>
                    <p className="text-[12px] text-[#A9AFBA] dark:text-slate-400 line-clamp-2 leading-snug mb-2 font-[400]">{prop.description || `An elegant ${bedrooms || 3}-bedroom, ${bathrooms || 2.5}-bathroom ${(prop.propertyType || 'townhouse').toLowerCase().replace('_', ' ')} in a gated community...`}</p>
                    <p className="font-[800] text-[#1b4b82] dark:text-[#3b82f6] text-[18px] mb-1.5">{price}</p>
                    
                    <div className="flex items-center gap-1.5 mb-3">
                      <svg width="12" height="16" viewBox="0 0 16 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                        <path d="M16 8C16 12.418 8 20 8 20C8 20 0 12.418 0 8C0 5.87827 0.842855 3.84344 2.34315 2.34315C3.84344 0.842855 5.87827 0 8 0C10.1217 0 12.1566 0.842855 13.6569 2.34315C15.1571 3.84344 16 5.87827 16 8Z" fill="#0E9B00"/>
                        <circle cx="8" cy="8" r="3.5" fill="white" />
                      </svg>
                      <p className="text-[12px] text-[#0A1F46] dark:text-slate-200 truncate font-[700]">{locality}</p>
                    </div>

                    <div className="flex gap-2 mt-auto">
                      <span className="flex items-center gap-1 bg-[#F0FDF4] dark:bg-slate-800 px-2.5 py-1 rounded-md text-[11px] font-[700] text-[#0A1F46] dark:text-slate-300">
                        <LuBedDouble size={12} className="text-[#0E9B00]" /> {bedrooms || 3}
                      </span>
                      <span className="flex items-center gap-1 bg-[#F0FDF4] dark:bg-slate-800 px-2.5 py-1 rounded-md text-[11px] font-[700] text-[#0A1F46] dark:text-slate-300">
                        <LuBath size={12} className="text-[#0E9B00]" /> {bathrooms || 2}
                      </span>
                      <span className="flex items-center gap-1 bg-[#F0FDF4] dark:bg-slate-800 px-2.5 py-1 rounded-md text-[11px] font-[700] text-[#0A1F46] dark:text-slate-300 capitalize">
                        <MdOutlineApartment size={12} className="text-[#0E9B00]" /> {(prop.propertyType || 'Apartment').replace('_', ' ')}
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

