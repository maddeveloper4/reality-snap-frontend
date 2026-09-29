import React, { useEffect, useState } from 'react';
import { adAPI } from '@/services/api';
import { ExternalLink, Info } from 'lucide-react';

export default function AdvertisementBlock({ placement, className = '' }) {
  const [ad, setAd] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const fetchAd = async () => {
      try {
        const res = await adAPI.getActiveAds({ placement, limit: 1 });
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

  return (
    <div className={`relative overflow-hidden rounded-xl bg-white shadow-sm border border-slate-200 group ${className}`}>
      <div className="absolute top-2 right-2 bg-yellow-400 text-yellow-900 text-[10px] uppercase font-bold px-2 py-1 rounded-md flex items-center gap-1 z-10 shadow-sm">
        <Info size={12} /> {ad.sponsoredType ? `Ad: ${ad.sponsoredType}` : 'Sponsored'}
      </div>
      <a 
        href={ad.targetUrl || ad.activeCreative?.targetUrl || '#'} 
        target="_blank" 
        rel="noopener noreferrer"
        onClick={handleClick}
        className="block w-full h-full"
      >
        <div className="w-full aspect-[21/9] md:aspect-[3/1] bg-slate-100 relative">
          <img 
            src={ad.imageUrl || ad.activeCreative?.imageUrl || 'https://via.placeholder.com/1200x400?text=Advertisement'} 
            alt={ad.title || ad.activeCreative?.title || 'Advertisement'} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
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
