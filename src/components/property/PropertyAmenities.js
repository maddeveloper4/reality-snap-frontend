import React from 'react';
import { FiCheck } from 'react-icons/fi';
import { IoCarOutline } from 'react-icons/io5';
import { MdPool, MdOutlineBalcony, MdOutlineStorefront } from 'react-icons/md';

export default function PropertyAmenities({ amenities }) {
  if (!amenities?.length) return null;
  return (
    <div className="bg-white dark:bg-[#14223A] rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-white/5 p-6 md:p-8 mt-6">
      <h3 className="text-lg font-extrabold text-[#1D293D] dark:text-white mb-6">Key Amenities</h3>
      <ul className="space-y-5">
        {amenities.slice(0, 6).map((amenity, i) => {
          let Icon = FiCheck;
          const lower = amenity.toLowerCase();
          if (lower.includes('car') || lower.includes('parking')) Icon = IoCarOutline;
          else if (lower.includes('pool')) Icon = MdPool;
          else if (lower.includes('balcony')) Icon = MdOutlineBalcony;
          else if (lower.includes('terrace')) Icon = MdOutlineStorefront;
          return (
            <li key={i} className="flex items-center gap-4 text-[15px] font-bold text-[#1D293D] dark:text-[#B4BFBA]">
              <div className="w-10 h-10 rounded-full bg-[#344186] text-white flex items-center justify-center shadow-sm shrink-0">
                <Icon size={20} />
              </div>
              <span className="capitalize">{amenity}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
