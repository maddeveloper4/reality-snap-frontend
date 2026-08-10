import { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { magazineAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';

const categories = [
  { id: '', name: 'All' }, 
  { id: 'news', name: 'News' }, 
  { id: 'market_reports', name: 'Market Reports' },
  { id: 'buyer_guides', name: 'Buyer Guides' }, 
  { id: 'investment_tips', name: 'Investment Tips' }, 
  { id: 'area_insights', name: 'Area Insights' },
];

export default function MagazinePage() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('');

  useEffect(() => { 
    fetchArticles(); 
  }, [activeCategory]);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const params = {};
      if (activeCategory) params.category = activeCategory;
      const { data } = await magazineAPI.getAll(params);
      setArticles(data.data);
    } catch (err) { 
      console.error(err); 
    } finally { 
      setLoading(false); 
    }
  };

  return (
    <div className="bg-white min-h-screen pb-20">
      <Head>
        <title>Magazine · Reality Snap</title>
      </Head>

      {/* Hero Section */}
      <section className="relative w-full h-[400px] mb-8">
        <div className="absolute inset-0 bg-slate-900">
           <img src="https://images.unsplash.com/photo-1542435503-956c2ea40c4e?auto=format&fit=crop&w=1920&q=80" alt="Magazine" className="w-full h-full object-cover opacity-60 mix-blend-overlay" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col items-center justify-center text-center px-4">
           <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-md">Magazine</h1>
           <p className="text-white/90 text-sm md:text-base max-w-2xl drop-shadow">Market reports, buyer guides, investment tips, and area insights for the Hyderabad real estate market.</p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4">
        
        {/* Categories (Pills) */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-12">
          {categories.map((cat) => (
            <button 
              key={cat.id} 
              onClick={() => setActiveCategory(cat.id)} 
              className={`px-6 py-2 rounded-full text-xs font-bold transition-colors ${
                activeCategory === cat.id 
                  ? 'bg-[#0E9B00] text-white shadow-sm' 
                  : 'bg-white border border-slate-200 text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00]'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Article Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                 <div className="h-56 bg-slate-200 rounded-2xl mb-4"></div>
                 <div className="h-6 bg-slate-200 rounded w-3/4 mb-2"></div>
                 <div className="h-4 bg-slate-200 rounded w-full"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
            {articles.length > 0 ? articles.map((article) => (
              <Link key={article._id} href={`/magazine/${article.slug || article._id}`} className="group block">
                <div className="h-56 rounded-2xl overflow-hidden mb-5 bg-slate-100">
                  {article.coverImage ? (
                     <img src={article.coverImage} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  ) : (
                     <div className="w-full h-full bg-slate-200"></div>
                  )}
                </div>
                <h3 className="font-bold text-lg text-[#1D293D] mb-2 leading-tight group-hover:text-[#0E9B00] transition-colors">{article.title}</h3>
                <p className="text-sm text-[#626A78] line-clamp-2">{article.excerpt}</p>
              </Link>
            )) : (
               <div className="col-span-full text-center py-12 text-[#626A78]">No articles found in this category.</div>
            )}
          </div>
        )}

        {/* Buyer Guides Section */}
        <div className="pt-10 border-t border-slate-200">
          <h2 className="text-xl font-bold text-[#1D293D] mb-6">Buyer Guides</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { title: 'First-Time Buyer Guide', desc: 'Step-by-step walkthrough of the property purchase process in Hyderabad.', bg: 'bg-[#4B566B]' },
              { title: 'NRI Buying Guide', desc: 'FEMA guidelines, taxation, and documentation for NRI property purchases.', bg: 'bg-[#1D293D]' },
              { title: 'Home Loan Walkthrough', desc: 'Eligibility criteria, documents, comparing offers, and the application process.', bg: 'bg-[#334155]' },
            ].map((guide, i) => (
              <div key={i} className={`relative overflow-hidden rounded-2xl p-8 ${guide.bg} text-white shadow-md group`}>
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10"></div>
                <h3 className="font-bold text-lg mb-3 relative z-10">{guide.title}</h3>
                <p className="text-xs text-white/80 mb-6 relative z-10 leading-relaxed">{guide.desc}</p>
                <button className="px-5 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-xs font-bold transition-colors relative z-10 backdrop-blur-sm">
                  Read Guide
                </button>
              </div>
            ))}
          </div>
        </div>
        
      </div>
    </div>
  );
}
