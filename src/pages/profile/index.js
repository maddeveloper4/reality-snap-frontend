import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { authAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiPhone, FiSave, FiShield, FiGlobe } from 'react-icons/fi';

export default function ProfilePage() {
  const { user, updateUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [prefs, setPrefs] = useState(user?.preferences || { language: 'en', theme: 'system', notifications: true });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', phone: user.phone || '' });
      setPrefs(user.preferences || { language: 'en', theme: 'system', notifications: true });
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth/login');
  }, [user, authLoading, router]);

  if (authLoading) return <div className="p-8 text-center text-slate-500 dark:text-slate-400">Loading profile...</div>;
  if (!user) return null;

  const handleSave = async () => {
    setLoading(true);
    try {
      await authAPI.updateProfile({ ...form, preferences: prefs });
      updateUser({ ...form, preferences: prefs });
      toast.success('Profile updated!');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">My Profile</h1>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-brand-600 text-white flex items-center justify-center text-2xl font-bold">{(user.name || user.email || '?')[0].toUpperCase()}</div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{user.name || 'Profile Name Not Set'}</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email || 'No email provided'} | <span className="capitalize">{user.role || 'User'}</span></p>
          </div>
        </div>

        <div className="space-y-4">
          <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" /></div>
          <div><label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" /></div>
        </div>
      </div>

      {/* Preferences */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><FiGlobe /> Preferences</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div><label className="block text-sm text-slate-600 dark:text-slate-400 mb-1">Language</label><select value={prefs.language} onChange={(e) => setPrefs({ ...prefs, language: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"><option value="en">English</option><option value="te">Telugu</option></select></div>
          <div><label className="block text-sm text-slate-600 dark:text-slate-400 mb-1">Theme</label><select value={prefs.theme} onChange={(e) => setPrefs({ ...prefs, theme: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><FiShield /> Notification Preferences</h3>
        <div className="space-y-3">
            <label className="flex items-center justify-between">
              <span className="text-sm text-slate-700 dark:text-slate-300">Enable Notifications</span>
              <input type="checkbox" checked={!!prefs.notifications} onChange={(e) => setPrefs({ ...prefs, notifications: e.target.checked })} className="rounded" />
            </label>
        </div>
      </div>

      <button onClick={handleSave} disabled={loading} className="flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 disabled:opacity-50">
        <FiSave size={16} /> {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
}
