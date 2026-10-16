import { Search, BookOpen, Sparkles } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { magazineAPI } from '@/services/api';
import { FALLBACK_ARTICLES, FALLBACK_MAGAZINE_EDITION } from '@/utils/magazineFallbacks';

// Categories fetched dynamically from backend

export default function MagazinePage() {
  const [categories, setCategories] = useState([
    { id: '', name: 'All' },
    { id: 'magazine_edition', name: 'Magazine Edition' },
    { id: 'buying_guide', name: 'Buyer Guides' },
    { id: 'market_trends', name: 'Market Reports' },
    { id: 'news', name: 'News' }
  ]);
  const [articles, setArticles] = useState(FALLBACK_ARTICLES);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [buyerGuides, setBuyerGuides] = useState(FALLBACK_ARTICLES.filter(a => a.category === 'buying_guide'));
  const [buyerGuidesLoading, setBuyerGuidesLoading] = useState(false);

  useEffect(() => {
    fetchArticles();
  }, [activeCategory]);

  useEffect(() => {
    fetchCategories();
    fetchBuyerGuides();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data } = await magazineAPI.getCategories();
      if (data?.data && data.data.length > 0) {
        setCategories([
          { id: '', name: 'All' },
          ...data.data.map(c => ({ id: c.slug || c.key, name: c.name || c.label }))
        ]);
      }
    } catch (err) {
      console.warn('Using default magazine categories');
    }
  };

  const fetchBuyerGuides = async () => {
    setBuyerGuidesLoading(true);
    try {
      const { data } = await magazineAPI.getAll({ category: 'buying_guide', limit: 3 });
      if (data?.data && data.data.length > 0) {
        setBuyerGuides(data.data);
      }
    } catch (err) {
      console.warn('Using fallback buyer guides');
    } finally {
      setBuyerGuidesLoading(false);
    }
  };

  const fetchArticles = async (searchStr = searchQuery) => {
    setLoading(true);
    try {
      const params = {};
      if (activeCategory) params.category = activeCategory;
      if (searchStr) params.search = searchStr;

      const { data } = await magazineAPI.getAll(params);
      if (data?.data && data.data.length > 0) {
        setArticles(data.data);
      } else {
        // Filter fallback articles according to category/search
        let filtered = FALLBACK_ARTICLES;
        if (activeCategory) filtered = filtered.filter(a => a.category === activeCategory);
        if (searchStr) {
          const s = searchStr.toLowerCase();
          filtered = filtered.filter(a => a.title.toLowerCase().includes(s) || a.excerpt?.toLowerCase().includes(s));
        }
        setArticles(filtered.length > 0 ? filtered : FALLBACK_ARTICLES);
      }
    } catch (err) {
      console.warn('Using fallback articles');
      setArticles(FALLBACK_ARTICLES);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchArticles(searchQuery);
  };

  const featuredArticle = articles?.[0] || FALLBACK_MAGAZINE_EDITION;

  return (
    <div className="bg-white dark:bg-[#14223A] min-h-screen pb-20 relative w-full">
      <Head>
        <title>Magazine & Digital WebBook · Reality Snap</title>
      </Head>

      {/* Standardized Hero Section (Consistent across all pages) */}
      <div className="relative w-full min-h-[520px] md:min-h-[560px] py-16 md:py-20 overflow-hidden flex flex-col items-center justify-center">
        <div className="absolute inset-0">
          <img
            src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/magazine-hero.png"
            alt="Magazine Hero"
            className="w-full h-full object-cover"
            onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1600&q=80'; }}
          />
        </div>
        <div className="absolute inset-0" style={{ backgroundColor: 'rgba(0, 44, 27, 0.45)' }}></div>

        {/* Hero Text */}
        <div className="relative z-10 w-full flex flex-col items-center justify-center px-4 lg:px-8 text-center max-w-4xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#0E9B00]/30 border border-[#0E9B00]/40 text-emerald-200 rounded-full text-xs font-bold uppercase tracking-wider mb-2.5 backdrop-blur-sm">
            <Sparkles size={14} className="text-[#0E9B00]" /> 3D Interactive WebBook
          </div>
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-2 drop-shadow-md leading-tight">
            Magazine & WebBook
          </h1>
          <p className="text-sm md:text-base text-white/90 drop-shadow max-w-2xl leading-relaxed mb-4">
            Interactive digital flipbooks, quarterly market reports, buyer guides, and Hyderabad real estate intelligence.
          </p>
        </div>
      </div>

      {/* Content Wrapper */}
      <div className="relative z-10 w-full flex flex-col pt-6">

        {/* Integrated Tabs & Search Widget */}
        <div className="w-full flex justify-center px-4 lg:px-8 xl:px-12 relative z-50">
          <div className="w-full max-w-4xl bg-white dark:bg-[#14223A] rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] p-4 md:p-6 border border-slate-100 dark:border-white/5">
            <div className="flex flex-wrap items-center gap-3 mb-6">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-6 py-2 rounded-full text-sm font-bold whitespace-nowrap shrink-0 transition-colors ${activeCategory === cat.id
                    ? 'bg-[#0E9B00] text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-[#14223A] border border-transparent text-[#4B566B] dark:text-[#B4BFBA] hover:bg-slate-200 dark:hover:bg-slate-800'
                  }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4 relative z-20">
            <div className="flex-1 flex items-center px-4 border border-slate-200 dark:border-white/5 rounded-xl bg-white dark:bg-[#14223A] relative">
              <Search className="text-slate-400 absolute left-4" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles, digital webbooks, market reports..."
                className="w-full pl-8 py-3 bg-transparent text-sm focus:outline-none text-[#1D293D] dark:text-[#F5F7F6] dark:placeholder-[#B8CDF4]"
              />
            </div>
            <button type="submit" className="w-full md:w-[140px] py-3 bg-[#0E9B00] text-white font-bold rounded-xl hover:bg-[#0F7715] transition-colors shrink-0">
              Search
            </button>
          </form>
        </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-4 lg:px-8 xl:px-12 w-full mt-10">

          {/* Featured Interactive Digital WebBook Showcase */}
          {featuredArticle && (
            <div className="mb-14 bg-gradient-to-r from-emerald-900 to-[#14223A] text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-emerald-500/20 flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-bold uppercase tracking-wider mb-4 border border-emerald-400/30">
                  <Sparkles size={14} /> Digital Edition · WebBook Reader
                </div>
                <h2 className="text-2xl sm:text-4xl font-serif font-bold text-white mb-3 leading-tight">
                  {featuredArticle.title}
                </h2>
                <p className="text-sm sm:text-base text-slate-300 line-clamp-3 mb-6 max-w-xl leading-relaxed">
                  {featuredArticle.excerpt || 'Read our latest comprehensive real estate publication in high-definition 3D interactive flipbook format.'}
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <Link
                    href={`/magazine/${featuredArticle.slug || featuredArticle._id}`}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#0E9B00] hover:bg-[#0C8500] text-white font-bold rounded-xl shadow-lg transition-transform hover:scale-105"
                  >
                    <BookOpen size={18} /> Open 3D WebBook Reader
                  </Link>
                  <span className="text-xs text-slate-400">
                    Includes interactive pages, PDF viewer, and mobile support
                  </span>
                </div>
              </div>
              <div className="w-full md:w-72 shrink-0 aspect-[3/4] relative rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 group">
                <img
                  src={featuredArticle.coverImage || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80'}
                  alt={featuredArticle.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-4">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Vol. 1 · Flip to Read →</span>
                </div>
              </div>
            </div>
          )}

          {/* Article Grid */}
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-56 bg-slate-200 dark:bg-slate-700 rounded-2xl mb-4"></div>
                  <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
              {articles.length > 0 ? articles.map((article) => (
                <Link key={article._id} href={`/magazine/${article.slug || article._id}`} className="group block">
                  <div className="h-56 rounded-2xl overflow-hidden mb-5 bg-slate-100 dark:bg-[#14223A]">
                    {article.coverImage ? (
                      <img src={article.coverImage} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                    ) : (
                      <div className="w-full h-full bg-slate-200 dark:bg-slate-700"></div>
                    )}
                  </div>
                  <h3 className="font-bold text-lg text-[#1D293D] dark:text-[#F5F7F6] mb-2 leading-tight group-hover:text-[#0E9B00] transition-colors">{article.title}</h3>
                  <p className="text-sm text-[#626A78] dark:text-[#B4BFBA] line-clamp-2">{article.excerpt}</p>
                </Link>
              )) : (
                <div className="col-span-full text-center py-12 text-[#626A78] dark:text-[#B4BFBA]">No articles found in this category.</div>
              )}
            </div>
          )}

          {/* Buyer Guides Section */}
          {activeCategory !== 'buying_guide' && (buyerGuidesLoading || buyerGuides.length > 0) && (
            <div className="mt-12 mb-20">
              <h2 className="text-2xl font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-6">Buyer Guides</h2>
              {buyerGuidesLoading ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-56 bg-slate-200 dark:bg-slate-700 animate-pulse rounded-2xl"></div>
                  ))}
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {buyerGuides.map((guide) => (
                    <Link key={guide._id} href={`/magazine/${guide.slug || guide._id}`} className="group block relative h-56 rounded-2xl overflow-hidden shadow-sm">
                      {guide.coverImage ? (
                        <img src={guide.coverImage} alt={guide.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700" />
                      ) : (
                        <div className="absolute inset-0 bg-slate-800"></div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1D293D]/95 via-[#1D293D]/50 to-transparent"></div>

                      <div className="absolute inset-0 p-6 flex flex-col justify-end">
                        <h3 className="font-bold text-white text-[16px] leading-snug mb-2">{guide.title}</h3>
                        {guide.excerpt && (
                          <p className="text-white/80 text-[13px] leading-relaxed mb-4 line-clamp-2">{guide.excerpt}</p>
                        )}
                        <div className={!guide.excerpt ? "mt-4" : ""}>
                          <span className="inline-block px-4 py-2 bg-white/20 backdrop-blur-md text-white text-[13px] font-medium rounded-lg transition-colors hover:bg-white/30">
                            Read Guide
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
