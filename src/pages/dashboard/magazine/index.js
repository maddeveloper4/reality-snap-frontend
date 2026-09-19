import { Plus, Trash2, Edit2, Eye } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import { magazineAPI } from '@/services/api';
import toast from 'react-hot-toast';

export default function MagazineCMS() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'admin') {
      router.replace('/dashboard');
    } else {
      fetchArticles();
    }
  }, [authLoading, user, router]);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const { data } = await magazineAPI.getAll({ sort: '-createdAt', status: 'all' });
      setArticles(data.data || []);
    } catch (err) {
      toast.error('Failed to load articles');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this article?')) return;
    try {
      await magazineAPI.delete(id);
      toast.success('Article deleted');
      fetchArticles();
    } catch (err) {
      toast.error('Failed to delete article');
    }
  };

  if (authLoading || loading) return <div className="min-h-screen bg-slate-50 dark:bg-[#14223A]/50 flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#14223A] flex flex-col">
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">

        <main className="flex-1 p-6 md:p-10 border-l border-slate-200 dark:border-white/5">
          <div className="max-w-5xl mx-auto">
            <div className="flex justify-between items-end mb-8">
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-[#F5F7F6] mb-2">Magazine CMS</h1>
                <p className="text-slate-600 dark:text-[#B4BFBA]">Manage articles, news, and market reports.</p>
              </div>
              <div className="flex gap-3">
                <Link 
                  href="/dashboard/magazine/categories"
                  className="bg-white hover:bg-slate-50 dark:bg-[#14223A] dark:hover:bg-[#192A45] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-[#F5F7F6] px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors shadow-sm"
                >
                  Manage Categories
                </Link>
                <Link 
                  href="/dashboard/magazine/create"
                  className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors shadow-sm"
                >
                  <Plus /> New Article
                </Link>
              </div>
            </div>

            <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-[#14223A]/50 border-b border-slate-200 dark:border-white/5">
                      <th className="p-4 text-xs font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider">Article</th>
                      <th className="p-4 text-xs font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider">Category</th>
                      <th className="p-4 text-xs font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider">Status</th>
                      <th className="p-4 text-xs font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                    {articles.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="p-8 text-center text-slate-500 dark:text-[#B4BFBA]">
                          No articles found. Create one!
                        </td>
                      </tr>
                    ) : (
                      articles.map(article => (
                        <tr key={article._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors dark:bg-[var(--rt-bg-page)]">
                          <td className="p-4">
                            <p className="font-bold text-slate-900 dark:text-[#F5F7F6] text-sm line-clamp-1">{article.title}</p>
                            <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mt-1">{new Date(article.createdAt).toLocaleDateString()}</p>
                          </td>
                          <td className="p-4">
                            <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-[#B4BFBA] rounded text-xs font-bold capitalize">
                              {article.category?.replace(/_/g, ' ') || 'Article'}
                            </span>
                          </td>
                          <td className="p-4">
                            {article.status === 'published' ? (
                              <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded text-xs font-bold border border-emerald-100">
                                Published
                              </span>
                            ) : (
                              <span className="px-2.5 py-1 bg-amber-50 text-amber-700 rounded text-xs font-bold border border-amber-100">
                                Draft
                              </span>
                            )}
                          </td>
                          <td className="p-4 flex items-center justify-end gap-2">
                            <a href={`/magazine/${article.slug}`} target="_blank" rel="noopener noreferrer" className="p-2 text-slate-400 hover:text-brand-600 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg shadow-sm transition-colors" title="View Public Page">
                              <Eye size={14} />
                            </a>
                            <Link href={`/dashboard/magazine/${article._id}`} className="p-2 text-slate-400 hover:text-brand-600 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg shadow-sm transition-colors" title="Edit">
                              <Edit2 size={14} />
                            </Link>
                            <button onClick={() => handleDelete(article._id)} className="p-2 text-slate-400 hover:text-red-600 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg shadow-sm transition-colors" title="Delete">
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
