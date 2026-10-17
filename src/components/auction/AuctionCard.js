
import Link from 'next/link';
import { useRouter } from 'next/router';

import { formatPrice } from '@/utils/cn';
import ImageWithFallback from '@/components/common/ImageWithFallback';

export default function AuctionCard({ auction }) {
  // Safe defaults
  const id = auction?._id || auction?.id;
  const title = auction?.title || auction?.property?.title || 'Property Auction';
  const location = auction?.property?.address?.locality || auction?.property?.city || 'Location unavailable';
  const bank = auction?.bankDetails?.name || 'Bank/Institution';
  const reservePrice = auction?.reservePrice || 0;
  const emdAmount = auction?.emdAmount || (reservePrice * 0.1);
  const auctionDate = auction?.startTime ? new Date(auction.startTime).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'TBD';
  const status = auction?.status || 'upcoming';
  const image = auction?.property?.media?.[0]?.url || 
                auction?.property?.images?.[0]?.url || 
                auction?.images?.[0]?.url || 
                (typeof auction?.images?.[0] === 'string' ? auction.images[0] : null);

  // Helper to get bank logos
  const getBankLogo = (bankName) => {
    if (!bankName) return null;
    const name = bankName.toLowerCase();
    if (name.includes('state bank') || name === 'sbi' || name.includes('bank/institution')) return '/images/banks/sbi-logo.png';
    if (name.includes('baroda')) return 'https://www.google.com/s2/favicons?sz=128&domain=bankofbaroda.in';
    if (name.includes('canara')) return 'https://www.google.com/s2/favicons?sz=128&domain=canarabank.com';
    if (name.includes('axis')) return 'https://www.google.com/s2/favicons?sz=128&domain=axisbank.com';
    if (name.includes('icici')) return 'https://www.google.com/s2/favicons?sz=128&domain=icicibank.com';
    return null;
  };
  const bankLogo = getBankLogo(bank);

  const isLive = status?.toLowerCase() === 'live';
  const isCompleted = status?.toLowerCase() === 'completed' || status?.toLowerCase() === 'sold';

  const getBadgeConfig = (statusStr) => {
    switch (statusStr?.toLowerCase()) {
      case 'live':
        return { label: 'Live Auction', className: 'bg-white text-[#FF1F2A]' };
      case 'completed':
      case 'sold':
        return { label: 'Completed', className: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-[#B4BFBA]' };
      case 'upcoming':
      default:
        return { label: 'Upcoming', className: 'bg-[#ECFCE6] text-[#222222]' };
    }
  };
  const { label: badgeLabel, className: badgeColors } = getBadgeConfig(status);
  const router = useRouter();

  return (
    <div className="bg-white dark:bg-[#14223A] border border-[#E6E9ED] dark:border-white/5 rounded-[16px] p-4 flex flex-col shadow-[0px_1px_2px_rgba(11,32,71,0.04),_0px_5px_16px_rgba(11,32,71,0.06)] hover:shadow-xl transition-shadow w-full h-full relative cursor-pointer group overflow-hidden">
      <Link href={`/auction/${id}`} className="absolute inset-0 z-10" aria-label="View auction details"></Link>
      
      {/* Image Container */}
      <div className="relative w-full h-[170px] bg-slate-100 dark:bg-[#14223A] rounded-[10px] overflow-hidden shrink-0 mb-3">
        <ImageWithFallback src={image} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        
        {/* Status Badge */}
        <div className={`absolute top-[16px] left-[16px] px-[14px] py-[6px] h-[33px] rounded-[28px] flex items-center justify-center shadow-sm z-20 ${badgeColors}`}>
          <span className="font-semibold text-[12px] leading-[21px] whitespace-nowrap">{badgeLabel}</span>
        </div>

        {/* Date Badge */}
        <div className="absolute top-[16px] right-[16px] px-[14px] py-[6px] h-[33px] rounded-[28px] flex items-center justify-center bg-white shadow-sm z-20">
          <span className="font-semibold text-[12px] leading-[21px] text-[#222222] whitespace-nowrap">{auctionDate}</span>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex flex-col gap-2 flex-1">
        {/* Title */}
        <h3 className="font-semibold text-[16px] leading-[1.5] text-[#000000] dark:text-white truncate">
          {title}
        </h3>
        
        {/* Location */}
        <div className="flex items-center gap-1.5">
          <svg width="13" height="16" viewBox="0 0 13 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0 text-[#0E9B00]">
            <path d="M6.5 0C2.91015 0 0 2.8228 0 6.30606C0 10.9856 5.86595 15.6811 6.1368 15.8972C6.34027 16.0594 6.65991 16.0592 6.8632 15.8972C7.13405 15.6811 13 10.9856 13 6.30606C13 2.8228 10.0898 0 6.5 0ZM6.5 8.51318C5.24584 8.51318 4.225 7.5232 4.225 6.30606C4.225 5.08892 5.24584 4.09894 6.5 4.09894C7.75416 4.09894 8.775 5.08892 8.775 6.30606C8.775 7.5232 7.75416 8.51318 6.5 8.51318Z" fill="currentColor"/>
          </svg>
          <span className="font-semibold text-[13px] leading-[1.5] text-[#222222] dark:text-[#B4BFBA] truncate">
            {location}
          </span>
        </div>
        
        {/* Bank */}
        <div className="flex items-center gap-1.5">
          <div className="w-[16px] h-[16px] rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-white">
             {bankLogo ? (
               <img src={bankLogo} alt={bank} className="w-full h-full object-cover" />
             ) : (
               <span className="text-[9px] font-bold text-[#0E9B00]">B</span>
             )}
          </div>
          <span className="font-semibold text-[13px] leading-[1.5] text-[#222222] dark:text-[#B4BFBA] truncate">
            {bank}
          </span>
        </div>
        
        {/* Price and EMD Amount */}
        <div className="grid grid-cols-2 gap-2 mt-1">
          {/* Reserve Price */}
          <div className="flex flex-col">
            <span className="font-medium text-[11px] leading-[1.5] text-[#626A78] dark:text-[#B4BFBA]">
              Reserve Price
            </span>
            <span className="font-bold text-[13px] leading-[1.5] text-[#070303] dark:text-white">
              {formatPrice(reservePrice)}
            </span>
          </div>
          
          {/* EMD Amount */}
          <div className="flex flex-col items-end">
            <span className="font-medium text-[11px] leading-[1.5] text-[#626A78] dark:text-[#B4BFBA]">
              EMD Amount
            </span>
            <span className="font-bold text-[13px] leading-[1.5] text-[#070303] dark:text-white">
              {formatPrice(emdAmount)}
            </span>
          </div>
        </div>

        {/* Divider */}
        <div className="w-full h-[1px] bg-[#E6E9ED] dark:bg-[#14223A] my-2"></div>

        {/* Countdown & Button */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 mt-auto pt-2 overflow-hidden">
          <span className={`font-bold text-[12px] sm:text-[14px] leading-tight truncate shrink min-w-0 ${isCompleted ? 'text-slate-500 dark:text-slate-400' : isLive ? 'text-[#FF1F2A]' : 'text-[#0E9B00]'}`}>
            {isCompleted ? 'Completed' : isLive ? '02 Days : 14 Hrs : 32 Mins' : '13 Days : 11 Hrs : 20 Mins'}
          </span>
          <button 
            onClick={(e) => { e.preventDefault(); router.push(`/auction/${id}`); }}
            className="px-3 py-1.5 sm:px-4 sm:py-2 h-[34px] sm:h-[38px] flex items-center justify-center rounded-[12px] border border-[#0E9B00] text-[#0E9B00] hover:bg-[#0E9B00] hover:text-white text-[12px] sm:text-[13px] font-bold transition-colors relative z-20 shrink-0 whitespace-nowrap ml-auto"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
}
