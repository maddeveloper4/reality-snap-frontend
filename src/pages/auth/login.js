import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import { authAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import Logo from '@/components/layout/Logo';

const seededAccounts = [
  { label: 'Admin (Ready)', email: 'admin@demo.com', password: 'Admin@123', color: 'bg-red-500' },
  { label: 'Agent (Ready)', email: 'agent@demo.com', password: 'Demo@123', color: 'bg-ink-900' },
  { label: 'Builder (Ready)', email: 'builder@demo.com', password: 'Demo@123', color: 'bg-gold-600' },
  { label: 'Vendor (Ready)', email: 'vendor@demo.com', password: 'Demo@123', color: 'bg-brand-700' },
  { label: 'Owner (Ready)', email: 'owner@demo.com', password: 'Demo@123', color: 'bg-slate-700' },
  { label: 'Buyer (Ready)', email: 'buyer@demo.com', password: 'Demo@123', color: 'bg-brand-500' }
];

const demoAccounts = [
  // Admin
  { label: 'Admin', email: 'admin@mailinator.com', password: 'Admin@123', color: 'bg-red-500' },
  // Agents
  { label: 'Agent (Lead)', email: 'agent@mailinator.com', password: 'Demo@123', color: 'bg-ink-900' },
  { label: 'Agent (Luxury)', email: 'natasha.mehta@mailinator.com', password: 'Demo@123', color: 'bg-ink-700' },
  { label: 'Agent (Commercial)', email: 'priya.sundaram@mailinator.com', password: 'Demo@123', color: 'bg-ink-800' },
  // Builders
  { label: 'Builder (Prestige)', email: 'builder@mailinator.com', password: 'Demo@123', color: 'bg-gold-600' },
  { label: 'Builder (DLF Luxury)', email: 'dlf.sales@mailinator.com', password: 'Demo@123', color: 'bg-gold-700' },
  { label: 'Builder (Sobha)', email: 'sobha.projects@mailinator.com', password: 'Demo@123', color: 'bg-gold-500' },
  // Vendors
  { label: 'Vendor (Turnkey)', email: 'vendor@mailinator.com', password: 'Demo@123', color: 'bg-brand-700' },
  { label: 'Vendor (Legal)', email: 'legal@mailinator.com', password: 'Demo@123', color: 'bg-brand-800' },
  { label: 'Vendor (Architect)', email: 'contact.metaphor@mailinator.com', password: 'Demo@123', color: 'bg-brand-600' },
  // Owners
  { label: 'Owner (Sale)', email: 'owner@mailinator.com', password: 'Demo@123', color: 'bg-slate-700' },
  { label: 'Owner (Rental)', email: 'meenakshi.iyer@mailinator.com', password: 'Demo@123', color: 'bg-slate-600' },
  // Buyers
  { label: 'Buyer (Primary)', email: 'buyer@mailinator.com', password: 'Demo@123', color: 'bg-brand-500' },
  { label: 'Buyer (Resident)', email: 'ananya.rao@mailinator.com', password: 'Demo@123', color: 'bg-brand-400' },
  { label: 'Buyer (Commercial)', email: 'sneha.kapoor@mailinator.com', password: 'Demo@123', color: 'bg-brand-300' },
  { label: 'Buyer (HNW)', email: 'rohan.chawla@mailinator.com', password: 'Demo@123', color: 'bg-brand-600' }
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(email, password);
      toast.success('Login successful!');
      if (['admin', 'moderator', 'content_manager'].includes(data.user.role)) {
        router.push(router.query.redirect || '/admin');
      } else if (data.user.role === 'buyer') {
        router.push(router.query.redirect || '/properties?listingType=sale');
      } else {
        router.push(router.query.redirect || '/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setLoading(true);
    try {
      const data = await login(demoEmail, demoPassword);
      toast.success('Demo login successful!');
      if (['admin', 'moderator', 'content_manager'].includes(data.user.role)) {
        router.push('/admin');
      } else if (data.user.role === 'buyer') {
        router.push('/properties?listingType=sale');
      } else {
        router.push('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Demo login failed. Please run the seed script first.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    try {
      const res = await authAPI.googleAuth({ token: credentialResponse.credential });
      const data = res.data.data;
      
      localStorage.setItem('token', data.accessToken);
      if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
      
      toast.success('Google Login successful!');
      window.location.href = router.query.redirect || (data.user.role === 'buyer' ? '/properties?listingType=sale' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Google Login failed');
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
          <h1 className="text-4xl font-bold mb-4">Welcome Back!</h1>
          <p className="text-brand-200 text-lg">Access your dashboard, manage listings, track leads, and explore AI-powered property insights.</p>
        </div>
        <p className="text-brand-300 text-sm">Hyderabad&apos;s smartest real estate marketplace</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Link href="/" className="lg:hidden inline-flex mb-8" aria-label="Reality Snap home">
            <Logo size={36} textClassName="text-slate-900 dark:text-white" accentClassName="text-brand-500" />
          </Link>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Sign In</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-8">Enter your credentials to access your account</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="your@email.com" className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Your password" className="w-full pl-10 pr-12 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <input type="checkbox" className="rounded border-slate-300" /> Remember me
              </label>
              <Link href="/auth/forgot-password" className="text-sm text-brand-600 hover:underline">Forgot password?</Link>
            </div>

            <button type="submit" disabled={loading} className="w-full py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition disabled:opacity-50">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6 mb-6">
            Don&apos;t have an account? <Link href="/auth/register" className="text-brand-600 font-medium hover:underline">Sign Up</Link>
          </p>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"></div>
            <span className="text-sm text-slate-400">or continue with</span>
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"></div>
          </div>

          <div className="flex justify-center mb-8">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => toast.error('Google Login Failed')}
              useOneTap
            />
          </div>

          <div className="mt-8 max-w-4xl mx-auto">
            <p className="text-center text-sm text-slate-500 dark:text-slate-400 mb-6">Quick Demo Login</p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
              
              {/* Left Side: Seeded Accounts */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 flex items-center justify-between">
                  <span>Ready to Use (Seeded)</span>
                  <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Works Now</span>
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {seededAccounts.map((demo) => (
                    <button key={demo.label} onClick={() => handleDemoLogin(demo.email, demo.password)} className={`${demo.color} text-white p-2.5 rounded-lg text-xs hover:opacity-90 transition flex flex-col items-center justify-center text-center shadow-md border border-white/20 relative overflow-hidden group`}>
                      <span className="font-bold truncate w-full">{demo.label}</span>
                      <span className="text-[10px] font-medium opacity-90 mt-1 truncate w-full">{demo.email}</span>
                      <span className="text-[10px] font-normal opacity-75 truncate w-full">Pwd: {demo.password}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Side: Mailinator Accounts */}
              <div>
                <p className="text-sm font-semibold text-slate-500 mb-4">Unseeded Variations</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 opacity-70">
                  {demoAccounts.map((demo) => (
                    <button key={demo.label} onClick={() => handleDemoLogin(demo.email, demo.password)} className={`${demo.color} text-white p-2 rounded-md text-[10px] hover:opacity-100 transition flex flex-col items-center justify-center text-center`}>
                      <span className="font-bold truncate w-full">{demo.label}</span>
                      <span className="text-[9px] opacity-80 mt-0.5 truncate w-full">{demo.email}</span>
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
