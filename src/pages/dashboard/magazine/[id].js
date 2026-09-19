import { Save, ArrowLeft, Image, Eye, X, Globe, Zap, Upload } from 'lucide-react';
import { useEffect, useState, useRef, forwardRef } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

import api, { magazineAPI } from '@/services/api';
import toast from 'react-hot-toast';

import dynamic from 'next/dynamic';


const MagazineFlipBook = dynamic(() => import('@/components/common/MagazineFlipBook'), { ssr: false });
const RichTextEditor = dynamic(() => import('@/components/common/RichTextEditor'), { ssr: false });

const Page = forwardRef((props, ref) => {
  return (
    <div className="page bg-white dark:bg-[#14223A] h-full shadow-[inset_0_0_20px_rgba(0,0,0,0.05)] border-l border-r border-slate-100 dark:border-white/5/50 overflow-hidden" ref={ref} data-density="soft">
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
  const [customCategories, setCustomCategories] = useState([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const contentRef = useRef(null);
  const bookRef = useRef(null);
  const editorRef = useRef(null);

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
    fetchCategories();
  }, [authLoading, user, router]);

  const fetchCategories = async () => {
    try {
      const { data } = await magazineAPI.getCategories();
      if (data?.data) {
        setCustomCategories(data.data.map(cat => ({
          value: cat.slug,
          label: cat.name
        })));
      }
    } catch (err) {
      console.error('Failed to load categories', err);
    }
  };

  useEffect(() => {
    if (isEdit && id) {
      fetchArticle();
    } else if (id === 'create' && user) {
      setForm(prev => ({ ...prev, authorName: user.name || 'Admin' }));
    }
  }, [id, isEdit, user]);

  const fetchArticle = async () => {
    try {
      const { data } = await magazineAPI.getOne(id);
      const found = data?.data;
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

  const handleCategoryChange = (e) => {
    const val = e.target.value;
    if (val === '__add_new__') {
      const newCatRaw = window.prompt('Enter new category name:');
      if (!newCatRaw || !newCatRaw.trim()) return;
      const newCat = newCatRaw.trim();
      const slugified = newCat.toLowerCase().replace(/\s+/g, '_');
      
      if (!customCategories.find(c => c.value === slugified)) {
        const updatedCats = [...customCategories, { label: newCat, value: slugified }];
        setCustomCategories(updatedCats);
        localStorage.setItem('magazine_custom_categories', JSON.stringify(updatedCats));
      }
      setForm(prev => ({ ...prev, category: slugified }));
    } else {
      setForm(prev => ({ ...prev, category: val }));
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
        // Insert image into TipTap editor via ref
        if (editorRef.current?.insertImage) {
          editorRef.current.insertImage(url);
        } else {
          // Fallback: append to content HTML
          setForm(prev => ({
            ...prev,
            content: prev.content + `<img src="${url}" alt="Embedded image" />`
          }));
        }
        toast.success('Image inserted into content');
      }
    } catch (err) {
      toast.error('Failed to upload image');
    } finally {
      setUploadingImage(false);
      // Reset the file input
      if (e.target) e.target.value = '';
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

  const handleImportPdf = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    const toastId = toast.loading('Importing PDF and extracting content...');
    try {
      const response = await magazineAPI.importPdf(formData);
      // We expect the backend to parse the PDF and return HTML in `data.html`
      const parsedHtml = response.data?.data?.html || response.data?.html || '';
      if (parsedHtml) {
        setForm(prev => ({ ...prev, content: parsedHtml }));
        toast.success('PDF successfully imported!', { id: toastId });
      } else {
        throw new Error('No content returned');
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to import PDF. Make sure the backend endpoint is implemented.', { id: toastId });
    } finally {
      if (e.target) e.target.value = '';
    }
  };

  if (authLoading || loading) return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0b1628] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm text-slate-500 dark:text-[#B4BFBA] font-medium">Loading editor...</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F4F6F9] dark:bg-[#0b1628] flex flex-col">

      {/* ── Sticky Top Action Bar ── */}
      <div className="sticky top-0 z-40 bg-white dark:bg-[#14223A] border-b border-slate-200 dark:border-white/5 shadow-sm">
        <div className="w-full px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/dashboard/magazine"
              className="flex-shrink-0 p-2 rounded-lg text-slate-500 dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-brand-600 transition-colors"
            >
              <ArrowLeft size={18} />
            </Link>
            <div className="min-w-0">
              <h1 className="text-base font-bold text-slate-900 dark:text-[#F5F7F6] truncate">
                {isEdit ? 'Edit Article' : 'New Article'}
              </h1>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                  form.status === 'published'
                    ? 'bg-green-100 text-green-700'
                    : form.status === 'archived'
                    ? 'bg-slate-200 text-slate-600'
                    : 'bg-amber-100 text-amber-700'
                }`}>
                  {form.status}
                </span>
                {form.category && (
                  <span className="text-xs text-slate-400 capitalize">{form.category.replace(/_/g, ' ')}</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Import PDF Feature */}
            <div>
              <input
                type="file"
                id="pdf-upload"
                className="hidden"
                accept="application/pdf"
                onChange={handleImportPdf}
              />
              <label
                htmlFor="pdf-upload"
                className="flex items-center gap-2 px-4 py-2 cursor-pointer rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#14223A] text-slate-700 dark:text-[#B4BFBA] text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                title="Import content from a PDF file"
              >
                <Upload size={15} /> Import PDF
              </label>
            </div>
            <button
              onClick={() => setShowPreview(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#14223A] text-slate-700 dark:text-[#B4BFBA] text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Eye size={15} /> Preview
            </button>
            <button
              onClick={handlePublishToggle}
              disabled={saving || !form.title || !form.content}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 ${
                form.status === 'published'
                  ? 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                  : 'bg-[#ECFCE6] text-[#0E9B00] border border-[#0E9B00]/30 hover:bg-green-100'
              }`}
            >
              <Zap size={14} />
              {form.status === 'published' ? 'Unpublish' : 'Publish'}
            </button>
            <button
              onClick={handleSave}
              disabled={saving || !form.title || !form.content}
              className="flex items-center gap-2 px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-bold transition-colors disabled:opacity-50 shadow-sm"
            >
              <Save size={15} /> {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>
      </div>

      {/* ── Editor Body ── */}
      <div className="flex-1 w-full flex flex-col xl:flex-row gap-0">

        {/* ── Main Editor Column ── */}
        <main className="flex-1 min-w-0 p-6 xl:p-8 space-y-5">

          {/* Title & Summary */}
          <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm overflow-hidden">
            <div className="px-6 pt-6 pb-4">
              <input
                type="text"
                required
                className="w-full bg-transparent text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] placeholder-slate-300 dark:placeholder-slate-600 focus:outline-none border-b border-slate-100 dark:border-white/5 pb-4 mb-4"
                value={form.title}
                onChange={handleTitleChange}
                placeholder="Article title..."
              />
              <textarea
                rows={2}
                className="w-full bg-transparent text-sm text-slate-500 dark:text-[#B4BFBA] placeholder-slate-300 dark:placeholder-slate-600 focus:outline-none resize-none leading-relaxed"
                value={form.summary}
                onChange={e => setForm({ ...form, summary: e.target.value })}
                placeholder="Brief summary or excerpt shown on the listing page..."
              />
            </div>
          </div>

          {/* Rich Content Editor — page view */}
          <div className="rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm overflow-hidden">
            <RichTextEditor
              value={form.content}
              onChange={(html) => setForm(prev => ({ ...prev, content: html }))}
              onImageUpload={handleContentImageUpload}
              uploadingImage={uploadingImage}
              titleValue={form.title}
              onTitleChange={(val) => setForm(prev => ({ ...prev, title: val }))}
              summaryValue={form.summary}
              onSummaryChange={(val) => setForm(prev => ({ ...prev, summary: val }))}
              isFullscreen={isFullscreen}
              setIsFullscreen={setIsFullscreen}
            />
          </div>
        </main>

        {/* ── Settings Sidebar ── */}
        <aside className="w-full xl:w-72 2xl:w-80 flex-shrink-0 p-6 xl:p-8 xl:pl-0 space-y-4">

          {/* Publishing */}
          <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm p-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Publishing</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-[#B4BFBA] mb-1.5">Status</label>
                <select
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0f1c31] border border-slate-200 dark:border-white/5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:text-[#F5F7F6] transition"
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value })}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-[#B4BFBA] mb-1.5">Category</label>
                <select
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0f1c31] border border-slate-200 dark:border-white/5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:text-[#F5F7F6] transition"
                  value={form.category}
                  onChange={handleCategoryChange}
                >
                  <option value="news">News</option>
                  <option value="market_reports">Market Reports</option>
                  <option value="buyer_guides">Buyer Guides</option>
                  <option value="investment_tips">Investment Tips</option>
                  <option value="area_insights">Area Insights</option>
                  {customCategories.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                  <option disabled>──────────</option>
                  <option value="__add_new__">+ Add New Category</option>
                </select>
              </div>
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <div className={`relative w-9 h-5 rounded-full transition-colors ${form.featured ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-700'}`}>
                  <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${form.featured ? 'left-4' : 'left-0.5'}`} />
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={form.featured}
                    onChange={e => setForm({ ...form, featured: e.target.checked })}
                  />
                </div>
                <span className="text-sm font-medium text-slate-700 dark:text-[#B4BFBA]">Featured article</span>
              </label>
            </div>
          </div>

          {/* Metadata */}
          <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm p-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Metadata</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-[#B4BFBA] mb-1.5">URL Slug</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0f1c31] border border-slate-200 dark:border-white/5 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:text-[#F5F7F6] transition"
                  value={form.slug}
                  onChange={e => setForm({ ...form, slug: e.target.value })}
                  placeholder="url-slug"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-[#B4BFBA] mb-1.5">Author Name</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0f1c31] border border-slate-200 dark:border-white/5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:text-[#F5F7F6] transition"
                  value={form.authorName}
                  onChange={e => setForm({ ...form, authorName: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Cover Image */}
          <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm p-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Cover Image</h3>
            {form.thumbnail ? (
              <div className="relative rounded-xl overflow-hidden h-36 group">
                <img src={form.thumbnail.url || form.thumbnail} alt="Cover" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <button
                    onClick={() => setForm({ ...form, thumbnail: null })}
                    className="px-3 py-1.5 bg-red-500 text-white text-xs font-bold rounded-lg"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-28 border-2 border-dashed border-slate-200 dark:border-white/10 rounded-xl cursor-pointer hover:border-brand-400 hover:bg-brand-50/50 dark:hover:bg-brand-900/10 transition-all group">
                <Image className="text-slate-300 group-hover:text-brand-400 transition-colors mb-2" size={24} />
                <span className="text-xs font-semibold text-slate-400 group-hover:text-brand-500 transition-colors">
                  {uploadingImage ? 'Uploading...' : 'Click to upload'}
                </span>
                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, 'thumbnail')} disabled={uploadingImage} />
              </label>
            )}
          </div>

          {/* Location Tags */}
          <div className="bg-white dark:bg-[#14223A] rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm p-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 flex items-center gap-1.5"><Globe size={12} /> Location Tags</h3>
            <p className="text-xs text-slate-400 mb-3">Press Enter or comma to add</p>
            {form.locationTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {form.locationTags.map(tag => (
                  <span key={tag} className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#ECFCE6] text-[#0E9B00] text-xs font-bold rounded-full border border-[#0E9B00]/20">
                    {tag}
                    <button onClick={() => handleRemoveLocationTag(tag)} className="hover:text-red-500 transition-colors"><X size={10} /></button>
                  </span>
                ))}
              </div>
            )}
            <input
              type="text"
              placeholder="e.g. Gachibowli, Kokapet"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-[#0f1c31] border border-slate-200 dark:border-white/5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/30 dark:text-[#F5F7F6]"
              value={form.locationTagInput}
              onChange={e => setForm({ ...form, locationTagInput: e.target.value })}
              onKeyDown={handleAddLocationTag}
            />
          </div>

        </aside>
      </div>


      {/* FULL SCREEN PREVIEW MODAL */}
      {showPreview && (
        <div className="fixed inset-0 z-[9999] bg-slate-100 dark:bg-[#14223A] flex flex-col overflow-hidden">
          <div className="bg-white dark:bg-[#14223A] border-b border-slate-200 dark:border-white/5 px-6 py-4 flex items-center justify-between shadow-sm z-10">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowPreview(false)}
                className="flex items-center gap-2 text-slate-500 dark:text-[#B4BFBA] hover:text-slate-800 dark:text-[#F5F7F6] transition-colors"
              >
                <ArrowLeft size={20} />
                <span className="font-medium">Back to Editor</span>
              </button>
              <div className="h-6 w-px bg-slate-200 dark:bg-slate-700"></div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-[#F5F7F6]">Magazine Preview</h2>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewZoom(z => Math.max(0.5, z - 0.2))}
                  className="w-8 h-8 rounded-full border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] flex items-center justify-center hover:border-brand-500 hover:text-brand-500 transition-colors"
                  title="Zoom Out"
                >
                  -
                </button>
                <span className="text-sm font-medium text-slate-600 dark:text-[#B4BFBA] min-w-[3ch] text-center">{Math.round(previewZoom * 100)}%</span>
                <button
                  onClick={() => setPreviewZoom(z => Math.min(2.5, z + 0.2))}
                  className="w-8 h-8 rounded-full border border-slate-200 dark:border-white/5 bg-brand-50 text-brand-600 flex items-center justify-center hover:bg-brand-500 hover:text-white transition-colors"
                  title="Zoom In"
                >
                  +
                </button>
              </div>

              <button
                onClick={() => setShowPreview(false)}
                className="p-2 hover:bg-slate-100 dark:bg-[#14223A] rounded-full text-slate-500 dark:text-[#B4BFBA] transition-colors ml-2"
                title="Close Preview"
              >
                <X size={24} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-hidden flex items-center justify-center bg-[#f8fafc] relative">

            {/* Navigation Arrows */}
            <button
              onClick={() => bookRef.current?.pageFlip()?.flipPrev()}
              className="absolute left-8 top-1/2 -translate-y-1/2 z-50 w-12 h-12 bg-white dark:bg-[#101D33] backdrop-blur-md rounded-full shadow-lg border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-700 dark:text-[#B4BFBA] hover:bg-brand-500 hover:text-white hover:border-brand-500 transition-all hover:scale-110"
            >
              <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" height="24" width="24" xmlns="http://www.w3.org/2000/svg"><polyline points="15 18 9 12 15 6"></polyline></svg>
            </button>
            <button
              onClick={() => bookRef.current?.pageFlip()?.flipNext()}
              className="absolute right-8 top-1/2 -translate-y-1/2 z-50 w-12 h-12 bg-white dark:bg-[#101D33] backdrop-blur-md rounded-full shadow-lg border border-slate-200 dark:border-white/5 flex items-center justify-center text-slate-700 dark:text-[#B4BFBA] hover:bg-brand-500 hover:text-white hover:border-brand-500 transition-all hover:scale-110"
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
                    className="magazine-flipbook bg-white dark:bg-[#14223A]"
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
                        <p className="text-slate-500 dark:text-[#B4BFBA] max-w-sm">Flip back to see the incredible 3D effect again!</p>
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
