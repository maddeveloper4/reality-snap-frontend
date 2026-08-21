import React from 'react';
import Link from 'next/link';
import ImageWithFallback from '@/components/common/ImageWithFallback';

const FALLBACK_ARTICLES = [
  {
    title: 'Top 10 Home Buying Mistakes to Avoid',
    desc: 'Etiam eget elementum elit. Aenean dignissim dapibus vestibulum',
    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    category: 'Guides'
  },
  {
    title: 'How to Stage Your Home for a Quick Sale',
    desc: 'Etiam eget elementum elit. Aenean dignissim dapibus vestibulum',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    category: 'Tips'
  },
  {
    title: '5 Tips for First-Time Home Sellers',
    desc: 'Etiam eget elementum elit. Aenean dignissim dapibus vestibulum',
    image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
    category: 'Insights'
  }
];

export default function MagazineSection({ articles = [] }) {
  const displayArticles = articles.length > 0 ? articles.slice(0, 3) : FALLBACK_ARTICLES;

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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {displayArticles.map((art, i) => (
          <Link href={`/magazine/${art.slug || art._id || i}`} key={i} className="group block">
            <div className="aspect-[3/2] relative overflow-hidden rounded-[24px] bg-slate-100 mb-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
               <ImageWithFallback 
                 src={art.image || art.coverImage?.url || '/images/hero-bg.jpg'} 
                 alt={art.title} 
                 className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
               />
            </div>
            <div>
              <h3 className="font-bold text-[#194082] text-xl mb-3 leading-snug group-hover:text-[#0E9B00] transition-colors">{art.title}</h3>
              <p className="text-[13px] text-slate-500 line-clamp-2 leading-relaxed">{art.desc || art.content}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
