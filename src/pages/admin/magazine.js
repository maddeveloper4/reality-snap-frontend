import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { magazineAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import toast from 'react-hot-toast';
import { FiUsers, FiShield, FiDollarSign, FiTrendingUp, FiBarChart2, FiSettings, FiFileText, FiPackage, FiLogOut, FiPlus, FiEdit2, FiTrash2, FiEye } from 'react-icons/fi';

export default function AdminMagazine() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: '', content: '', excerpt: '', category: 'news', tags: '', isFeatured: false, status: 'draft' });

  useEffect(() => {
    if (!authLoading && (!user || !['admin', 'content_manager'].includes(user.role))) router.push('/auth/login');
    if (user?.role === 'admin') fetchArticles();
  }, [user, authLoading]);

  const fetchArticles = async () => {
    try {
      const { data } = await magazineAPI.getAll({ limit: 50 });
      setArticles(data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleCreate = async () => {
    try {
      await magazineAPI.create({ ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean) });
      toast.success('Article created');
      setShowCreate(false);
      setForm({ title: '', content: '', excerpt: '', category: 'news', tags: '', isFeatured: false, status: 'draft' });
      fetchArticles();
    } catch (err) { toast.error('Failed to create article'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this article?')) return;
    try {
      await magazineAPI.delete(id);
      setArticles(articles.filter(a => a._id !== id));
    } catch (err) { toast.error('Failed to delete'); }
  };

  if (authLoading || !user || !['admin', 'content_manager'].includes(user.role)) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />

        <main className="flex-1 p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Magazine CMS</h1>
            <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700"><FiPlus size={16} /> New Article</button>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                <th className="text-left px-4 py-3 text-slate-500 font-medium">Title</th>
                <th className="text-left px-4 py-3 text-slate-500 font-medium">Category</th>
                <th className="text-left px-4 py-3 text-slate-500 font-medium">Status</th>
                <th className="text-left px-4 py-3 text-slate-500 font-medium">Views</th>
                <th className="text-left px-4 py-3 text-slate-500 font-medium">Date</th>
                <th className="text-right px-4 py-3 text-slate-500 font-medium">Actions</th>
              </tr></thead>
              <tbody>
                {articles.map((article) => (
                  <tr key={article._id} className="border-b border-slate-100 dark:border-slate-700/50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900 dark:text-white line-clamp-1">{article.title}</div>
                      {article.isFeatured && <span className="text-xs text-gold-600">Featured</span>}
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-600 dark:text-slate-300">{article.category?.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${article.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'}`}>{article.status}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{article.views || 0}</td>
                    <td className="px-4 py-3 text-slate-500 text-xs">{timeAgo(article.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Link href={`/magazine/${article._id}`} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"><FiEye size={14} /></Link>
                        <Link href={`/dashboard/magazine/${article._id}`} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 text-brand-600 rounded-lg"><FiEdit2 size={14} /></Link>
                        <button onClick={() => handleDelete(article._id)} className="p-2 hover:bg-red-50 text-red-500 rounded-lg"><FiTrash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {articles.length === 0 && !loading && <p className="text-center py-8 text-sm text-slate-500">No articles yet.</p>}
          </div>
        </main>
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto" onClick={() => setShowCreate(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-2xl my-8" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">New Article</h3>
            <div className="space-y-3">
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Article title" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
              <input value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} placeholder="Short excerpt" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
              <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Article content (HTML supported)" rows={8} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
                  <option value="news">News</option><option value="market_reports">Market Reports</option><option value="buyer_guides">Buyer Guides</option><option value="investment_tips">Investment Tips</option><option value="area_insights">Area Insights</option>
                </select>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
                  <option value="draft">Draft</option><option value="published">Published</option>
                </select>
              </div>
              <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="Tags (comma separated)" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
              <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} className="rounded" /> Featured article
              </label>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowCreate(false)} className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium">Cancel</button>
              <button onClick={handleCreate} className="flex-1 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
