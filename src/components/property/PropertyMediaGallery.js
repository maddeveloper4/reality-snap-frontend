import { ArrowLeft, ArrowRight, Box, Compass, Home, FileText, ExternalLink } from 'lucide-react';
import React from 'react';
import { getImageUrl } from '@/utils/media';

export default function PropertyMediaGallery({ property, activeImageIndex, setActiveImageIndex, activeMediaTab, setActiveMediaTab }) {
  const currentItem = property?.media?.[activeImageIndex];
  const currentUrl = getImageUrl(typeof currentItem === 'string' ? currentItem : currentItem?.url);
  const isCurrentVideo = currentItem?.type === 'video' || (currentUrl && currentUrl.match(/\.(mp4|webm|mov|m4v|ogg|mkv)$/i));
  const isCurrentPdf = currentItem?.type === 'document' || (currentUrl && currentUrl.match(/\.pdf$/i));

  const pdfDocs = property?.media?.filter(m => m.type === 'document' || (getImageUrl(typeof m === 'string' ? m : m?.url) || '').match(/\.pdf$/i)) || [];

  return (
    <div className="mb-8">
      {/* Main image/video/3D/PDF */}
      <div className="w-full h-[400px] md:h-[500px] rounded-[24px] overflow-hidden relative cursor-pointer shadow-sm mb-6 bg-slate-100 dark:bg-[#14223A]">
        {activeMediaTab === '3d' && property.virtualTourUrl ? (
          <iframe src={property.virtualTourUrl} className="w-full h-full border-0" allowFullScreen allow="vr" />
        ) : property.media?.length > 0 ? (
          isCurrentPdf ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-[#14223A] border border-slate-100 dark:border-white/5 text-center transition-colors">
              <div className="w-20 h-20 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-800/30 text-[#0E9B00] flex items-center justify-center mb-4 shadow-sm">
                <FileText size={40} />
              </div>
              <h3 className="text-lg md:text-xl font-extrabold text-[#1D293D] dark:text-[#F5F7F6] mb-1.5 truncate max-w-lg">
                {currentItem?.caption || 'Property PDF Document'}
              </h3>
              <p className="text-xs md:text-sm text-[#626A78] dark:text-[#B4BFBA] mb-6 max-w-md">
                Official uploaded property brochure / document. You can open and view it in a new tab.
              </p>
              <a
                href={currentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#0E9B00] hover:bg-[#0c8a00] text-white rounded-xl font-bold text-xs md:text-sm transition-all shadow-sm hover:shadow-md cursor-pointer"
              >
                <ExternalLink size={16} /> Open & View PDF in New Tab
              </a>
            </div>
          ) : isCurrentVideo ? (
            <video src={currentUrl} controls className="w-full h-full object-cover bg-black" />
          ) : (
            <img
              src={currentUrl}
              className="w-full h-full object-cover"
              alt={property.title || 'Property image'}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80';
              }}
            />
          )
        ) : (
          <div className="w-full h-full bg-slate-100 dark:bg-[#14223A] flex items-center justify-center text-slate-300">
            <Home size={64} />
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 mb-6 px-2 border-b border-slate-200 dark:border-white/5">
        <div
          onClick={() => {
            setActiveMediaTab('photos');
            const firstPhoto = property.media?.findIndex(m => m.type !== 'video' && m.type !== 'document' && !m.url?.match(/\.(mp4|webm|mov|m4v|ogg|mkv|pdf)$/i));
            if (firstPhoto !== -1 && firstPhoto !== undefined) setActiveImageIndex(firstPhoto);
          }}
          className={`flex items-center gap-2 text-[13px] font-extrabold pb-3 cursor-pointer transition-colors ${activeMediaTab === 'photos' ? 'text-[#1D293D] dark:text-[#F5F7F6] border-b-[3px] border-[#1D293D] dark:border-[#F5F7F6]' : 'text-[#626A78] dark:text-[#B4BFBA] hover:text-[#1D293D] dark:hover:text-[#F5F7F6]'}`}
        >
          <Box size={16} /> Photos ({property.media?.filter(m => m.type !== 'video' && m.type !== 'document' && !m.url?.match(/\.(mp4|webm|mov|m4v|ogg|mkv|pdf)$/i)).length || 0})
        </div>
        <div
          onClick={() => {
            setActiveMediaTab('videos');
            const firstVideo = property.media?.findIndex(m => m.type === 'video' || m.url?.match(/\.(mp4|webm|mov|m4v|ogg|mkv)$/i));
            if (firstVideo !== -1 && firstVideo !== undefined) setActiveImageIndex(firstVideo);
          }}
          className={`flex items-center gap-2 text-[13px] font-extrabold pb-3 cursor-pointer transition-colors ${activeMediaTab === 'videos' ? 'text-[#1D293D] dark:text-[#F5F7F6] border-b-[3px] border-[#1D293D] dark:border-[#F5F7F6]' : 'text-[#626A78] dark:text-[#B4BFBA] hover:text-[#1D293D] dark:hover:text-[#F5F7F6]'}`}
        >
          <Box size={16} /> Video ({property.media?.filter(m => m.type === 'video' || m.url?.match(/\.(mp4|webm|mov|m4v|ogg|mkv)$/i)).length || 0})
        </div>
        {pdfDocs.length > 0 && (
          <div
            onClick={() => {
              setActiveMediaTab('documents');
              const firstPdf = property.media?.findIndex(m => m.type === 'document' || m.url?.match(/\.pdf$/i));
              if (firstPdf !== -1 && firstPdf !== undefined) setActiveImageIndex(firstPdf);
            }}
            className={`flex items-center gap-2 text-[13px] font-extrabold pb-3 cursor-pointer transition-colors ${activeMediaTab === 'documents' ? 'text-[#1D293D] dark:text-[#F5F7F6] border-b-[3px] border-[#1D293D] dark:border-[#F5F7F6]' : 'text-[#626A78] dark:text-[#B4BFBA] hover:text-[#1D293D] dark:hover:text-[#F5F7F6]'}`}
          >
            <FileText size={16} /> Documents ({pdfDocs.length})
          </div>
        )}
        {property.virtualTourUrl && (
          <div
            onClick={() => setActiveMediaTab('3d')}
            className={`flex items-center gap-2 text-[13px] font-extrabold pb-3 cursor-pointer transition-colors ${activeMediaTab === '3d' ? 'text-[#1D293D] dark:text-[#F5F7F6] border-b-[3px] border-[#1D293D] dark:border-[#F5F7F6]' : 'text-[#626A78] dark:text-[#B4BFBA] hover:text-[#1D293D] dark:hover:text-[#F5F7F6]'}`}
          >
            <Compass size={16} /> 3D Tour
          </div>
        )}
      </div>

      {/* Thumbnail Carousel */}
      {(() => {
        const tabMedia = property.media?.filter((img) => {
          const imgUrl = getImageUrl(typeof img === 'string' ? img : img?.url) || '';
          if (activeMediaTab === 'documents') return img.type === 'document' || imgUrl.match(/\.pdf$/i);
          if (activeMediaTab === 'videos') return img.type === 'video' || imgUrl.match(/\.(mp4|webm|mov|m4v|ogg|mkv)$/i);
          return img.type !== 'video' && img.type !== 'document' && !imgUrl.match(/\.(mp4|webm|mov|m4v|ogg|mkv|pdf)$/i);
        }) || [];
        if (tabMedia.length === 0) return null;
        return (
          <div className="relative flex items-center">
            {tabMedia.length > 1 && (
              <button
                onClick={() => setActiveImageIndex(prev => (prev > 0 ? prev - 1 : property.media.length - 1))}
                className="absolute left-0 z-10 w-8 h-8 sm:w-10 sm:h-10 -ml-2 sm:-ml-4 rounded-full bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 hover:bg-slate-100 flex items-center justify-center text-slate-500 shadow-md"
              >
                <ArrowLeft size={16} />
              </button>
            )}
            <div className="flex-1 flex overflow-x-auto gap-2 sm:gap-4 scrollbar-hide py-2 px-6 sm:px-8 snap-x">
              {tabMedia.map((img, idx) => {
                const imgUrl = getImageUrl(typeof img === 'string' ? img : img?.url);
                const originalIdx = property.media.findIndex(m => (m?.url || m) === (img?.url || img));
                const isActive = originalIdx === activeImageIndex;
                const isVideo = img?.type === 'video' || (imgUrl && imgUrl.match(/\.(mp4|webm|mov|m4v|ogg|mkv)$/i));
                const isPdf = img?.type === 'document' || (imgUrl && imgUrl.match(/\.pdf$/i));
                return (
                  <div
                    key={idx}
                    className={`shrink-0 w-20 h-20 sm:w-24 sm:h-24 md:w-[160px] md:h-[86px] rounded-[12px] md:rounded-[16px] overflow-hidden relative cursor-pointer shadow-sm group border-[2px] sm:border-[3px] transition-all snap-center ${isActive ? 'border-[#1D293D] dark:border-[#a3baf9] scale-105' : 'border-transparent'}`}
                    onClick={() => { if (originalIdx !== -1) setActiveImageIndex(originalIdx); }}
                  >
                    {isPdf ? (
                      <div className="w-full h-full flex flex-col items-center justify-center p-2 bg-emerald-50 dark:bg-emerald-950/40 text-[#0E9B00] border border-emerald-100 dark:border-emerald-900/30">
                        <FileText size={24} />
                        <span className="text-[10px] font-bold mt-1 truncate max-w-[90px] text-[#1D293D] dark:text-[#F5F7F6]">{img.caption || 'PDF Document'}</span>
                      </div>
                    ) : isVideo ? (
                      <>
                        <video src={imgUrl} className={`w-full h-full object-cover ${isActive ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'}`} />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                          <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white flex items-center justify-center text-[#1D293D] shadow-sm">
                            <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                          </div>
                        </div>
                      </>
                    ) : (
                      <img
                        src={imgUrl}
                        alt={`Property thumbnail ${idx + 1}`}
                        className={`w-full h-full object-cover ${isActive ? 'opacity-100' : 'opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-transform duration-500'}`}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=300&q=80';
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
            {tabMedia.length > 1 && (
              <button
                onClick={() => setActiveImageIndex(prev => (prev < property.media.length - 1 ? prev + 1 : 0))}
                className="absolute right-0 z-10 w-8 h-8 sm:w-10 sm:h-10 -mr-2 sm:-mr-4 rounded-full bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 hover:bg-slate-100 flex items-center justify-center text-slate-500 shadow-md"
              >
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        );
      })()}
    </div>
  );
}
