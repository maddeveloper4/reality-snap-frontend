import { Download, CheckCircle } from 'lucide-react';
import React from 'react';

import AuctionTimer from '@/components/auction/AuctionTimer';
import { formatPrice } from '@/utils/cn';

export default function AuctionHighlights({
  auction,
  isRegistered,
  emdStatus,
  registration,
  user,
  onDownloadBrochure,
  onRegister,
  onBid,
  onPayEmd,
  onSettleEscrow,
}) {
  const auctionDate = auction.startTime
    ? new Date(auction.startTime).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : 'TBD';
  const auctionTime = auction.startTime
    ? new Date(auction.startTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    : 'TBD';

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#14223A] rounded-[20px] p-[24px_20px] border border-[#E2E8F0] dark:border-white/5 shadow-[0px_4px_12px_rgba(0,0,0,0.05)] flex flex-col gap-[24px] w-[420px] h-fit min-h-[518px] shrink-0">
      <h2 className="text-[20px] font-bold text-[#000000] dark:text-[#F5F7F6]">Auction Highlights</h2>

      <div className="flex justify-between items-center w-full">
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-semibold text-[#626A78] dark:text-[#B4BFBA]">Reserve Price</span>
          <span className="text-[16px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">{formatPrice(auction.reservePrice)}</span>
        </div>
        <div className="flex flex-col gap-2 text-right">
          <span className="text-[13px] font-semibold text-[#626A78] dark:text-[#B4BFBA]">EMD Amount</span>
          <span className="text-[16px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">{formatPrice(auction.emdAmount || (auction.reservePrice * 0.1) || (auction.startingBid * 0.1))}</span>
        </div>
      </div>

      <div className="flex justify-between items-center w-full">
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-semibold text-[#626A78] dark:text-[#B4BFBA]">Auction Date</span>
          <span className="text-[16px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">{auctionDate}</span>
        </div>
        <div className="flex flex-col gap-2 text-right">
          <span className="text-[13px] font-semibold text-[#626A78] dark:text-[#B4BFBA]">Auction Time</span>
          <span className="text-[16px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">{auctionTime}</span>
        </div>
      </div>

      <div>
        <span className="text-[13px] font-semibold text-[#626A78] dark:text-[#B4BFBA] mb-[20px] block">Time Remaining</span>
        <AuctionTimer startTime={auction.startTime} endTime={auction.endTime} status={auction.status} />
      </div>

      <div className="flex flex-col gap-[16px] mt-2">
        <button onClick={onDownloadBrochure} className="w-full h-[48px] flex justify-center items-center gap-2 rounded-[12px] border border-[#0E9B00] text-[#0E9B00] font-semibold text-[15px] hover:bg-green-50 transition-colors">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8.48324 22.5666H14.9832C20.3999 22.5666 22.5666 20.3999 22.5666 14.9832V8.48324C22.5666 3.06657 20.3999 0.899902 14.9832 0.899902H8.48324C3.06657 0.899902 0.899902 3.06657 0.899902 8.48324V14.9832C0.899902 20.3999 3.06657 22.5666 8.48324 22.5666Z" stroke="#0E9B00" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M7.5 10H16.5" stroke="#0E9B00" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M7.5 14H16.5" stroke="#0E9B00" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Download Brochure
        </button>

        {isRegistered ? (
          (auction.status === 'active' || auction.status === 'live') && emdStatus === 'locked' ? (
            <button className="w-full h-[48px] flex justify-center items-center bg-[#0E9B00] text-white font-semibold text-[15px] rounded-[8px] hover:bg-[#0c8500] transition-colors" onClick={onBid}>
              Place Bid
            </button>
          ) : auction.status === 'completed' && (registration?.status === 'won' || auction?.winningBid?.bidder === user?._id) ? (
            registration?.escrowSettled ? (
              <button className="w-full h-[48px] flex justify-center items-center bg-slate-100 text-green-700 font-semibold text-[15px] rounded-[8px] gap-2 cursor-not-allowed border border-green-200" disabled>
                <CheckCircle size={18} /> Escrow Settled
              </button>
            ) : (
              <button className="w-full h-[48px] flex justify-center items-center bg-purple-600 text-white font-semibold text-[15px] rounded-[8px] gap-2 hover:bg-purple-700 transition-colors animate-pulse" onClick={onSettleEscrow}>
                Action Required: Settle Escrow
              </button>
            )
          ) : emdStatus === 'pending' && auction.status !== 'completed' ? (
            <button className="w-full h-[48px] flex justify-center items-center bg-amber-500 text-white font-semibold text-[15px] rounded-[8px] gap-2 hover:bg-amber-600 transition-colors" onClick={onPayEmd}>
              Pay EMD to Bid
            </button>
          ) : (
            <button className="w-full h-[48px] flex justify-center items-center bg-slate-100 text-slate-600 font-semibold text-[15px] rounded-[8px] gap-2 cursor-not-allowed border border-slate-200" disabled>
              <CheckCircle size={18} className="text-green-600" /> {auction.status === 'completed' ? 'Auction Completed' : 'EMD Locked & Registered'}
            </button>
          )
        ) : auction.status !== 'completed' ? (
          <button className="w-full h-[48px] flex justify-center items-center bg-[#0E9B00] text-white font-semibold text-[15px] rounded-[8px] hover:bg-[#0c8500] transition-colors" onClick={onRegister}>
            Register
          </button>
        ) : null}
      </div>
    </div>
  );
}
