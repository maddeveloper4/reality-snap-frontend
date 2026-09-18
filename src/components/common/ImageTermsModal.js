import React from 'react';
import { FiX, FiInfo } from 'react-icons/fi';

export default function ImageTermsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose}></div>
      <div className="bg-white dark:bg-[#0D1931] w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden relative z-10 flex flex-col max-h-full">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center text-brand-600">
              <FiInfo size={20} />
            </div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">Image & Media Guidelines</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-full transition-colors text-slate-500 dark:text-[#B8CDF4]"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
          <div className="prose prose-sm dark:prose-invert max-w-none text-slate-600 dark:text-[#B8CDF4]">
            <h4 className="text-slate-800 dark:text-white font-bold mb-4">Reasons for Photo Rejection</h4>
            
            <ul className="space-y-4 list-disc pl-5">
              <li>
                <strong className="text-slate-800 dark:text-white block mb-1">Mismatch with Property Type:</strong>
                Photos must match the listed property type (e.g., an apartment photo for an apartment, or an actual plot photo for a residential plot). Amenities are approved only if the main property type photo is valid.
              </li>
              <li>
                <strong className="text-slate-800 dark:text-white block mb-1">Contact Details and Watermarks:</strong>
                Images cannot contain phone numbers, email IDs, website addresses, watermarks, company names, contact person names, or complete property addresses.
              </li>
              <li>
                <strong className="text-slate-800 dark:text-white block mb-1">Human Figures:</strong>
                Photos showing human faces or human figures are not approved.
              </li>
              <li>
                <strong className="text-slate-800 dark:text-white block mb-1">Quality Issues:</strong>
                Blurred, bad quality, screenshots, stock photos, or animated images will be rejected.
              </li>
              <li>
                <strong className="text-slate-800 dark:text-white block mb-1">Project Name Restrictions:</strong>
                Project names are only allowed on floor plans, master plans, or location maps.
              </li>
              <li>
                <strong className="text-slate-800 dark:text-white block mb-1">File Limits:</strong>
                You may upload up to 20 photos and video shorts (up to 30 seconds). Images must not exceed 10MB, and videos must not exceed 100MB.
              </li>
            </ul>

            <div className="mt-6 p-4 bg-brand-50 dark:bg-brand-900/10 border border-brand-200 dark:border-brand-900/50 rounded-xl text-brand-800 dark:text-brand-300">
              <p className="m-0 text-sm font-medium">By uploading media, you agree to comply with these guidelines. Properties violating these rules may have their media removed or their listing suspended.</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#112240] flex justify-end">
          <button 
            onClick={onClose}
            className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl transition-colors shadow-lg shadow-brand-500/20"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
}
