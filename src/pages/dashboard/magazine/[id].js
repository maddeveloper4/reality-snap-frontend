import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import api, { magazineAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiSave, FiArrowLeft, FiImage } from 'react-icons/fi';

export default function ArticleEditor() {
  const router = useRouter();
  const { id } = router.query;
  const isEdit = id && id !== 'create';
  
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [form, setForm] = useState({
    title: '',
    slug: '',
    summary: '',
    content: '',
    category: 'news',
    status: 'draft',
    featured: false,
    authorName: '',
    thumbnail: null,
    page2Image: null
  });

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'admin') {
      router.replace('/dashboard');
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (isEdit && id) {
      fetchArticle();
    } else if (id === 'create' && user) {
      setForm(prev => ({ ...prev, authorName: user.name || 'Admin' }));
    }
  }, [id, isEdit, user]);

  const fetchArticle = async () => {
    try {
      // Workaround: Backend /content/:slug only accepts slugs, but getAll() doesn't return slugs.
      // So we fetch the list and find the article by ID locally.
      const { data } = await magazineAPI.getAll({ limit: 100 });
      const found = data?.data?.find(a => a._id === id || a.slug === id);
      if (found) {
        setForm({
          title: found.title || '',
          slug: found.slug || '',
          summary: found.summary || '',
          content: found.content || '',
          category: found.category || 'news',
          status: found.status || 'draft',
          featured: found.featured || false,
          authorName: found.author?.name || found.authorName || 'Admin',
          thumbnail: found.thumbnail || found.coverImage || null,
          page2Image: found.page2Image || null
        });
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to fetch article details');
    } finally {
      setLoading(false);
    }
  };

  const handleTitleChange = (e) => {
    const title = e.target.value;
    setForm(prev => ({
      ...prev,
      title,
      // Auto-generate slug only if we are creating
      slug: !isEdit ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') : prev.slug
    }));
  };

  const handleImageUpload = async (e, field) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('images', file);

    setUploadingImage(true);
    try {
      // Re-use property image upload endpoint since it handles generic images and returns media object
      const res = await api.post('/uploads/property-images', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.data?.[0]) {
        setForm(prev => ({ ...prev, [field]: res.data.data[0] }));
        toast.success('Image uploaded');
      }
    } catch (err) {
      toast.error('Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form };
      if (payload.thumbnail && typeof payload.thumbnail !== 'string') {
        payload.coverImage = payload.thumbnail.url || payload.thumbnail;
      } else if (payload.thumbnail) {
        payload.coverImage = payload.thumbnail;
      }
      if (payload.page2Image && typeof payload.page2Image !== 'string') {
        payload.page2Image = payload.page2Image.url || payload.page2Image;
      }

      if (isEdit) {
        await magazineAPI.update(id, payload);
        toast.success('Article updated successfully');
      } else {
        const res = await magazineAPI.create(payload);
        toast.success('Article created successfully');
        router.push(`/dashboard/magazine/${res.data.data._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save article');
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || loading) return <div className="min-h-screen bg-slate-50 flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col">
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">
                
        <main className="flex-1 p-6 md:p-10 border-l border-slate-200 dark:border-slate-800">
          <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-4">
                <Link href="/dashboard/magazine" className="p-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:text-brand-600 transition-colors">
                  <FiArrowLeft />
                </Link>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {isEdit ? 'Edit Article' : 'Create New Article'}
                  </h1>
                </div>
              </div>
              <button 
                onClick={handleSave}
                disabled={saving || !form.title || !form.content}
                className="bg-brand-600 hover:bg-brand-700 text-white px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors disabled:opacity-50"
              >
                <FiSave /> {saving ? 'Saving...' : 'Save Article'}
              </button>
            </div>
            
            <div className="flex flex-col md:flex-row gap-6">
              {/* Main Editor Content */}
              <div className="flex-1 space-y-6">
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Article Title *</label>
                  <input 
                    type="text" 
                    required
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-lg focus:outline-none focus:border-brand-500 dark:text-white mb-4"
                    value={form.title}
                    onChange={handleTitleChange}
                    placeholder="Enter an engaging title..."
                  />

                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Summary / Excerpt</label>
                  <textarea 
                    rows={2}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-white resize-none"
                    value={form.summary}
                    onChange={e => setForm({...form, summary: e.target.value})}
                    placeholder="A brief 1-2 sentence summary for the listings page..."
                  />
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Article Content *</label>
                  <div className="bg-amber-50 text-amber-700 text-xs p-3 rounded-lg border border-amber-200 mb-4">
                    <strong>Tip:</strong> You can use standard HTML tags like &lt;h2&gt;, &lt;strong&gt;, &lt;p&gt;, and &lt;ul&gt; to format your content.
                  </div>
                  <textarea 
                    rows={15}
                    required
                    className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-white font-mono"
                    value={form.content}
                    onChange={e => setForm({...form, content: e.target.value})}
                    placeholder="<h1>Your Header</h1><p>Start writing your article here...</p>"
                  />
                </div>
              </div>

              {/* Sidebar Settings */}
              <div className="w-full md:w-80 space-y-6">
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                  <h3 className="font-bold text-slate-900 dark:text-white mb-4">Publishing Options</h3>
                  
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Status</label>
                  <select 
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-white mb-4"
                    value={form.status}
                    onChange={e => setForm({...form, status: e.target.value})}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>

                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Category</label>
                  <select 
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-white mb-4"
                    value={form.category}
                    onChange={e => setForm({...form, category: e.target.value})}
                  >
                    <option value="news">News</option>
                    <option value="market_reports">Market Reports</option>
                    <option value="buyer_guides">Buyer Guides</option>
                    <option value="investment_tips">Investment Tips</option>
                    <option value="area_insights">Area Insights</option>
                  </select>

                  <label className="flex items-center gap-2 cursor-pointer mt-4">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 text-brand-600 rounded focus:ring-brand-500"
                      checked={form.featured}
                      onChange={e => setForm({...form, featured: e.target.checked})}
                    />
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Feature this article</span>
                  </label>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                  <h3 className="font-bold text-slate-900 dark:text-white mb-4">Metadata</h3>
                  
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">URL Slug</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-brand-500 dark:text-white mb-4"
                    value={form.slug}
                    onChange={e => setForm({...form, slug: e.target.value})}
                  />

                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Author Name</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-brand-500 dark:text-white mb-4"
                    value={form.authorName}
                    onChange={e => setForm({...form, authorName: e.target.value})}
                  />

                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Cover Image</label>
                  <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-4 text-center">
                    {form.thumbnail ? (
                      <div className="relative rounded-lg overflow-hidden h-32 mb-2">
                        <img src={form.thumbnail.url || form.thumbnail} alt="Cover" className="w-full h-full object-cover" />
                        <button 
                          onClick={() => setForm({...form, thumbnail: null})}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded hover:bg-red-600"
                        >
                          &times;
                        </button>
                      </div>
                    ) : (
                      <div className="py-4">
                        <FiImage className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                        <span className="text-xs text-slate-500 block mb-2">{uploadingImage ? 'Uploading...' : 'No cover image'}</span>
                        <label className="text-xs font-bold text-brand-600 hover:text-brand-700 cursor-pointer">
                          <span>Upload Image</span>
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'thumbnail')} disabled={uploadingImage} />
                        </label>
                      </div>
                    )}
                  </div>

                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mt-4 mb-2">Page 2 Image</label>
                  <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-4 text-center">
                    {form.page2Image ? (
                      <div className="relative rounded-lg overflow-hidden h-32 mb-2">
                        <img src={form.page2Image.url || form.page2Image} alt="Page 2" className="w-full h-full object-cover" />
                        <button 
                          onClick={() => setForm({...form, page2Image: null})}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded hover:bg-red-600"
                        >
                          &times;
                        </button>
                      </div>
                    ) : (
                      <div className="py-4">
                        <FiImage className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                        <span className="text-xs text-slate-500 block mb-2">{uploadingImage ? 'Uploading...' : 'No secondary image'}</span>
                        <label className="text-xs font-bold text-brand-600 hover:text-brand-700 cursor-pointer">
                          <span>Upload Image</span>
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'page2Image')} disabled={uploadingImage} />
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
