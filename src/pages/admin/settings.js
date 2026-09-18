import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { adminAPI } from '@/services/api';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';
import toast from 'react-hot-toast';
import { FiUsers, FiShield, FiDollarSign, FiTrendingUp, FiBarChart2, FiSettings, FiFileText, FiPackage, FiLogOut, FiSave, FiGlobe, FiImage, FiDownload } from 'react-icons/fi';

export default function AdminSettings() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [seoForm, setSeoForm] = useState({ page: 'homepage', metaTitle: '', metaDescription: '', keywords: '' });
  const [bannerForm, setBannerForm] = useState({ title: '', subtitle: '', link: '', isActive: true });

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'admin')) router.push('/auth/login');
  }, [user, authLoading, router]);

  if (authLoading || !user || user.role !== 'admin') return null;

  const handleSEO = async () => {
    try {
      await adminAPI.manageSEO({ ...seoForm, keywords: seoForm.keywords.split(',').map(k => k.trim()).filter(Boolean) });
      toast.success('SEO settings updated');
    } catch (err) { toast.error('Failed to update SEO'); }
  };

  const handleBanner = async () => {
    try {
      await adminAPI.manageBanners({ banners: [bannerForm] });
      toast.success('Banner saved');
    } catch (err) { toast.error('Failed to save banner'); }
  };

  const handleExport = async (type) => {
    try {
      const response = await adminAPI.exportData({ type, format: 'csv' });
      const records = response.data?.data || [];
      
      if (!records || records.length === 0) {
        toast.error('No data found to export');
        return;
      }
      
      // Convert JSON array to CSV
      const headers = Object.keys(records[0]).filter(key => typeof records[0][key] !== 'object');
      const csvRows = [];
      csvRows.push(headers.join(',')); // Add headers
      
      for (const row of records) {
        const values = headers.map(header => {
          const val = row[header] !== null && row[header] !== undefined ? row[header] : '';
          const escaped = String(val).replace(/"/g, '""');
          return `"${escaped}"`;
        });
        csvRows.push(values.join(','));
      }
      
      const csvString = csvRows.join('\n');
      const blob = new Blob([csvString], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}_export.csv`;
      a.click();
      toast.success(`${type} data exported`);
    } catch (err) { 
      toast.error('Export failed'); 
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />

        <main className="flex-1 p-6 max-w-4xl">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-6">Platform Settings</h1>

          <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4 flex items-center gap-2"><FiGlobe /> SEO Settings</h2>
            <div className="space-y-3 max-w-lg">
              <select value={seoForm.page} onChange={(e) => setSeoForm({ ...seoForm, page: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm">
                <option value="homepage">Homepage</option><option value="properties">Properties</option><option value="projects">Projects</option><option value="vendors">Vendors</option><option value="magazine">Magazine</option><option value="auctions">Auctions</option>
              </select>
              <input value={seoForm.metaTitle} onChange={(e) => setSeoForm({ ...seoForm, metaTitle: e.target.value })} placeholder="Meta Title" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" />
              <textarea value={seoForm.metaDescription} onChange={(e) => setSeoForm({ ...seoForm, metaDescription: e.target.value })} placeholder="Meta Description" rows={3} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" />
              <input value={seoForm.keywords} onChange={(e) => setSeoForm({ ...seoForm, keywords: e.target.value })} placeholder="Keywords (comma separated)" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" />
              <button onClick={handleSEO} className="px-6 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 flex items-center gap-2"><FiSave size={14} /> Save SEO</button>
            </div>
          </div>

          <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4 flex items-center gap-2"><FiImage /> Homepage Banners</h2>
            <div className="space-y-3 max-w-lg">
              <input value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} placeholder="Banner Title" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" />
              <input value={bannerForm.subtitle} onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })} placeholder="Subtitle" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" />
              <input value={bannerForm.link} onChange={(e) => setBannerForm({ ...bannerForm, link: e.target.value })} placeholder="Link (e.g., /projects)" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" />
              <button onClick={handleBanner} className="px-6 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 flex items-center gap-2"><FiSave size={14} /> Save Banner</button>
            </div>
          </div>

          <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4 flex items-center gap-2"><FiDownload /> Data Export</h2>
            <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-4">Export platform data as CSV files.</p>
            <div className="flex flex-wrap gap-3">
              {['users', 'properties', 'leads', 'subscriptions', 'payments'].map((type) => (
                <button key={type} onClick={() => handleExport(type)} className="px-4 py-2.5 border border-slate-200 dark:border-white/5 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-2 capitalize dark:bg-[var(--rt-bg-page)]"><FiDownload size={14} /> {type}</button>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
