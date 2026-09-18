import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import ImageWithFallback from '@/components/common/ImageWithFallback';
import { magazineAPI } from '@/services/api';

const categories = [
  { id: '', name: 'All' },
  { id: 'news', name: 'News' },
  { id: 'market_trends', name: 'Market Reports' },
  { id: 'buying_guide', name: 'Buyer Guides' },
  { id: 'magazine_edition', name: 'Magazine Editions' },
];

export default function MagazineSection({ articles: initialArticles = [] }) {
  const [activeCategory, setActiveCategory] = useState('');
  const [articles, setArticles] = useState(initialArticles);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);

  // Update articles if initialArticles changes (e.g. from SSR/parent fetch)
  useEffect(() => {
    if (activeCategory === '') {
      setArticles(initialArticles);
    }
  }, [initialArticles]);

  useEffect(() => {
    if (activeCategory === '' && initialArticles.length > 0) {
      setArticles(initialArticles); // Restore initial articles if 'All' is selected again
      return;
    }

    const fetchArts = async () => {
      setLoading(true);
      try {
        const params = { limit: 9, status: 'published' };
        if (activeCategory) params.category = activeCategory;
        const res = await magazineAPI.getAll(params);
        setArticles(res.data?.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchArts();
  }, [activeCategory]);

  return (
    <div className="py-20 max-w-[1440px] mx-auto px-4 lg:px-20">
      <div className="mb-10">
        <h2 className="text-[32px] font-extrabold text-[#111827] dark:text-[#0D1931] dark:text-[#F5F7F6] mb-3">
          Magazine
        </h2>
        <p className="text-[15px] text-slate-500 dark:text-[#0D1931] dark:text-[#F5F7F6] max-w-2xl leading-relaxed">
          Market reports, buyer guides, investment tips, and area insights for the Hyderabad real estate market.
        </p>
      </div>
      
      {/* Filter Pills */}
      <div className="flex flex-wrap gap-3 mb-10 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-5 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-colors ${
              activeCategory === cat.id 
                ? 'bg-[#0E9B00] text-white font-[700] shadow-[0px_4px_10px_0px_rgba(14,155,0,0.3)]'
                : 'bg-slate-50 dark:bg-[#112240] text-slate-500 dark:text-[#0D1931] dark:text-[#F5F7F6] hover:bg-slate-100 dark:hover:bg-white dark:bg-[#112240]/80'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Articles Grid */}
      {articles && articles.length > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {articles.slice(currentPage * 3, (currentPage + 1) * 3).map((art, i) => (
              <Link href={`/magazine/${art.slug || art._id || i}`} key={i} className="group block">
                <div className="w-full h-[240px] relative overflow-hidden rounded-[30px] bg-slate-100 dark:bg-[#112240] mb-5 shadow-[10px_10px_30px_0px_rgba(0,0,0,0.2)]">
                   <ImageWithFallback 
                     src={art.image || art.coverImage || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'} 
                     alt={art.title} 
                     className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                   />
                </div>
                <h3 className="text-[28px] font-[500] text-[#0B2047] dark:text-[#F5F7F6] mb-3 group-hover:text-brand-600 transition-colors leading-[1] line-clamp-2">
                  {art.title}
                </h3>
                <p className="text-[#626A78] dark:text-[#0D1931] dark:text-[#F5F7F6] text-[14px] font-[400] leading-[22.75px] line-clamp-2">
                  {art.desc || art.excerpt || art.description || 'Discover the latest insights and trends in the real estate market.'}
                </p>
              </Link>
            ))}
          </div>
          
          {/* Pagination Indicators */}
          {Math.ceil(articles.length / 3) > 1 && (
            <div className="flex justify-center items-center gap-4 mt-12">
              {Array.from({ length: Math.ceil(articles.length / 3) }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentPage(idx)}
                  className={`h-[3px] w-[60px] rounded-full transition-colors ${
                    currentPage === idx ? 'bg-[#0E9B00]' : 'bg-[#E5E7EB] dark:bg-white/20'
                  }`}
                  aria-label={`Go to page ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="bg-slate-50 dark:bg-[#112240] rounded-2xl p-10 text-center border border-slate-100 dark:border-white/5">
          <p className="text-slate-500 dark:text-[#0D1931] dark:text-[#F5F7F6] text-lg">
            {activeCategory 
              ? `No ${categories.find(c => c.id === activeCategory)?.name.toLowerCase()} available at the moment. Check back soon!`
              : 'No articles available at the moment. Check back soon!'}
          </p>
        </div>
      )}
    </div>
  );
}
