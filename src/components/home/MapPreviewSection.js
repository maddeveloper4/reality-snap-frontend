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
    <div className="py-20 px-4 bg-slate-50 dark:bg-slate-900/40 border-y border-slate-200 dark:border-white/10">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Find Home on the Maps</h2>
          <p className="text-slate-500 dark:text-slate-300 text-sm mb-4">Pan and zoom across the map to explore listings with live price pins – tap a pin to preview the home.</p>
          <Link
            href="/properties?view=map"
            className="inline-flex items-center gap-2 bg-[#0E9B00] text-white px-5 py-2.5 rounded-full font-bold hover:bg-[#0c8500] transition-colors text-sm"
          >
            <FiMapPin size={14} /> Open full map search
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Map */}
          <div className="flex-[2] relative h-[500px] rounded-3xl overflow-hidden shadow-sm border border-slate-200 dark:border-white/10 z-0">
            <PropertyMap properties={properties} />
          </div>

          {/* Right side: vertical property cards */}
          <div className="flex-[1] flex flex-col gap-4 overflow-y-auto max-h-[500px] pr-1">
            {properties.slice(0, 3).map((prop, i) => {
              const cover = prop.media?.[0]?.url || prop.images?.[0]?.url;
              const bedrooms = prop.features?.bedrooms || prop.bedrooms;
              const bathrooms = prop.features?.bathrooms || prop.bathrooms;
              const locality = [prop.address?.locality, prop.address?.city, prop.address?.state].filter(Boolean).join(', ');
              const price = prop.price >= 10000000
                ? `₹${(prop.price / 10000000).toFixed(2)} Cr`
                : prop.price >= 100000
                ? `₹${(prop.price / 100000).toFixed(2)} L`
                : prop.price ? `₹${prop.price}` : 'Price on Request';

              return (
                <Link
                  href={`/properties/${prop.slug || prop._id}`}
                  key={i}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-all group overflow-hidden flex flex-col"
                >
                  {/* Image */}
                  <div className="w-full h-[150px] overflow-hidden bg-slate-100 dark:bg-slate-800 flex-shrink-0">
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
                  <div className="p-4 flex flex-col gap-1.5">
                    <h4 className="font-bold text-[#1D293D] dark:text-white text-[14px] line-clamp-1">{prop.title}</h4>
                    <p className="text-[11px] text-[#626A78] dark:text-slate-400 line-clamp-2 leading-relaxed">{prop.description || locality}</p>
                    <p className="font-bold text-[#0E9B00] text-[15px] mt-0.5">{price}</p>
                    {locality && (
                      <p className="text-[11px] text-[#626A78] flex items-center gap-1"><FiMapPin size={10} /> {locality}</p>
                    )}
                    <div className="flex gap-2 mt-1">
                      {bedrooms && (
                        <span className="inline-flex items-center gap-1 bg-[#F0FDF4] dark:bg-slate-800 px-2 py-0.5 rounded-md text-[10px] font-bold text-[#1D293D] dark:text-slate-300">
                          <LuBedDouble size={10} /> {bedrooms}
                        </span>
                      )}
                      {bathrooms && (
                        <span className="inline-flex items-center gap-1 bg-[#F0FDF4] dark:bg-slate-800 px-2 py-0.5 rounded-md text-[10px] font-bold text-[#1D293D] dark:text-slate-300">
                          <LuBath size={10} /> {bathrooms}
                        </span>
                      )}
                      {prop.propertyType && (
                        <span className="inline-flex items-center gap-1 bg-[#F0FDF4] dark:bg-slate-800 px-2 py-0.5 rounded-md text-[10px] font-bold text-[#1D293D] dark:text-slate-300 capitalize">
                          <MdOutlineApartment size={10} /> {prop.propertyType.replace('_', ' ')}
                        </span>
                      )}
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

