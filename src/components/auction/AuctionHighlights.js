import React from 'react';
import { FiDownload, FiCheckCircle } from 'react-icons/fi';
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
    <div className="bg-[#FFFFFF] rounded-[20px] p-6 shadow-[0px_8px_24px_rgba(149,157,165,0.2)] flex flex-col gap-6">
      <h2 className="text-[21.25px] font-semibold text-[#000000] leading-[120%]">Auction Highlights</h2>

      <div className="flex justify-between items-center w-full">
        <div className="flex flex-col gap-1">
          <span className="text-[16px] font-semibold text-[#626A78]">Reserve Price</span>
          <span className="text-[20px] font-bold text-[#070303]">{formatPrice(auction.reservePrice)}</span>
        </div>
        <div className="flex flex-col gap-1 text-right">
          <span className="text-[16px] font-semibold text-[#626A78]">EMD Amount</span>
          <span className="text-[20px] font-bold text-[#070303]">{formatPrice(auction.emdAmount || (auction.reservePrice * 0.1) || (auction.startingBid * 0.1))}</span>
        </div>
      </div>

      <div className="flex justify-between items-center w-full">
        <div className="flex flex-col gap-1">
          <span className="text-[16px] font-semibold text-[#626A78]">Auction Date</span>
          <span className="text-[20px] font-bold text-[#070303]">{auctionDate}</span>
        </div>
        <div className="flex flex-col gap-1 text-right">
          <span className="text-[16px] font-semibold text-[#626A78]">Auction Time</span>
          <span className="text-[20px] font-bold text-[#070303]">{auctionTime}</span>
        </div>
      </div>

      <div>
        <span className="text-[16px] font-semibold text-[#626A78] mb-3 block">Time Remaining</span>
        <AuctionTimer startTime={auction.startTime} endTime={auction.endTime} status={auction.status} />
      </div>

      <div className="flex flex-col gap-4 mt-2">
        <button onClick={onDownloadBrochure} className="w-full h-[56px] flex justify-center items-center gap-2 rounded-[14px] border-[2px] border-[#0E9B00] text-[#0E9B00] font-semibold text-[17px] hover:bg-green-50 transition-colors">
          <FiDownload size={20} /> Download Brochure
        </button>

        {isRegistered ? (
          (auction.status === 'active' || auction.status === 'live') && emdStatus === 'locked' ? (
            <button className="w-full h-[56px] flex justify-center items-center bg-[#0E9B00] text-white font-bold text-[17px] rounded-[14px] hover:bg-green-700 transition-colors" onClick={onBid}>
              Place Bid
            </button>
          ) : auction.status === 'completed' && (registration?.status === 'won' || auction?.winningBid?.bidder === user?._id) ? (
            registration?.escrowSettled ? (
              <button className="w-full h-[56px] flex justify-center items-center bg-slate-100 text-green-700 font-bold rounded-[14px] gap-2 cursor-not-allowed border border-green-200" disabled>
                <FiCheckCircle size={18} /> Escrow Settled
              </button>
            ) : (
              <button className="w-full h-[56px] flex justify-center items-center bg-purple-600 text-white font-bold rounded-[14px] gap-2 hover:bg-purple-700 transition-colors animate-pulse text-[17px]" onClick={onSettleEscrow}>
                Action Required: Settle Escrow
              </button>
            )
          ) : emdStatus === 'pending' && auction.status !== 'completed' ? (
            <button className="w-full h-[56px] flex justify-center items-center bg-amber-500 text-white font-bold rounded-[14px] gap-2 hover:bg-amber-600 transition-colors text-[17px]" onClick={onPayEmd}>
              Pay EMD to Bid
            </button>
          ) : (
            <button className="w-full h-[56px] flex justify-center items-center bg-slate-100 text-slate-600 font-bold rounded-[14px] gap-2 cursor-not-allowed border border-slate-200" disabled>
              <FiCheckCircle size={18} className="text-green-600" /> {auction.status === 'completed' ? 'Auction Completed' : 'EMD Locked & Registered'}
            </button>
          )
        ) : auction.status !== 'completed' ? (
          <button className="w-full h-[56px] flex justify-center items-center bg-[#0E9B00] text-white font-bold text-[17px] rounded-[14px] hover:bg-green-700 transition-colors" onClick={onRegister}>
            Register
          </button>
        ) : null}
      </div>
    </div>
  );
}
