import React, { useRef } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import ImageWithFallback from '@/components/common/ImageWithFallback';

export default function AuctionImageGallery({ images, selectedImageIndex, setSelectedImageIndex }) {
  const thumbnailContainerRef = useRef(null);

  const scrollToThumbnail = (index) => {
    if (thumbnailContainerRef.current) {
      const child = thumbnailContainerRef.current.children[index];
      if (child) child.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  };

  const mainImage = images[selectedImageIndex]?.url || images[0]?.url;

  return (
    <>
      {/* Main Image */}
      <div className="w-full mt-6">
        <div className="h-[340px] md:h-[600px] w-full bg-slate-100 relative rounded-[16px] overflow-hidden shadow-sm">
          <ImageWithFallback src={mainImage} alt="Auction property" className="w-full h-full object-cover" />
        </div>
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex items-center gap-3 w-full justify-between mt-6">
          <div
            onClick={() => {
              const newIndex = selectedImageIndex > 0 ? selectedImageIndex - 1 : Math.max(0, images.length - 1);
              setSelectedImageIndex(newIndex);
              scrollToThumbnail(newIndex);
            }}
            className="w-[56px] h-[56px] shrink-0 bg-[#E1E1EC] rounded-full flex items-center justify-center cursor-pointer shadow-sm hover:bg-[#d5d5e5] transition-colors"
          >
            <FiChevronLeft size={24} className="text-[#4B566B]" />
          </div>

          <div ref={thumbnailContainerRef} className="flex gap-3 overflow-hidden w-full justify-start snap-x scroll-smooth">
            {images.map((img, i) => (
              <div
                key={i}
                className={`w-[120px] md:w-[205px] shrink-0 h-[60px] md:h-[84px] rounded-[12px] overflow-hidden border-2 cursor-pointer shadow-sm transition-all snap-center ${selectedImageIndex === i ? 'border-[#0E9B00]' : 'border-transparent opacity-80 hover:opacity-100'}`}
                onClick={() => { setSelectedImageIndex(i); scrollToThumbnail(i); }}
              >
                <ImageWithFallback src={img.url} alt={`thumbnail-${i}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>

          <div
            onClick={() => {
              const newIndex = selectedImageIndex < images.length - 1 ? selectedImageIndex + 1 : 0;
              setSelectedImageIndex(newIndex);
              scrollToThumbnail(newIndex);
            }}
            className="w-[56px] h-[56px] shrink-0 bg-[#0E9B00] rounded-full flex items-center justify-center cursor-pointer shadow-sm hover:bg-green-700 transition-colors"
          >
            <FiChevronRight size={24} className="text-white" />
          </div>
        </div>
      )}
    </>
  );
}
