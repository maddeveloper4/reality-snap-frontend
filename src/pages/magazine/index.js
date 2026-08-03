import { useState, useEffect } from 'react';
import Link from 'next/link';
import { magazineAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';
import { FiClock, FiEye, FiSearch, FiTrendingUp } from 'react-icons/fi';

const categories = [
  { id: '', name: 'All' }, { id: 'news', name: 'News' }, { id: 'market_reports', name: 'Market Reports' },
  { id: 'buyer_guides', name: 'Buyer Guides' }, { id: 'investment_tips', name: 'Investment Tips' }, { id: 'area_insights', name: 'Area Insights' },
];

export default function MagazinePage() {
  const [articles, setArticles] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => { fetchArticles(); fetchFeatured(); }, [activeCategory]);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const params = {};
      if (activeCategory) params.category = activeCategory;
      if (search) params.search = search;
      const { data } = await magazineAPI.getAll(params);
      setArticles(data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const fetchFeatured = async () => {
    try { const { data } = await magazineAPI.getFeatured(); setFeatured(data.data); } catch {}
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">Magazine</h1>
        <p className="text-slate-500 max-w-xl mx-auto">Market reports, buyer guides, investment tips, and area insights for the Hyderabad real estate market.</p>
      </div>

      {/* Featured Article */}
      {featured.length > 0 && (
        <Link href={`/magazine/${featured[0].slug || featured[0]._id}`} className="block mb-10 bg-gradient-to-r from-ink-900 to-ink-800 rounded-2xl overflow-hidden hover:shadow-xl transition">
          <div className="flex flex-col md:flex-row">
            <div className="md:w-1/2 h-64 md:h-auto bg-slate-700">
              {featured[0].coverImage && <img src={featured[0].coverImage} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="p-8 md:w-1/2 flex flex-col justify-center">
              <span className="text-brand-400 text-sm font-medium mb-2 capitalize">{featured[0].category?.replace(/_/g, ' ')}</span>
              <h2 className="text-2xl font-bold text-white mb-3">{featured[0].title}</h2>
              <p className="text-slate-400 text-sm mb-4">{featured[0].excerpt}</p>
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span>{featured[0].author?.name}</span>
                <span className="flex items-center gap-1"><FiClock size={12} /> {featured[0].readTime} min read</span>
                <span className="flex items-center gap-1"><FiEye size={12} /> {featured[0].views}</span>
              </div>
            </div>
          </div>
        </Link>
      )}

      {/* Categories */}
      <div className="flex gap-2 mb-8 overflow-x-auto scrollbar-hide">
        {categories.map((cat) => (
          <button key={cat.id} onClick={() => setActiveCategory(cat.id)} className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition ${activeCategory === cat.id ? 'bg-brand-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'}`}>
            {cat.name}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="flex gap-3 mb-8">
        <div className="relative flex-1">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search articles..." className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
        </div>
        <button onClick={fetchArticles} className="px-6 py-2.5 bg-brand-600 text-white rounded-xl text-sm font-medium">Search</button>
      </div>

      {/* Article Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{[...Array(6)].map((_, i) => <div key={i} className="h-72 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>)}</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <Link key={article._id} href={`/magazine/${article.slug || article._id}`} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-lg transition group">
              <div className="h-48 bg-slate-200 dark:bg-slate-700 overflow-hidden">
                {article.coverImage && <img src={article.coverImage} alt="" className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />}
              </div>
              <div className="p-4">
                <span className="text-xs text-brand-600 font-medium capitalize">{article.category?.replace(/_/g, ' ')}</span>
                <h3 className="font-semibold text-slate-900 dark:text-white mt-1 line-clamp-2 group-hover:text-brand-600 transition">{article.title}</h3>
                <p className="text-sm text-slate-500 mt-2 line-clamp-2">{article.excerpt}</p>
                <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                  <span>{article.author?.name}</span>
                  <span className="flex items-center gap-1"><FiClock size={10} /> {article.readTime} min</span>
                  <span>{timeAgo(article.publishedAt || article.createdAt)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Buyer Guides */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Buyer Guides</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { title: 'First-Time Buyer Guide', desc: 'Step-by-step walkthrough of the property purchase process in Hyderabad.', color: 'from-brand-500 to-brand-600' },
            { title: 'NRI Buying Guide', desc: 'FEMA guidelines, taxation, and documentation for NRI property purchases.', color: 'from-ink-700 to-ink-900' },
            { title: 'Home Loan Walkthrough', desc: 'Eligibility criteria, documents, comparing offers, and the application process.', color: 'from-orange-400 to-orange-600' },
          ].map((guide) => (
            <div key={guide.title} className={`bg-gradient-to-br ${guide.color} rounded-xl p-6 text-white`}>
              <h3 className="font-semibold text-lg mb-2">{guide.title}</h3>
              <p className="text-sm opacity-90">{guide.desc}</p>
              <button className="mt-4 px-4 py-2 bg-white/20 rounded-lg text-sm font-medium hover:bg-white/30 transition">Read Guide</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
