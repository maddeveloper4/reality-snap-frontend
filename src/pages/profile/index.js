import { User, Mail, Phone, Save, Shield, Globe, Copy } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { authAPI, uploadAPI } from '@/services/api';
import toast from 'react-hot-toast';
import PhoneInput from '@/components/common/PhoneInput';

export default function ProfilePage() {
  const { user, updateUser, loading: authLoading } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', bio: user?.bio || '', city: user?.city || '' });
  const [prefs, setPrefs] = useState(user?.preferences || { language: 'en', theme: 'system', notifications: true });
  const [loading, setLoading] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', phone: user.phone || '', avatar: user.avatar || '', bio: user.bio || '', city: user.city || '' });
      setPrefs(user.preferences || { language: 'en', theme: 'system', notifications: true });
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth/login');
  }, [user, authLoading, router]);

  if (authLoading) return <div className="p-8 text-center text-slate-500 dark:text-[#B4BFBA]">Loading profile...</div>;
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

  const displayId = user?.customId || user?.vendorId || user?.builderId || user?.agentId || user?.ownerId || null;

  const handleCopyId = () => {
    if (displayId) {
      navigator.clipboard.writeText(displayId);
      toast.success('Account ID copied to clipboard');
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadingAvatar(true);
      const formData = new FormData();
      formData.append('image', file);
      const res = await uploadAPI.uploadProfileImage(formData);
      const newAvatarUrl = res.data?.data?.url || res.data?.url || res.data?.fileUrl;

      if (newAvatarUrl) {
        setForm((prev) => ({ ...prev, avatar: newAvatarUrl }));
        await authAPI.updateProfile({ ...form, avatar: newAvatarUrl, preferences: prefs });
        updateUser({ ...form, avatar: newAvatarUrl, preferences: prefs });
        toast.success('Profile picture updated!');
      } else {
        throw new Error('No URL returned');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to upload picture');
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-6">My Profile</h1>

      <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="relative w-16 h-16 rounded-full bg-brand-600 text-white flex items-center justify-center text-2xl font-bold overflow-hidden group">
            {form.avatar ? (
              <img src={form.avatar} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              (user.name || user.email || '?')[0].toUpperCase()
            )}
            <label className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
              <span className="text-white text-[10px] font-medium uppercase mt-1">{uploadingAvatar ? '...' : 'Upload'}</span>
              <input type="file" className="hidden" accept="image/*" onChange={handleAvatarChange} disabled={uploadingAvatar} />
            </label>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
              {user.name || 'Profile Name Not Set'}
              {displayId && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand-100 text-brand-700 font-bold tracking-wider">{displayId}</span>
              )}
            </h2>
            <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">{user.email || 'No email provided'} | <span className="capitalize">{user.role || 'User'}</span></p>
          </div>
        </div>

        <div className="space-y-4">
          {displayId && (
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Account ID</label>
              <div className="relative">
                <input value={displayId} readOnly className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#0B1727] text-sm text-slate-500 font-mono focus:outline-none cursor-default pr-10" />
                <button type="button" onClick={handleCopyId} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-brand-600 dark:hover:text-brand-400 transition-colors" title="Copy Account ID">
                  <Copy size={16} />
                </button>
              </div>
            </div>
          )}
          <div><label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Full Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" /></div>
          <div><label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Phone</label><PhoneInput value={form.phone} onChange={(value) => setForm({ ...form, phone: value })} className="[&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:px-3 [&_.PhoneInputInput]:py-2.5 [&_.PhoneInputInput]:rounded-lg [&_.PhoneInputInput]:border [&_.PhoneInputInput]:border-slate-200 dark:[&_.PhoneInputInput]:border-white/5 [&_.PhoneInputInput]:bg-white dark:[&_.PhoneInputInput]:bg-[#14223A] [&_.PhoneInputInput]:text-sm" /></div>
          <div><label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">City</label><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="e.g. Hyderabad" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" /></div>
          <div><label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Bio</label><textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} placeholder="Tell us a bit about yourself..." className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" /></div>
        </div>
      </div>

      {/* Preferences */}
      <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
        <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4 flex items-center gap-2"><Globe /> Preferences</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div><label className="block text-sm text-slate-600 dark:text-[#B4BFBA] mb-1">Theme</label><select value={prefs.theme} onChange={(e) => setPrefs({ ...prefs, theme: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm"><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
        <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4 flex items-center gap-2"><Shield /> Notification Preferences</h3>
        <div className="space-y-3">
            <label className="flex items-center justify-between">
              <span className="text-sm text-slate-700 dark:text-[#B4BFBA]">Enable Notifications</span>
              <input type="checkbox" checked={!!prefs.notifications} onChange={(e) => setPrefs({ ...prefs, notifications: e.target.checked })} className="rounded" />
            </label>
        </div>
      </div>

      <button onClick={handleSave} disabled={loading} className="flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 disabled:opacity-50">
        <Save size={16} /> {loading ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  );
}
