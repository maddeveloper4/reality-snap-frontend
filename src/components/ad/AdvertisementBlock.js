import React, { useEffect, useState } from 'react';
import { adAPI } from '@/services/api';
import { ExternalLink, Info, X } from 'lucide-react';

export default function AdvertisementBlock({ placement, className = '', sponsoredType }) {
  const [ad, setAd] = useState(null);
  const [loading, setLoading] = useState(true);

  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    let mounted = true;
    const fetchAd = async () => {
      try {
        const params = { placement, limit: 1 };
        if (sponsoredType) params.sponsoredType = sponsoredType;
        const res = await adAPI.getActiveAds(params);
        const payload = res.data;
        let adsArray = [];
        if (Array.isArray(payload)) adsArray = payload;
        else if (payload && Array.isArray(payload.data)) adsArray = payload.data;
        else if (payload && Array.isArray(payload.ads)) adsArray = payload.ads;
        else if (payload && payload.data && Array.isArray(payload.data.ads)) adsArray = payload.data.ads;

        if (mounted && adsArray.length > 0) {
          setAd(adsArray[0]);
          // Record impression as soon as it loads
          await adAPI.recordImpression(adsArray[0]._id).catch(console.error);

          // Auto-scroll if hash matches
          if (typeof window !== 'undefined' && window.location.hash === `#ad-${placement}`) {
            setTimeout(() => {
              const el = document.getElementById(`ad-${placement}`);
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                // Temporary highlight
                el.classList.add('ring-4', 'ring-yellow-400', 'ring-offset-2', 'transition-all', 'duration-1000');
                setTimeout(() => el.classList.remove('ring-4', 'ring-yellow-400', 'ring-offset-2'), 2500);
              }
            }, 500);
          }
        }
      } catch (err) {
        console.error(`Failed to fetch ad for ${placement}:`, err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    fetchAd();
    return () => { mounted = false; };
  }, [placement]);

  if (loading || !ad) return null;

  const handleClick = async () => {
    try {
      await adAPI.clickCampaign(ad._id);
    } catch (err) {
      console.error('Failed to record click:', err);
    }
  };

  if (placement === 'mobile_interstitial') {
    const modalContent = (
      <div className="fixed inset-0 z-[999999] bg-black/90 flex flex-col items-center justify-center p-4 sm:hidden backdrop-blur-sm">
        <button 
          onClick={() => setAd(null)} 
          className="absolute top-4 right-4 z-[1000000] bg-white/20 text-white rounded-full p-2 hover:bg-white/40 transition-colors"
        >
          <X size={24} />
        </button>
        <div className="w-full max-w-sm relative flex flex-col rounded-xl overflow-hidden shadow-2xl">
          <div className="absolute top-2 left-2 bg-yellow-400 text-yellow-900 text-[10px] uppercase font-bold px-2 py-1 rounded-md flex items-center gap-1 z-20 shadow-sm">
            <Info size={12} /> {ad.sponsoredType ? `Ad: ${ad.sponsoredType}` : 'Sponsored'}
          </div>
          <a 
            href={ad.targetUrl || ad.activeCreative?.targetUrl || '#'} 
            target="_blank" 
            rel="noopener noreferrer"
            onClick={handleClick}
            className="flex flex-col w-full h-[400px] bg-slate-100 dark:bg-[#101D33] relative group"
          >
            {!imageLoaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 dark:bg-[#101D33] animate-pulse z-10">
                <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Loading Advertisement...</span>
              </div>
            )}
            <img 
              src={ad.imageUrl || ad.activeCreative?.imageUrl || 'https://via.placeholder.com/600x800?text=Advertisement'} 
              alt={ad.title || ad.activeCreative?.title || 'Advertisement'} 
              className={`w-full h-full object-cover transition-transform duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`} 
              onLoad={() => setImageLoaded(true)}
              onError={(e) => {
                setImageLoaded(true);
                e.target.src = 'https://via.placeholder.com/600x800?text=Advertisement';
              }}
            />
            <div className="absolute bottom-0 left-0 right-0 p-4 flex items-center justify-between bg-gradient-to-t from-black/80 to-transparent">
              <h4 className="text-lg font-bold text-white truncate pr-4 drop-shadow-md">{ad.title || ad.activeCreative?.title}</h4>
              <span className="text-white flex-shrink-0 bg-white/20 p-2 rounded-full backdrop-blur-md">
                <ExternalLink size={20} />
              </span>
            </div>
          </a>
        </div>
        <p className="text-white/60 text-xs mt-6">Advertisement - Will close automatically</p>
      </div>
    );
    
    if (typeof window !== 'undefined') {
      const { createPortal } = require('react-dom');
      return createPortal(modalContent, document.body);
    }
    return null;
  }

  return (
    <div id={`ad-${placement}`} className={`relative overflow-hidden rounded-xl bg-white shadow-sm border border-slate-200 group scroll-mt-24 ${className}`}>
      <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 text-[10px] uppercase font-bold px-2 py-1 rounded-md flex items-center gap-1 z-20 shadow-sm">
        <Info size={12} /> {ad.sponsoredType ? `Ad: ${ad.sponsoredType}` : 'Sponsored'}
      </div>
      <a 
        href={ad.targetUrl || ad.activeCreative?.targetUrl || '#'} 
        target="_blank" 
        rel="noopener noreferrer"
        onClick={handleClick}
        className="flex flex-col w-full h-full"
      >
        <div className="w-full flex-1 min-h-[200px] bg-slate-100 dark:bg-[#101D33] relative">
          {!imageLoaded && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-100 dark:bg-[#101D33] animate-pulse z-10">
              <div className="w-8 h-8 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mb-2"></div>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Loading Advertisement...</span>
            </div>
          )}
          <img 
            src={ad.imageUrl || ad.activeCreative?.imageUrl || 'https://via.placeholder.com/1200x400?text=Advertisement'} 
            alt={ad.title || ad.activeCreative?.title || 'Advertisement'} 
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`} 
            onLoad={() => setImageLoaded(true)}
            onError={(e) => {
              setImageLoaded(true);
              e.target.src = 'https://via.placeholder.com/1200x400?text=Advertisement';
            }}
          />
        </div>
        <div className="p-3 flex items-center justify-between bg-white dark:bg-[#14223A] border-t border-slate-100 dark:border-white/5">
          <h4 className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate pr-4">{ad.title || ad.activeCreative?.title}</h4>
          <span className="text-brand-600 dark:text-brand-400 flex-shrink-0 bg-brand-50 dark:bg-brand-500/10 p-1.5 rounded-full">
            <ExternalLink size={16} />
          </span>
        </div>
      </a>
    </div>
  );
}
