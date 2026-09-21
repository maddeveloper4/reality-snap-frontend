import { Lock, Bell, Trash2, MapPin, Plus, Phone, CheckCircle, Edit2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { authAPI, notificationAPI, userAPI } from '@/services/api';
import toast from 'react-hot-toast';
import PhoneInput from '@/components/common/PhoneInput';

export default function DashboardSettings() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [preferences, setPreferences] = useState(null);
  const [prefLoading, setPrefLoading] = useState(true);
  const [addresses, setAddresses] = useState([]);
  const [addressForm, setAddressForm] = useState({ label: '', street: '', city: '', state: '', zip: '', isDefault: false });
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addrLoading, setAddrLoading] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  // Phone OTP state
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/auth/login');
      return;
    }
    const fetchPrefs = async () => {
      try {
        const { data } = await notificationAPI.getPreferences();
        setPreferences(data.data);
      } catch (err) {
        console.error('Failed to load preferences', err);
      } finally {
        setPrefLoading(false);
      }
    };
    const fetchAddresses = async () => {
      try {
        const { data } = await userAPI.getAddresses();
        setAddresses(data.data || []);
      } catch (err) {
        console.warn('Failed to load addresses', err);
      }
    };
    fetchPrefs();
    fetchAddresses();
  }, [user, router]);

  if (!user) return null;

  const handlePasswordChange = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await authAPI.changePassword({ currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword });
      toast.success('Password changed successfully');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to change password');
    } finally { setLoading(false); }
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Are you absolutely sure? This will permanently delete your account and all associated data. This action CANNOT be undone.'
    );
    if (!confirmed) return;
    const doubleConfirm = window.confirm('Last warning: click OK to permanently delete your account.');
    if (!doubleConfirm) return;
    try {
      setDeletingAccount(true);
      await userAPI.deleteMe();
      toast.success('Your account has been deleted.');
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      router.push('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete account');
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleSavePreferences = async () => {
    try {
      await notificationAPI.updatePreferences({
        channels: preferences.channels,
        categories: preferences.categories,
        frequency: preferences.frequency
      });
      toast.success('Notification preferences updated');
    } catch (err) {
      toast.error('Failed to update preferences');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddrLoading(true);
    try {
      if (editingAddressId) {
        await userAPI.deleteAddress(editingAddressId);
        setAddresses(prev => prev.filter(a => a._id !== editingAddressId));
      }
      const { data } = await userAPI.addAddress(addressForm);
      setAddresses(prev => [...prev, data.data]);
      toast.success(editingAddressId ? 'Address updated successfully' : 'Address added successfully');
      setAddressForm({ label: '', street: '', city: '', state: '', zip: '', isDefault: false });
      setShowAddressForm(false);
      setEditingAddressId(null);
    } catch (err) {
      toast.error('Failed to save address');
    } finally {
      setAddrLoading(false);
    }
  };

  const handleEditAddress = (addr) => {
    setAddressForm({
      label: addr.label || '',
      street: addr.street || '',
      city: addr.city || '',
      state: addr.state || '',
      zip: addr.zip || '',
      isDefault: addr.isDefault || false
    });
    setEditingAddressId(addr._id);
    setShowAddressForm(true);
  };

  const handleDeleteAddress = async (id) => {
    if (!confirm('Delete this address?')) return;
    try {
      await userAPI.deleteAddress(id);
      setAddresses(addresses.filter(a => a._id !== id));
      toast.success('Address deleted');
    } catch (err) {
      toast.error('Failed to delete address');
    }
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!phone.trim()) return toast.error('Enter a valid phone number');
    setPhoneLoading(true);
    try {
      await authAPI.sendPhoneOTP({ phone });
      setOtpSent(true);
      toast.success('OTP sent to ' + phone);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setPhoneLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!otp.trim()) return toast.error('Enter the OTP');
    setPhoneLoading(true);
    try {
      await authAPI.verifyPhone({ phone, otp });
      setPhoneVerified(true);
      toast.success('Phone number verified successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP. Please try again.');
    } finally {
      setPhoneLoading(false);
    }
  };

  const settingsContent = (
    <>
      <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4 flex items-center gap-2"><Lock /> Change Password</h2>
        <div className="space-y-3 max-w-md">
          <div>
            <label className="block text-sm text-slate-600 dark:text-[#B4BFBA] mb-1">Current Password <span className="text-red-500">*</span></label>
            <input type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} required className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" />
          </div>
          <div>
            <label className="block text-sm text-slate-600 dark:text-[#B4BFBA] mb-1">New Password <span className="text-red-500">*</span></label>
            <input type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} required minLength={6} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" />
          </div>
          <div>
            <label className="block text-sm text-slate-600 dark:text-[#B4BFBA] mb-1">Confirm New Password <span className="text-red-500">*</span></label>
            <input type="password" value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} required minLength={6} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm" />
          </div>
          <button onClick={handlePasswordChange} disabled={loading} className="px-6 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 disabled:opacity-50">{loading ? 'Saving...' : 'Update Password'}</button>
        </div>
      </div>

      <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-4 flex items-center gap-2"><Bell className="text-brand-600" /> Notification Preferences</h2>
        {prefLoading ? (
          <div className="animate-pulse flex flex-col gap-4">
            <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
            <div className="h-20 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
          </div>
        ) : preferences ? (
          <div className="space-y-6 max-w-2xl">
            {/* Delivery Channels */}
            <div>
              <h3 className="text-sm font-bold text-slate-700 dark:text-[#B4BFBA] mb-3">Delivery Channels</h3>
              <div className="flex flex-wrap gap-4">
                {Object.entries(preferences.channels).filter(([key]) => key.toLowerCase() !== 'whatsapp').map(([key, value]) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={value} onChange={(e) => setPreferences({ ...preferences, channels: { ...preferences.channels, [key]: e.target.checked } })} className="rounded text-brand-600 focus:ring-brand-500 w-4 h-4" />
                    <span className="text-sm text-slate-600 dark:text-[#B4BFBA] capitalize">{key}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Notification Categories */}
            <div>
              <h3 className="text-sm font-bold text-slate-700 dark:text-[#B4BFBA] mb-3">Alert Categories</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(preferences.categories).map(([key, value]) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={value} onChange={(e) => setPreferences({ ...preferences, categories: { ...preferences.categories, [key]: e.target.checked } })} className="rounded text-brand-600 focus:ring-brand-500 w-4 h-4" />
                    <span className="text-sm text-slate-600 dark:text-[#B4BFBA] capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Frequency */}
            <div>
              <h3 className="text-sm font-bold text-slate-700 dark:text-[#B4BFBA] mb-3">Digest Frequency</h3>
              <select value={preferences.frequency} onChange={(e) => setPreferences({ ...preferences, frequency: e.target.value })} className="w-full sm:w-64 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#14223A] text-sm focus:outline-none focus:border-brand-500">
                <option value="instant">Instant Alerts</option>
                <option value="daily">Daily Digest</option>
                <option value="weekly">Weekly Digest</option>
                <option value="muted">Muted (Do Not Disturb)</option>
              </select>
            </div>

            <div className="pt-2">
              <button onClick={handleSavePreferences} className="px-6 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">Save Preferences</button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Unable to load preferences.</p>
        )}
      </div>

      <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] flex items-center gap-2">
            <MapPin className="text-brand-600" /> Address Book
          </h2>
          <button
            onClick={() => {
              setAddressForm({ label: '', street: '', city: '', state: '', zip: '', isDefault: false });
              setEditingAddressId(null);
              setShowAddressForm(!showAddressForm);
            }}
            className="text-sm font-medium text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            <Plus /> Add New
          </button>
        </div>

        {showAddressForm && (
          <form onSubmit={handleAddAddress} className="mb-6 bg-slate-50 dark:bg-[#14223A] p-4 rounded-xl border border-slate-200 dark:border-white/5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-600 dark:text-[#B4BFBA] mb-1">Label (e.g. Home, Office)</label>
                <input required type="text" value={addressForm.label} onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#14223A] text-sm" />
              </div>
              <div>
                <label className="block text-sm text-slate-600 dark:text-[#B4BFBA] mb-1">Street Address</label>
                <input required type="text" value={addressForm.street} onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#14223A] text-sm" />
              </div>
              <div>
                <label className="block text-sm text-slate-600 dark:text-[#B4BFBA] mb-1">City</label>
                <input required type="text" value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#14223A] text-sm" />
              </div>
              <div>
                <label className="block text-sm text-slate-600 dark:text-[#B4BFBA] mb-1">State / Province</label>
                <input required type="text" value={addressForm.state} onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#14223A] text-sm" />
              </div>
              <div>
                <label className="block text-sm text-slate-600 dark:text-[#B4BFBA] mb-1">Zip / Postal Code</label>
                <input required type="text" value={addressForm.zip} onChange={(e) => setAddressForm({ ...addressForm, zip: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#14223A] text-sm" />
              </div>
              <div className="flex items-center mt-6">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={addressForm.isDefault} onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })} className="rounded text-brand-600" />
                  <span className="text-sm text-slate-600 dark:text-[#B4BFBA]">Set as default</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => { setShowAddressForm(false); setEditingAddressId(null); }} className="px-4 py-2 text-sm text-slate-600 dark:text-[#B4BFBA] hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg">Cancel</button>
              <button type="submit" disabled={addrLoading} className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 disabled:opacity-50">
                {editingAddressId ? 'Update Address' : 'Save Address'}
              </button>
            </div>
          </form>
        )}

        {addresses.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">No addresses saved yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div key={addr._id} className="p-4 rounded-xl border border-slate-200 dark:border-white/5 relative group">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-slate-800 dark:text-[#F5F7F6] flex items-center gap-2">
                    {addr.label}
                    {addr.isDefault && <span className="text-[10px] bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full">Default</span>}
                  </h3>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEditAddress(addr)} className="text-slate-400 hover:text-brand-500" title="Edit">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => handleDeleteAddress(addr._id)} className="text-slate-400 hover:text-red-500" title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-600 dark:text-[#B4BFBA]">{addr.street}</p>
                <p className="text-sm text-slate-600 dark:text-[#B4BFBA]">{addr.city}, {addr.state} {addr.zip}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-1 flex items-center gap-2"><Phone className="text-brand-600" /> Phone Verification</h2>
        <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-4">Verify your phone number to secure your account and receive important alerts.</p>
        {phoneVerified ? (
          <div className="flex items-center gap-2 text-green-600 font-medium">
            <CheckCircle /> Phone number verified!
          </div>
        ) : (
          <div className="space-y-3 max-w-sm">
            <form onSubmit={otpSent ? handleVerifyOTP : handleSendOTP}>
              <div className="flex gap-2 mb-3">
                <PhoneInput
                  value={phone}
                  onChange={setPhone}
                  disabled={otpSent}
                  className="flex-1 [&_.PhoneInputInput]:px-3 [&_.PhoneInputInput]:py-2.5 [&_.PhoneInputInput]:rounded-lg [&_.PhoneInputInput]:border [&_.PhoneInputInput]:border-slate-200 dark:[&_.PhoneInputInput]:border-white/5 [&_.PhoneInputInput]:bg-white dark:[&_.PhoneInputInput]:bg-[#14223A] [&_.PhoneInputInput]:text-sm"
                />
                {!otpSent && (
                  <button type="submit" disabled={phoneLoading} className="px-4 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 disabled:opacity-50 whitespace-nowrap">
                    {phoneLoading ? 'Sending...' : 'Send OTP'}
                  </button>
                )}
              </div>
              {otpSent && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                    value={otp}
                    onChange={e => setOtp(e.target.value)}
                    className="flex-1 px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm tracking-widest"
                  />
                  <button type="submit" disabled={phoneLoading} className="px-4 py-2.5 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50">
                    {phoneLoading ? 'Verifying...' : 'Verify'}
                  </button>
                </div>
              )}
              {otpSent && (
                <button type="button" onClick={() => { setOtpSent(false); setOtp(''); }} className="text-xs text-brand-600 hover:underline mt-1">
                  Change number / Resend OTP
                </button>
              )}
            </form>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-[#14223A] rounded-xl border border-red-200 dark:border-red-800 p-6">
        <h2 className="text-lg font-semibold text-red-600 mb-2 flex items-center gap-2"><Trash2 /> Danger Zone</h2>
        <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-4">Once you delete your account, there is no going back. Please be certain.</p>
        <button
          onClick={handleDeleteAccount}
          disabled={deletingAccount}
          className="px-6 py-2.5 border border-red-300 bg-red-50 text-red-600 rounded-lg text-sm font-bold hover:bg-red-100 dark:hover:bg-red-900/10 transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {deletingAccount ? (
            <><span className="w-4 h-4 border-2 border-red-400/30 border-t-red-500 rounded-full animate-spin" /> Deleting...</>
          ) : (
            <><Trash2 size={14} /> Delete My Account</>
          )}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">

        <main className="flex-1 max-w-3xl">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-6">Settings</h1>
          {settingsContent}
        </main>
      </div>
    </div>
  );
}
