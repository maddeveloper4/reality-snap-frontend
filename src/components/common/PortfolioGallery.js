import { useState } from 'react';
import { FiX } from 'react-icons/fi';
import { getImageUrl } from '@/utils/media';

export default function PortfolioGallery({ images = [], videos = [], title = "Portfolio" }) {
  const [selectedMedia, setSelectedMedia] = useState(null);

  const getUrlStr = (v) => (typeof v === 'string' ? v : v?.url || '');

  return (
    <>
      <div className="bg-white dark:bg-[#14223A] rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-white/5 p-8">
        <h2 className="text-lg font-bold text-[#1D293D] dark:text-white mb-4">{title}</h2>
        {images.length > 0 || videos.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
            {images.slice(0, 8).map((img, idx) => (
              <div 
                key={idx} 
                className="relative rounded-xl overflow-hidden cursor-pointer group shadow-sm border border-slate-100 dark:border-white/5 aspect-square" 
                onClick={() => setSelectedMedia({ type: 'image', url: getImageUrl(img) })}
              >
                <img src={getImageUrl(img)} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
              </div>
            ))}
            {videos.filter(vid => vid && !getUrlStr(vid).includes('mov_bbb.mp4') && !getUrlStr(vid).includes('dummy')).slice(0, 2).map((vid, idx) => (
              <div 
                key={`vid-${idx}`} 
                className="relative rounded-xl overflow-hidden cursor-pointer group shadow-sm border border-slate-100 dark:border-white/5 bg-slate-900 aspect-square" 
                onClick={() => setSelectedMedia({ type: 'video', url: getImageUrl(vid) })}
              >
                <video src={getImageUrl(vid)} className="w-full h-full object-cover opacity-80" muted />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/20 group-hover:bg-black/40 transition-colors duration-300">
                  <div className="w-12 h-12 bg-white/90 group-hover:bg-white rounded-full flex items-center justify-center shadow-lg">
                    <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[12px] border-l-[#1D293D] border-b-[8px] border-b-transparent ml-1" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 bg-slate-50 dark:bg-[#14223A]/50 rounded-xl mb-6">
            <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">No media in portfolio yet.</p>
          </div>
        )}
      </div>

      {/* Media Lightbox */}
      {selectedMedia && (
        <div 
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm" 
          onClick={() => setSelectedMedia(null)}
        >
          <button 
            className="absolute top-6 right-6 text-white hover:text-red-500 transition-colors" 
            onClick={() => setSelectedMedia(null)}
          >
            <FiX size={32} />
          </button>
          <div className="max-w-5xl w-full max-h-[90vh] flex items-center justify-center" onClick={e => e.stopPropagation()}>
            {selectedMedia.type === 'video' ? (
              <video src={selectedMedia.url} controls autoPlay className="max-w-full max-h-[85vh] rounded-xl shadow-2xl bg-black" />
            ) : (
              <img src={selectedMedia.url} className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl" alt="Gallery preview" />
            )}
          </div>
        </div>
      )}
    </>
  );
}
