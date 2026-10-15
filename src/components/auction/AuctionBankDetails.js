import React from 'react';

export default function AuctionBankDetails({ auction }) {
  const bank = auction?.bankDetails?.name || 'Bank/Institution';
  return (
    <div className="bg-white dark:bg-[#14223A] rounded-[16px] p-6 shadow-[0px_8px_24px_rgba(149,157,165,0.2)] dark:shadow-none border border-transparent dark:border-white/5">
      <h2 className="text-[20px] font-semibold text-[#000000] dark:text-[#F5F7F6] mb-6">Bank &amp; Auction Details</h2>
      <div className="flex flex-col md:flex-row justify-between gap-10">
        <div className="flex flex-col gap-4 w-full md:w-[280px]">
          <div className="flex items-center gap-4">
            <div className="w-[64px] h-[64px] rounded-full flex items-center justify-center shrink-0 relative overflow-hidden bg-white border border-[#E6E9ED] dark:border-white/10">
              <img src="/images/banks/sbi-logo.png" alt="Bank Logo" className="w-full h-full object-contain p-1" />
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-[16px] font-semibold text-[#000000] dark:text-[#F5F7F6] leading-[1.2]">{bank}</h3>
              <p className="text-[14px] font-normal text-[#666666] dark:text-[#B4BFBA] leading-[1.4]">{auction?.bankDetails?.branch || 'Secunderabad Circle'}</p>
              <p className="text-[14px] font-normal text-[#666666] dark:text-[#B4BFBA] leading-[1.4]">Hyderabad, Telangana</p>
            </div>
          </div>
          <a
            href={`mailto:${auction?.bankDetails?.email || 'recovery@bank.com'}?subject=Inquiry regarding Auction ID: ${auction?.auctionId || auction?._id}`}
            className="w-[200px] py-[10px] flex justify-center items-center rounded-[8px] border-[1.5px] border-[#0E9B00] text-[#0E9B00] font-semibold text-[14px] hover:bg-green-50 dark:hover:bg-[#0A2A07] transition-colors mt-2"
          >
            Contact Bank
          </a>
        </div>

        <div className="flex flex-col gap-5 w-full md:w-[280px]">
          <div className="flex flex-col gap-1">
            <p className="text-[14px] font-semibold text-[#000000] dark:text-[#F5F7F6] leading-[1.2]">Authorized Officer</p>
            <p className="text-[14px] font-normal text-[#666666] dark:text-[#B4BFBA] leading-[1.4]">{auction?.bankDetails?.contactPerson || 'Mr. Rajesh Kumar'}</p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-[14px] font-semibold text-[#000000] dark:text-[#F5F7F6] leading-[1.2]">Contact</p>
            <p className="text-[14px] font-normal text-[#666666] dark:text-[#B4BFBA] leading-[1.4]">{auction?.bankDetails?.phone || '+91 40 2789 1234'}</p>
            <p className="text-[14px] font-normal text-[#666666] dark:text-[#B4BFBA] leading-[1.4]">{auction?.bankDetails?.email || 'recovery.hyd@statebankofindia.com'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
