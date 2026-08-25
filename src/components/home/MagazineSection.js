import React from 'react';
import Link from 'next/link';
import ImageWithFallback from '@/components/common/ImageWithFallback';

export default function MagazineSection({ articles = [] }) {

  return (
    <div className="py-20 px-4 max-w-6xl mx-auto">
      <div className="mb-10">
        <h2 className="text-[32px] font-extrabold text-[#111827] mb-3">
          Magazine
        </h2>
        <p className="text-[15px] text-slate-500 max-w-2xl leading-relaxed">
          Market reports, buyer guides, investment tips, and area insights for the Hyderabad real estate market.
        </p>
      </div>
      
      {/* Filter Pills */}
      <div className="flex flex-wrap gap-3 mb-10 overflow-x-auto pb-2">
        <button className="bg-[#0E9B00] text-white px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap">All</button>
        <button className="bg-slate-50 text-slate-500 hover:bg-slate-100 px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors">News</button>
        <button className="bg-slate-50 text-slate-500 hover:bg-slate-100 px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors">Market Reports</button>
        <button className="bg-slate-50 text-slate-500 hover:bg-slate-100 px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors">Buyer Guides</button>
        <button className="bg-slate-50 text-slate-500 hover:bg-slate-100 px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors">Investment Tips</button>
        <button className="bg-slate-50 text-slate-500 hover:bg-slate-100 px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors">Area Insights</button>
      </div>

      {/* Articles Grid */}
      {articles && articles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {articles.slice(0, 3).map((art, i) => (
            <Link href={`/magazine/${art.slug || art._id || i}`} key={i} className="group block">
              <div className="aspect-[3/2] relative overflow-hidden rounded-[24px] bg-slate-100 mb-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
                 <ImageWithFallback 
                   src={art.image || art.coverImage || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'} 
                   alt={art.title} 
                   className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                 />
              </div>
              <h3 className="text-[19px] font-bold text-slate-900 mb-3 group-hover:text-brand-600 transition-colors leading-snug line-clamp-2">
                {art.title}
              </h3>
              <p className="text-slate-500 text-[14px] leading-relaxed line-clamp-2">
                {art.desc || art.excerpt || art.description || 'Discover the latest insights and trends in the real estate market.'}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="bg-slate-50 rounded-2xl p-10 text-center border border-slate-100">
          <p className="text-slate-500 text-lg">No magazine editions available at the moment. Check back soon!</p>
        </div>
      )}
    </div>
  );
}
