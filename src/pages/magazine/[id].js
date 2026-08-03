import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { magazineAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';
import { FiArrowLeft, FiClock, FiUser, FiShare2, FiCalendar, FiTag } from 'react-icons/fi';

export default function ArticleDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (id) fetchArticle(); }, [id]);

  const fetchArticle = async () => {
    try {
      const { data } = await magazineAPI.getById(id);
      setArticle(data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleShare = async (platform) => {
    try {
      await magazineAPI.share(id, { platform });
    } catch (err) { console.error(err); }
    const url = window.location.href;
    const text = article?.title || '';
    const shareUrls = {
      whatsapp: `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
    };
    if (shareUrls[platform]) window.open(shareUrls[platform], '_blank');
  };

  if (loading) return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse mb-6"></div>
      <div className="h-8 w-3/4 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-4"></div>
      <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
    </div>
  );

  if (!article) return <div className="text-center py-20"><p className="text-slate-500">Article not found.</p></div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"><FiArrowLeft /> Back to Magazine</button>

      {article.coverImage?.url && (
        <div className="aspect-video rounded-xl overflow-hidden mb-6">
          <img src={article.coverImage.url} alt={article.title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="px-2.5 py-1 text-xs rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 capitalize">{article.category?.replace(/_/g, ' ')}</span>
          {article.tags?.map((tag) => <span key={tag} className="px-2 py-0.5 text-xs bg-slate-100 dark:bg-slate-700 text-slate-500 rounded-full">#{tag}</span>)}
        </div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">{article.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500">
          {article.author && <span className="flex items-center gap-1"><FiUser size={12} /> {article.author.name}</span>}
          <span className="flex items-center gap-1"><FiCalendar size={12} /> {new Date(article.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          {article.readTime && <span className="flex items-center gap-1"><FiClock size={12} /> {article.readTime} min read</span>}
        </div>
      </div>

      {article.excerpt && <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed mb-6 border-l-4 border-brand-500 pl-4">{article.excerpt}</p>}

      <div className="prose dark:prose-invert prose-slate max-w-none mb-8" dangerouslySetInnerHTML={{ __html: article.content }} />

      <div className="border-t border-slate-200 dark:border-slate-700 pt-6">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-500">Share this article</span>
          <div className="flex gap-2">
            <button onClick={() => handleShare('whatsapp')} className="px-4 py-2 bg-brand-500 text-white rounded-lg text-sm hover:bg-brand-600">WhatsApp</button>
            <button onClick={() => handleShare('twitter')} className="px-4 py-2 bg-ink-800 text-white rounded-lg text-sm hover:bg-ink-900">Twitter</button>
            <button onClick={() => handleShare('facebook')} className="px-4 py-2 bg-orange-500 text-white rounded-lg text-sm hover:bg-orange-600">Facebook</button>
          </div>
        </div>
      </div>
    </div>
  );
}
