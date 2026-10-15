import React from 'react';
import { formatPrice } from '@/utils/cn';

export default function AuctionBiddingInfo({ auction }) {
  const bank = auction?.bankDetails?.name || 'Bank/Institution';
  return (
    <div className="bg-[#FFFFFF] dark:bg-[#14223A] rounded-[20px] p-6 shadow-[0px_8px_24px_rgba(149,157,165,0.2)] dark:shadow-none border border-transparent dark:border-white/5 flex flex-col gap-6">
      <h2 className="text-[21.25px] font-semibold text-[#000000] dark:text-[#F5F7F6] leading-[120%]">Bidding Information</h2>
      <div className="flex flex-col gap-4">
        {[
          {
            label: 'Bid Increment',
            value: formatPrice(auction.bidIncrement || 0)
          },
          {
            label: 'Last Date for EMD',
            value: auction.startTime
              ? `${new Date(new Date(auction.startTime).getTime() - 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} (05:00 PM)`
              : 'N/A',
          },
          {
            label: 'Inspection Date',
            value: auction.startTime
              ? `${new Date(new Date(auction.startTime).getTime() - 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} (11:00 AM – 04:00 PM)`
              : 'N/A',
          },
          { label: 'EMD Payment Mode', value: 'NEFT / RTGS / DD' },
          { label: 'Auction Type', value: 'Online Auction' },
          { label: 'Authority', value: bank },
          { label: 'Auction Platform', value: "Bank's Official Portal" },
        ].map(({ label, value }) => (
          <div key={label} className="flex items-start justify-between gap-6">
            <span className="w-[156px] text-[16px] font-semibold text-[#000000] dark:text-[#F5F7F6]">{label}</span>
            <span className="flex-1 text-[16px] font-normal text-[#222222] dark:text-[#B4BFBA] leading-[22px]">{value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
