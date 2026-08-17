import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { vendorAuthAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import Logo from '@/components/layout/Logo';

export default function VendorSignUp() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await vendorAuthAPI.register(form);
      toast.success('Registration successful! Please login.');
      router.push('/vendor/auth/login');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-sand-50 dark:bg-[var(--background)]">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand-700 to-brand-900 text-white p-12 flex-col justify-between">
        <Link href="/" className="inline-flex" aria-label="Reality Snap home">
          <Logo size={36} textClassName="text-white" accentClassName="text-brand-200" markClassName="text-white" />
        </Link>
        <div>
          <h1 className="text-4xl font-bold mb-4">Partner with Reality Snap</h1>
          <p className="text-brand-100 text-lg">Join our network of elite service providers. Connect with homeowners and buyers looking for high-quality interiors, legal advice, and property services.</p>
        </div>
        <p className="text-brand-200 text-sm">Empowering 500+ local businesses in Hyderabad</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Link href="/" className="lg:hidden inline-flex mb-8" aria-label="Reality Snap home">
            <Logo size={36} textClassName="text-slate-900 dark:text-white" accentClassName="text-brand-500" />
          </Link>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Vendor Sign Up</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Create your business account to start receiving leads</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input name="name" value={form.name} onChange={handleChange} required placeholder="Full Name or Business Name" className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            
            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="Work Email Address" className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none" />
            </div>
            
            <div className="relative">
              <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={handleChange} required placeholder="Password (min 6 characters)" className="w-full pl-10 pr-12 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>

            <button type="submit" disabled={loading} className="w-full py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition disabled:opacity-50">
              {loading ? 'Creating Account...' : 'Create Vendor Account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6">
            Already have an account? <Link href="/vendor/auth/login" className="text-brand-600 font-medium hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
