import { Mail, Lock, Eye, EyeOff, Phone } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import { authAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { loginSchema } from '@/validation/auth.schema';
import { validatePayload } from '@/validation/validate';

import Logo from '@/components/layout/Logo';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  // Role selection state
  const [selectedRole, setSelectedRole] = useState('buyer');

  // Email/ID state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);

  const ROLES = [
    { id: 'buyer', label: 'Buyer' },
    { id: 'agent', label: 'Agent' },
    { id: 'owner', label: 'Owner' },
    { id: 'builder', label: 'Builder' },
    { id: 'vendor', label: 'Vendor' },
    { id: 'admin', label: 'Admin' },
  ];

  const getSafeRedirect = () => {
    let redirect = router.query.redirect;
    if (Array.isArray(redirect)) redirect = redirect[0];
    if (redirect && typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')) {
      return redirect;
    }
    return null;
  };

  const routeUser = (role) => {
    const redirectUrl = getSafeRedirect();
    if (redirectUrl) {
      router.push(redirectUrl);
      return;
    }
    if (['admin', 'moderator', 'content_manager'].includes(role)) {
      router.push('/admin');
    } else if (role === 'buyer') {
      router.push('/properties?listingType=sale');
    } else {
      router.push('/dashboard');
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    const validation = validatePayload(loginSchema, { email, password });
    if (!validation.success) return;

    setLoading(true);

    try {
      const isVendor = selectedRole === 'vendor';
      const data = await login(email, password, isVendor);

      const userRole = data?.user?.role || data?.role;
      // If user logs in with a specific role selected and role differs, alert them
      if (selectedRole && userRole && selectedRole !== 'admin' && userRole !== selectedRole) {
        if (!(['admin', 'moderator', 'content_manager'].includes(userRole) && selectedRole === 'admin')) {
          console.warn(`Account registered as ${userRole}, selected role was ${selectedRole}`);
        }
      }

      toast.success('Login successful!');
      routeUser(userRole || selectedRole);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);

    try {
      const res = await authAPI.googleAuth({
        credential: credentialResponse.credential
      });

      const data = res.data.data;

      localStorage.setItem('token', data.accessToken);

      if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
      }

      toast.success('Google Login successful!');

      const redirectUrl = getSafeRedirect();
      window.location.href =
        redirectUrl ||
        (data.user.role === 'buyer'
          ? '/properties?listingType=sale'
          : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Google Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-sand-50 dark:bg-[var(--background)]">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand-700 to-brand-900 text-white p-12 flex-col justify-between">
        <Link href="/" className="inline-flex" aria-label="Realto home">
          <Logo height={36} />
        </Link>

        <div>
          <h1 className="text-4xl font-bold mb-4 text-white">
            Welcome Back!
          </h1>

          <p className="text-brand-200 text-lg">
            Access your dashboard, manage listings, track leads, and explore
            AI-powered property insights.
          </p>
        </div>

        <p className="text-brand-300 text-sm">
          Hyderabad&apos;s smartest real estate marketplace
        </p>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
        <div className="w-full max-w-md">
          <Link
            href="/"
            className="lg:hidden inline-flex mb-8"
            aria-label="Realto home"
          >
            <Logo height={36} />
          </Link>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-2">
            Sign In
          </h2>

          <p className="text-slate-500 dark:text-[#B4BFBA] mb-6">
            Enter your credentials to access your account
          </p>

          {/* Role selector */}
          <div className="mb-5">
            <label className="block text-xs font-semibold text-slate-500 dark:text-[#B4BFBA] uppercase tracking-wider mb-2">
              Select Role
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              {ROLES.map((r) => {
                const isSelected = selectedRole === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRole(r.id)}
                    className={`py-2 text-xs font-bold rounded-lg transition-all ${
                      isSelected
                        ? 'bg-white dark:bg-[#14223A] text-brand-600 dark:text-[#22c55e] shadow-sm'
                        : 'text-slate-600 dark:text-[#B4BFBA] hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                Email or {ROLES.find(r => r.id === selectedRole)?.label || ''} ID <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                <input
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="your@email.com or ID"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-[#F5F7F6] focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">
                Password <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />

                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Your password"
                  className="w-full pl-10 pr-12 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-[#F5F7F6] focus:ring-2 focus:ring-brand-500 outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-[#B4BFBA]"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-[#B4BFBA]">
                <input
                  type="checkbox"
                  className="rounded border-slate-300 dark:border-white/5"
                />
                Remember me
              </label>

              <Link
                href="/auth/forgot-password"
                className="text-sm text-brand-600 hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition disabled:opacity-50"
            >
              {loading ? 'Signing in...' : `Sign In as ${ROLES.find(r => r.id === selectedRole)?.label || 'User'}`}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-[#B4BFBA] mt-6 mb-6">
            Don&apos;t have an account?{' '}
            <Link
              href={
                getSafeRedirect()
                  ? `/auth/register?redirect=${encodeURIComponent(getSafeRedirect())}`
                  : '/auth/register'
              }
              className="text-brand-600 font-medium hover:underline"
            >
              Sign Up
            </Link>
          </p>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"></div>

            <span className="text-sm text-slate-400">
              or continue with
            </span>

            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"></div>
          </div>

          <div className="flex justify-center mb-8">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => toast.error('Google Login Failed')}
              useOneTap
            />
          </div>
        </div>
      </div>
    </div>
  );
}
