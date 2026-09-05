import React from 'react';
import { FiDownload, FiFileText } from 'react-icons/fi';

export default function AuctionLegalDocuments({ documents }) {
  return (
    <div className="bg-[#FFFFFF] rounded-[20px] p-6 shadow-[0px_8px_24px_rgba(149,157,165,0.2)] flex flex-col gap-6">
      <h2 className="text-[21.25px] font-semibold text-[#000000] leading-[120%]">Legal Documents</h2>
      <div className="flex flex-col gap-5">
        {documents && documents.length > 0 ? (
          documents.map((doc, idx) => (
            <div key={idx} className="flex items-center gap-4 w-full">
              <div className="w-[48px] h-[48px] bg-[#EAFFE3] rounded-full flex items-center justify-center shrink-0">
                <FiFileText size={20} className="text-[#0E9B00]" />
              </div>
              <div className="flex flex-col flex-1 min-w-0 pr-2">
                <span className="text-[15px] font-semibold text-[#000000] leading-[1.2] truncate block">
                  {doc.name || doc.category || 'Document'}
                </span>
                <span className="text-[14px] font-normal text-[#666666] leading-[1.4] mt-[2px] truncate block">
                  PDF - {doc.size ? `${Math.round(doc.size / 1024)} KB` : '245 KB'}
                </span>
              </div>
              {doc.url && (
                <div
                  className="cursor-pointer p-2 hover:bg-slate-50 rounded-full transition-colors"
                  onClick={() => window.open(doc.url, '_blank')}
                >
                  <FiDownload size={22} className="text-[#0E9B00]" />
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-[15px] text-[#666666]">No legal documents available.</div>
        )}
      </div>
    </div>
  );
}
