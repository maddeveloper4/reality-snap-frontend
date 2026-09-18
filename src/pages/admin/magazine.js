import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { magazineAPI } from '@/services/api';
import { timeAgo } from '@/utils/cn';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import toast from 'react-hot-toast';
import { FiPlus, FiEdit2, FiTrash2, FiEye } from 'react-icons/fi';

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

        <main className="flex-1 p-6 lg:p-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">Magazine CMS</h1>
            <Link
              href="/dashboard/magazine/create"
              className="flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
            >
              <FiPlus size={16} />
              New Article
            </Link>
          </div>

          <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50 dark:bg-[#14223A]/50 border-b border-slate-200 dark:border-white/5 text-xs font-semibold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider">
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50 text-sm">
                {articles.map((article) => (
                  <tr key={article._id} className="hover:bg-slate-50 dark:bg-[#14223A]/50/50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-[#F5F7F6] truncate max-w-xs">{article.title}</p>
                      {article.isFeatured && <span className="text-[10px] uppercase text-amber-500 font-bold">Featured</span>}
                    </td>
                    <td className="px-4 py-3 capitalize text-slate-600 dark:text-[#B4BFBA]">{article.category?.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${article.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-slate-100 dark:bg-[#14223A] text-slate-700 dark:text-[#B4BFBA]'}`}>{article.status}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-[#B4BFBA]">{article.views || 0}</td>
                    <td className="px-4 py-3 text-slate-500 dark:text-[#B4BFBA] text-xs">{timeAgo(article.createdAt)}</td>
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
            {articles.length === 0 && !loading && <p className="text-center py-8 text-sm text-slate-500 dark:text-[#B4BFBA]">No articles yet.</p>}
          </div>
        </main>
      </div>
    </div>
  );
}
