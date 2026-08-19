import { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { magazineAPI } from '@/services/api';
import { FiSearch } from 'react-icons/fi';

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
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchArticles();
  }, [activeCategory]);

  const fetchArticles = async (searchStr = searchQuery) => {
    setLoading(true);
    try {
      const params = {};
      if (activeCategory) params.category = activeCategory;
      if (searchStr) params.search = searchStr;

      const { data } = await magazineAPI.getAll(params);
      setArticles(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchArticles(searchQuery);
  };

  return (
    <div className="bg-white min-h-screen pb-20">
      <Head>
        <title>Magazine · Reality Snap</title>
      </Head>

      {/* Dynamic Hero Section */}
      <div className="absolute top-0 left-0 right-0 h-[700px] z-0">
        <img
          src="/images/magazine-hero.png"
          alt="Magazine Hero"
          className="w-full h-full object-cover"
          onError={(e) => e.target.src = 'https://via.placeholder.com/1440x700'}
        />
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0, 44, 27, 0.43)' }}></div>
      </div>

      {/* Content Wrapper */}
      <div className="relative z-10 w-full flex flex-col pt-[64px]">
        {/* Hero Text Spacer */}
        <div className="h-[350px] flex flex-col items-center justify-center px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-md">
            Magazine
          </h1>
          <p className="text-sm md:text-base text-white/90 drop-shadow max-w-2xl leading-relaxed">
            Market reports, buyer guides, investment tips, and area insights for the Hyderabad real estate market.
          </p>
        </div>

        {/* Integrated Tabs & Search Widget (Sticky) */}
        <div className="relative z-50 w-[95%] max-w-[800px] mx-auto bg-white rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] p-4 md:p-6 sticky top-[80px]">
          <div className="flex flex-wrap items-center justify-center gap-3 mb-6">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-6 py-2 rounded-full text-sm font-bold transition-colors ${activeCategory === cat.id
                    ? 'bg-[#0E9B00] text-white shadow-sm'
                    : 'bg-slate-100 border border-transparent text-[#4B566B] hover:bg-slate-200'
                  }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 relative z-20">
            <div className="flex-1 flex items-center px-4 border border-slate-200 rounded-xl bg-white relative">
              <FiSearch className="text-slate-400 absolute left-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles, guides, market reports..."
                className="w-full pl-8 py-3 bg-transparent text-sm focus:outline-none text-[#1D293D]"
              />
            </div>
            <button type="submit" className="w-full md:w-[140px] py-3 bg-[#0E9B00] text-white font-bold rounded-xl hover:bg-[#0F7715] transition-colors shrink-0">
              Search
            </button>
          </form>
        </div>

        {/* Spacer to complete hero height minus text spacer minus widget */}
        <div className="h-[200px]"></div>

        <div className="max-w-[1200px] mx-auto px-4 w-full">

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
    </div>
  );
}
