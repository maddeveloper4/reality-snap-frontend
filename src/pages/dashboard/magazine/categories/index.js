import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { Plus, Trash2, Edit2, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { magazineAPI } from '@/services/api';
import toast from 'react-hot-toast';

export default function CategoryManagement() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    displayOrder: 0,
    isActive: true
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'admin') {
      router.replace('/dashboard');
    } else {
      fetchCategories();
    }
  }, [authLoading, user, router]);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data } = await magazineAPI.getCategories();
      setCategories(data.data || []);
    } catch (err) {
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (category = null) => {
    if (category) {
      setEditingId(category._id);
      setFormData({
        name: category.name,
        slug: category.slug,
        description: category.description || '',
        displayOrder: category.displayOrder || 0,
        isActive: category.isActive !== false
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        slug: '',
        description: '',
        displayOrder: categories.length + 1,
        isActive: true
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await magazineAPI.updateCategory(editingId, formData);
        toast.success('Category updated successfully');
      } else {
        await magazineAPI.createCategory(formData);
        toast.success('Category created successfully');
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save category');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    try {
      await magazineAPI.deleteCategory(id);
      toast.success('Category deleted');
      fetchCategories();
    } catch (err) {
      toast.error('Failed to delete category');
    }
  };

  if (authLoading || loading) return <div className="min-h-screen bg-slate-50 dark:bg-[#14223A]/50 flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#14223A] flex flex-col">
      <Head>
        <title>Manage Categories · Realto CMS</title>
      </Head>
      
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">
        <main className="flex-1 p-6 md:p-10 border-l border-slate-200 dark:border-white/5">
          <div className="max-w-5xl mx-auto">
            
            <div className="mb-4">
              <Link href="/dashboard/magazine" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-brand-600 transition-colors">
                <ArrowLeft size={16} /> Back to CMS
              </Link>
            </div>

            <div className="flex justify-between items-end mb-8">
              <div>
                <h1 className="text-3xl font-extrabold text-slate-900 dark:text-[#F5F7F6] mb-2">Categories</h1>
                <p className="text-slate-600 dark:text-[#B4BFBA]">Manage magazine categories dynamically.</p>
              </div>
              <button 
                onClick={() => handleOpenModal()}
                className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors shadow-sm"
              >
                <Plus /> New Category
              </button>
            </div>

            <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-[#14223A]/50 border-b border-slate-200 dark:border-white/5">
                      <th className="p-4 text-xs font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider">Order</th>
                      <th className="p-4 text-xs font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider">Category Name</th>
                      <th className="p-4 text-xs font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider">Slug</th>
                      <th className="p-4 text-xs font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider">Status</th>
                      <th className="p-4 text-xs font-bold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                    {categories.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="p-8 text-center text-slate-500 dark:text-[#B4BFBA]">
                          No categories found. Create one!
                        </td>
                      </tr>
                    ) : (
                      categories.map(cat => (
                        <tr key={cat._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="p-4 text-sm text-slate-600 dark:text-[#B4BFBA]">
                            {cat.displayOrder}
                          </td>
                          <td className="p-4 font-bold text-slate-900 dark:text-[#F5F7F6] text-sm">
                            {cat.name}
                          </td>
                          <td className="p-4 text-sm text-slate-500 dark:text-[#B4BFBA]">
                            {cat.slug}
                          </td>
                          <td className="p-4">
                            {cat.isActive ? (
                              <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded text-xs font-bold border border-emerald-100">Active</span>
                            ) : (
                              <span className="px-2.5 py-1 bg-slate-50 text-slate-700 rounded text-xs font-bold border border-slate-200">Inactive</span>
                            )}
                          </td>
                          <td className="p-4 flex items-center justify-end gap-2">
                            <button onClick={() => handleOpenModal(cat)} className="p-2 text-slate-400 hover:text-brand-600 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg shadow-sm transition-colors">
                              <Edit2 size={14} />
                            </button>
                            <button onClick={() => handleDelete(cat._id)} className="p-2 text-slate-400 hover:text-red-600 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 rounded-lg shadow-sm transition-colors">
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

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white dark:bg-[#192A45] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-slide-up">
            <div className="p-6 border-b border-slate-200 dark:border-white/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                {editingId ? 'Edit Category' : 'New Category'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white">
                ✕
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-[#B4BFBA] mb-1">Category Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData(prev => ({
                        ...prev, 
                        name: val,
                        slug: !editingId ? val.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/(^_|_$)/g, '') : prev.slug
                      }))
                    }}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-[#B4BFBA] mb-1">Slug</label>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => setFormData({...formData, slug: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-[#B4BFBA] mb-1">Description (Optional)</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 dark:text-white h-24"
                  ></textarea>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-bold text-slate-700 dark:text-[#B4BFBA] mb-1">Display Order</label>
                    <input
                      type="number"
                      required
                      value={formData.displayOrder}
                      onChange={(e) => setFormData({...formData, displayOrder: parseInt(e.target.value) || 0})}
                      className="w-full px-4 py-2 bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none text-slate-900 dark:text-white"
                    />
                  </div>
                  <div className="flex-1 flex items-center pt-6">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isActive}
                        onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                        className="w-4 h-4 text-brand-600 rounded focus:ring-brand-500"
                      />
                      <span className="text-sm font-bold text-slate-700 dark:text-[#B4BFBA]">Active</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold transition-colors shadow-sm"
                >
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
