import React from 'react';
import { TbHome, TbBed, TbBath, TbStack2, TbArrowsLeftRight, TbElevator, TbCar } from 'react-icons/tb';

const StatItem = ({ icon, label, value }) => (
  <div className="flex items-center gap-3">
    <div className="w-[48px] h-[48px] rounded-full bg-[#EAFFE3] text-[#0E9B00] flex items-center justify-center shrink-0">
      {icon}
    </div>
    <div className="flex flex-col">
      <span className="text-[14px] font-medium text-[#666666]">{label}</span>
      <span className="font-semibold text-[15px] text-[#222222]">{value}</span>
    </div>
  </div>
);

export default function AuctionPropertyOverview({ auction }) {
  const p = auction?.property || {};
  return (
    <div className="bg-white rounded-[16px] p-6 pb-5 shadow-[0px_8px_24px_rgba(149,157,165,0.2)]">
      <h2 className="text-[24px] font-semibold text-[#000000] mb-5">Property Overview</h2>

      <div className="flex flex-col gap-6 pb-6 border-b border-[#E5E5E5]">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-3">
          <StatItem icon={<TbHome size={24} strokeWidth={1.5} />} label="Property Type" value={p.propertyType || 'Villa'} />
          <StatItem icon={<TbBed size={24} strokeWidth={1.5} />} label="Bedrooms" value={p.bedrooms || '4'} />
          <StatItem icon={<TbBath size={24} strokeWidth={1.5} />} label="Bathrooms" value={p.bathrooms || '4'} />
          <StatItem icon={<TbStack2 size={24} strokeWidth={1.5} />} label="Built-up Area" value={p.area?.superBuiltup ? `${p.area.superBuiltup} Sq. Ft.` : '4200 Sq. Ft.'} />
        </div>

        <div className="w-full h-[1px] bg-[#E5E5E5]" />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-3">
          <StatItem icon={<TbStack2 size={24} strokeWidth={1.5} />} label="Plot Area" value={p.area?.plot ? `${p.area.plot} Sq. Yd.` : '500 Sq. Yd.'} />
          <StatItem icon={<TbArrowsLeftRight size={24} strokeWidth={1.5} />} label="Facing" value={p.facing || 'East'} />
          <StatItem icon={<TbElevator size={24} strokeWidth={1.5} />} label="Floor" value={p.floor || 'Ground'} />
          <StatItem icon={<TbCar size={24} strokeWidth={1.5} />} label="Parking" value={p.parking || '2'} />
        </div>
      </div>

      <div className="py-6 border-b border-[#E5E5E5]">
        <h3 className="text-[18px] font-semibold text-[#000000] mb-3">Description</h3>
        <p className="text-[15px] font-normal text-[#666666] leading-[1.6]">
          {p.description || 'Spacious 4 BHK villa located in the prime locality. The property is well-constructed with modern architecture, ample ventilation, and premium quality fittings.'}
        </p>
      </div>

      <div className="pt-6">
        <h3 className="text-[18px] font-semibold text-[#000000] mb-3">Property Address</h3>
        <p className="text-[15px] font-normal text-[#666666] leading-[1.6]">
          {p.address?.fullAddress || `${p.address?.street || ''} ${p.address?.city || ''} ${p.address?.state || ''} ${p.address?.zipCode || ''}`.trim() || 'Plot No. 45, Avenue 12, Kokapet, Hyderabad, Telangana - 500075'}
        </p>
      </div>
    </div>
  );
}
