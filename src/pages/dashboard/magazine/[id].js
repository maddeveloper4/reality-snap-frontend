import { useEffect, useState, useRef, forwardRef } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

import api, { magazineAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiSave, FiArrowLeft, FiImage, FiEye, FiX, FiGlobe, FiZap } from 'react-icons/fi';
import dynamic from 'next/dynamic';
import DOMPurify from 'isomorphic-dompurify';

const MagazineFlipBook = dynamic(() => import('@/components/common/MagazineFlipBook'), { ssr: false });

const Page = forwardRef((props, ref) => {
  return (
    <div className="page bg-white dark:bg-slate-900 h-full shadow-[inset_0_0_20px_rgba(0,0,0,0.05)] border-l border-r border-slate-100 dark:border-slate-800/50/50 overflow-hidden" ref={ref} data-density="soft">
      <div className="page-content px-8 py-10 h-full flex flex-col relative z-10">
        {props.children}
      </div>
    </div>
  );
});
export default function ArticleEditor() {
  const router = useRouter();
  const { id } = router.query;
  const isEdit = id && id !== 'create';

  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [previewZoom, setPreviewZoom] = useState(1);
  const contentRef = useRef(null);
  const bookRef = useRef(null);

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
    page2Image: null,
    locationTags: [],
    locationTagInput: '',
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
          page2Image: found.page2Image || null,
          locationTags: found.locationTags || [],
          locationTagInput: '',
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
  const handleContentImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('images', file);

    setUploadingImage(true);
    try {
      const res = await api.post('/uploads/property-images', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.data?.[0]) {
        const url = res.data.data[0].url || res.data.data[0];
        const imageTag = `\n<br/>\n<img src="${url}" alt="Embedded image" />\n<br/>\n`;

        const textarea = contentRef.current;
        if (textarea) {
          const start = textarea.selectionStart;
          const end = textarea.selectionEnd;
          const textBefore = form.content.substring(0, start);
          const textAfter = form.content.substring(end);

          setForm(prev => ({ ...prev, content: textBefore + imageTag + textAfter }));

          setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd = start + imageTag.length;
            textarea.focus();
          }, 0);
        } else {
          setForm(prev => ({
            ...prev,
            content: prev.content + imageTag
          }));
        }
        toast.success('Image inserted into content');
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

  const handlePublishToggle = async () => {
    const newStatus = form.status === 'published' ? 'draft' : 'published';
    setSaving(true);
    try {
      const payload = { ...form, status: newStatus };
      if (payload.thumbnail && typeof payload.thumbnail !== 'string') {
        payload.coverImage = payload.thumbnail.url || payload.thumbnail;
      } else if (payload.thumbnail) {
        payload.coverImage = payload.thumbnail;
      }
      if (isEdit) {
        await magazineAPI.update(id, payload);
      } else {
        const res = await magazineAPI.create(payload);
        router.push(`/dashboard/magazine/${res.data.data._id}`);
      }
      setForm(prev => ({ ...prev, status: newStatus }));
      toast.success(newStatus === 'published' ? 'Article published!' : 'Article moved to draft');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setSaving(false);
    }
  };

  const handleAddLocationTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const tag = form.locationTagInput.trim().replace(/,$/, '');
      if (tag && !form.locationTags.includes(tag)) {
        setForm(prev => ({ ...prev, locationTags: [...prev.locationTags, tag], locationTagInput: '' }));
      }
    }
  };

  const handleRemoveLocationTag = (tag) => {
    setForm(prev => ({ ...prev, locationTags: prev.locationTags.filter(t => t !== tag) }));
  };

  if (authLoading || loading) return <div className="min-h-screen bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col">
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">

        <main className="flex-1 p-6 md:p-10 border-l border-slate-200 dark:border-slate-800">
          <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-4">
                <Link href="/dashboard/magazine" className="p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-500 dark:text-slate-400 hover:text-brand-600 transition-colors">
                  <FiArrowLeft />
                </Link>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                    {isEdit ? 'Edit Article' : 'Create New Article'}
                  </h1>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowPreview(true)}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
                >
                  <FiEye /> Preview
                </button>
                <button
                  onClick={handlePublishToggle}
                  disabled={saving || !form.title || !form.content}
                  className={`px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors disabled:opacity-50 ${
                    form.status === 'published'
                      ? 'bg-amber-100 text-amber-700 border border-amber-300 hover:bg-amber-200'
                      : 'bg-[#ECFCE6] text-[#0E9B00] border border-[#0E9B00]/30 hover:bg-green-100'
                  }`}
                >
                  <FiZap size={14} />
                  {form.status === 'published' ? 'Move to Draft' : 'Publish Now'}
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !form.title || !form.content}
                  className="bg-brand-600 hover:bg-brand-700 text-white px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors disabled:opacity-50"
                >
                  <FiSave /> {saving ? 'Saving...' : 'Save Article'}
                </button>
              </div>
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
                    onChange={e => setForm({ ...form, summary: e.target.value })}
                    placeholder="A brief 1-2 sentence summary for the listings page..."
                  />
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">Article Content *</label>
                    <label className="text-xs font-bold text-brand-600 hover:text-brand-700 cursor-pointer flex items-center gap-1 bg-brand-50 px-3 py-1.5 rounded-lg border border-brand-100">
                      <FiImage /> <span>{uploadingImage ? 'Uploading...' : 'Insert Image'}</span>
                      <input type="file" className="hidden" accept="image/*" onChange={handleContentImageUpload} disabled={uploadingImage} />
                    </label>
                  </div>
                  <div className="bg-amber-50 text-amber-700 text-xs p-3 rounded-lg border border-amber-200 mb-4">
                    <strong>Tip:</strong> You can use standard HTML tags like &lt;h2&gt;, &lt;strong&gt;, &lt;p&gt;, and &lt;ul&gt; to format your content.
                  </div>
                  <textarea
                    ref={contentRef}
                    rows={15}
                    required
                    className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-white font-mono"
                    value={form.content}
                    onChange={e => setForm({ ...form, content: e.target.value })}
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
                    onChange={e => setForm({ ...form, status: e.target.value })}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>

                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Category</label>
                  <select
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:border-brand-500 dark:text-white mb-4"
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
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
                      onChange={e => setForm({ ...form, featured: e.target.checked })}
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
                    onChange={e => setForm({ ...form, slug: e.target.value })}
                  />

                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">Author Name</label>
                  <input
                    type="text"
                    className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-brand-500 dark:text-white mb-4"
                    value={form.authorName}
                    onChange={e => setForm({ ...form, authorName: e.target.value })}
                  />

                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Cover Image</label>
                  <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-4 text-center">
                    {form.thumbnail ? (
                      <div className="relative rounded-lg overflow-hidden h-32 mb-2">
                        <img src={form.thumbnail.url || form.thumbnail} alt="Cover" className="w-full h-full object-cover" />
                        <button
                          onClick={() => setForm({ ...form, thumbnail: null })}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded hover:bg-red-600"
                        >
                          &times;
                        </button>
                      </div>
                    ) : (
                      <div className="py-4">
                        <FiImage className="mx-auto h-8 w-8 text-slate-400 mb-2" />
                        <span className="text-xs text-slate-500 dark:text-slate-400 block mb-2">{uploadingImage ? 'Uploading...' : 'No cover image'}</span>
                        <label className="text-xs font-bold text-brand-600 hover:text-brand-700 cursor-pointer">
                          <span>Upload Image</span>
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'thumbnail')} disabled={uploadingImage} />
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                {/* Location Tags */}
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm">
                  <h3 className="font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2"><FiGlobe size={14} /> Location Tags</h3>
                  <p className="text-xs text-slate-500 mb-3">Tag specific localities (press Enter or comma to add)</p>
                  
                  {form.locationTags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {form.locationTags.map(tag => (
                        <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#ECFCE6] text-[#0E9B00] text-xs font-bold rounded-full border border-[#0E9B00]/20">
                          {tag}
                          <button onClick={() => handleRemoveLocationTag(tag)} className="hover:text-red-500 transition-colors"><FiX size={10} /></button>
                        </span>
                      ))}
                    </div>
                  )}

                  <input
                    type="text"
                    placeholder="e.g. Gachibowli, Kokapet"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm focus:outline-none focus:border-[#0E9B00] dark:text-white"
                    value={form.locationTagInput}
                    onChange={e => setForm({ ...form, locationTagInput: e.target.value })}
                    onKeyDown={handleAddLocationTag}
                  />
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>

      {/* FULL SCREEN PREVIEW MODAL */}
      {showPreview && (
        <div className="fixed inset-0 z-[9999] bg-slate-100 dark:bg-slate-800 flex flex-col overflow-hidden">
          <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between shadow-sm z-10">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowPreview(false)}
                className="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200 transition-colors"
              >
                <FiArrowLeft size={20} />
                <span className="font-medium">Back to Editor</span>
              </button>
              <div className="h-6 w-px bg-slate-200 dark:bg-slate-700"></div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Magazine Preview</h2>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewZoom(z => Math.max(0.5, z - 0.2))}
                  className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-center hover:border-brand-500 hover:text-brand-500 transition-colors"
                  title="Zoom Out"
                >
                  -
                </button>
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400 min-w-[3ch] text-center">{Math.round(previewZoom * 100)}%</span>
                <button
                  onClick={() => setPreviewZoom(z => Math.min(2.5, z + 0.2))}
                  className="w-8 h-8 rounded-full border border-slate-200 dark:border-slate-800 bg-brand-50 text-brand-600 flex items-center justify-center hover:bg-brand-500 hover:text-white transition-colors"
                  title="Zoom In"
                >
                  +
                </button>
              </div>

              <button
                onClick={() => setShowPreview(false)}
                className="p-2 hover:bg-slate-100 dark:bg-slate-800 rounded-full text-slate-500 dark:text-slate-400 transition-colors ml-2"
                title="Close Preview"
              >
                <FiX size={24} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden flex items-center justify-center bg-[#f8fafc] relative">

            {/* Navigation Arrows */}
            <button
              onClick={() => bookRef.current?.pageFlip()?.flipPrev()}
              className="absolute left-8 top-1/2 -translate-y-1/2 z-50 w-12 h-12 bg-white dark:bg-slate-900/80 backdrop-blur-md rounded-full shadow-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-brand-500 hover:text-white hover:border-brand-500 transition-all hover:scale-110"
            >
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="24" width="24" xmlns="http://www.w3.org/2000/svg"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>
            <button
              onClick={() => bookRef.current?.pageFlip()?.flipNext()}
              className="absolute right-8 top-1/2 -translate-y-1/2 z-50 w-12 h-12 bg-white dark:bg-slate-900/80 backdrop-blur-md rounded-full shadow-lg border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 hover:bg-brand-500 hover:text-white hover:border-brand-500 transition-all hover:scale-110"
            >
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="24" width="24" xmlns="http://www.w3.org/2000/svg"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
            {(() => {
              const getVisualWeight = (htmlString) => {
                let weight = 0;
                const imgCount = (htmlString.match(/<img[^>]*>/gi) || []).length;
                weight += imgCount * 500;
                const rawText = htmlString.replace(/<[^>]*>?/gm, '');
                weight += rawText.length;
                return weight;
              };

              const contentChunks = [];
              let rawContent = DOMPurify.sanitize(form.content || '');
              const paragraphs = rawContent.split(/\n\n|<br\s*\/?>|<\/p>\s*<p>/).filter(p => p.trim().length > 0);

              let currentChunk = '';
              let currentWeight = 0;
              let pageIndex = 0;

              paragraphs.forEach(p => {
                let text = p.trim();
                if (!text) return;

                if (text.startsWith('# ')) {
                  text = text.replace(/^#\s*(.*)/, '<h1 class="text-3xl font-serif text-[#1D293D] mt-6 mb-4 leading-tight">$1</h1>');
                } else if (text.startsWith('## ')) {
                  text = text.replace(/^##\s*(.*)/, '<h2 class="text-2xl font-serif text-[#1D293D] mt-5 mb-3 leading-tight">$1</h2>');
                } else if (text.startsWith('### ')) {
                  text = text.replace(/^###\s*(.*)/, '<strong class="block text-brand-700 mt-4 mb-1 text-lg">$1</strong>');
                } else {
                  text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                  if (!text.startsWith('<')) {
                    text = '<p class="mb-4">' + text + '</p>';
                  } else {
                    text = text + '<br/>';
                  }
                }

                const pWeight = getVisualWeight(text);
                let limit = (pageIndex === 0) ? 900 : 1200;

                if (currentWeight + pWeight > limit && currentChunk.length > 0) {
                  contentChunks.push(currentChunk);
                  currentChunk = '';
                  currentWeight = 0;
                  pageIndex++;
                }
                currentChunk += text;
                currentWeight += pWeight;
              });
              if (currentChunk) contentChunks.push(currentChunk);
              if (contentChunks.length === 0) contentChunks.push('No content available.');
              if (contentChunks.length === 1) contentChunks.push(' ');

              return (
                <div className="w-[1100px] h-[750px] drop-shadow-2xl relative flex items-center justify-center mx-auto" style={{ transform: `scale(${previewZoom})`, transition: 'transform 0.3s ease', transformOrigin: 'center center' }}>
                  <MagazineFlipBook
                    width={550}
                    height={700}
                    size="stretch"
                    minWidth={315}
                    maxWidth={1000}
                    minHeight={400}
                    maxHeight={1533}
                    maxShadowOpacity={0.3}
                    showCover={true}
                    mobileScrollSupport={true}
                    className="magazine-flipbook bg-white dark:bg-slate-900"
                    usePortrait={true}
                    flipBookRef={bookRef}
                  >
                    {/* MAGAZINE COVER */}
                    <Page>
                      <div className="w-full h-full relative bg-slate-900 flex flex-col justify-between overflow-hidden p-8 rounded-r-xl shadow-[inset_-10px_0_20px_rgba(0,0,0,0.5)]">
                        <div className="absolute inset-0 z-0">
                          <img src={form.coverImage?.url || form.coverImage || form.thumbnail?.url || form.thumbnail || null} alt="Cover" className="w-full h-full object-cover opacity-70" />
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 z-0"></div>

                        <div className="relative z-10 text-center mt-6">
                          <h1 className="text-4xl md:text-5xl font-serif font-bold text-white tracking-widest uppercase drop-shadow-md">REALITY SNAP</h1>
                          <div className="text-brand-400 text-sm font-bold tracking-[0.3em] mt-3 drop-shadow">MAGAZINE</div>
                        </div>

                        <div className="relative z-10 mt-auto bg-black/30 backdrop-blur-md p-6 md:p-8 rounded-2xl border border-white/20 shadow-xl">
                          <div className="text-brand-400 text-xs font-bold tracking-widest uppercase mb-3">
                            {form.category || 'Featured Article'}
                          </div>
                          <h2 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight mb-4 drop-shadow-md">
                            {form.title || "How to Stage Your Home for a Quick Sale"}
                          </h2>
                          <p className="text-white/90 text-sm md:text-base line-clamp-3 leading-relaxed">
                            {form.summary || "Read this exclusive market insight."}
                          </p>
                        </div>
                      </div>
                    </Page>

                    {/* PAGE 1: LEFT */}
                    <Page>
                      {!contentChunks[0]?.startsWith('<h1') && (
                        <div className="h-[120px] shrink-0 mb-6 flex flex-col justify-end pb-4 border-b-2 border-brand-500">
                          <h1 className="text-3xl md:text-4xl font-serif font-bold text-[#1D293D] leading-tight line-clamp-2">
                            {form.title || "How to Stage Your Home for a Quick Sale"}
                          </h1>
                        </div>
                      )}
                      <div className="text-sm text-[#4B566B] text-justify leading-relaxed gap-6 flipbook-content" dangerouslySetInnerHTML={{ __html: contentChunks[0] }}></div>
                    </Page>

                    {/* DYNAMIC ADDITIONAL PAGES */}
                    {contentChunks.slice(1).map((chunk, idx) => (
                      <Page key={`extra-page-${idx}`}>
                        <div className="h-full flex flex-col pt-12 pb-12">
                          <div className="text-sm text-[#4B566B] text-justify leading-relaxed gap-6 flipbook-content" dangerouslySetInnerHTML={{ __html: chunk }}></div>
                        </div>
                      </Page>
                    ))}

                    {/* THE END */}
                    <Page>
                      <div className="h-full flex flex-col items-center justify-center text-center">
                        <h2 className="text-3xl font-serif text-[#1D293D] mb-4">The End</h2>
                        <p className="text-slate-500 dark:text-slate-400 max-w-sm">Flip back to see the incredible 3D effect again!</p>
                      </div>
                    </Page>
                  </MagazineFlipBook>
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
