import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import { authAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiEye, FiEyeOff, FiPhone, FiCheckCircle } from 'react-icons/fi';
import Logo from '@/components/layout/Logo';

const seededAccounts = [
  { label: 'Admin (Ready)', email: 'admin@mailinator.com', password: 'Admin@123', color: 'bg-red-500' },
  { label: 'Agent (Ready)', email: 'agent@mailinator.com', password: 'Demo@123', color: 'bg-ink-900' },
  { label: 'Builder (Ready)', email: 'builder@mailinator.com', password: 'Demo@123', color: 'bg-gold-600' },
  { label: 'Vendor (Ready)', email: 'vendor@mailinator.com', password: 'Demo@123', color: 'bg-brand-700' },
  { label: 'Owner (Ready)', email: 'owner@mailinator.com', password: 'Demo@123', color: 'bg-slate-700' },
  { label: 'Buyer (Ready)', email: 'buyer@mailinator.com', password: 'Demo@123', color: 'bg-brand-500' }
];

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  
  const [loginMethod, setLoginMethod] = useState('email'); // 'email' | 'mobile'
  
  // Email state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Mobile state
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [loading, setLoading] = useState(false);

  const routeUser = (role) => {
    if (['admin', 'moderator', 'content_manager'].includes(role)) {
      router.push(router.query.redirect || '/admin');
    } else if (role === 'buyer') {
      router.push(router.query.redirect || '/properties?listingType=sale');
    } else {
      router.push(router.query.redirect || '/dashboard');
    }
  };

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(email, password);
      toast.success('Login successful!');
      routeUser(data.user.role);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async () => {
    if (!phone || phone.length < 10) return toast.error('Please enter a valid phone number');
    setLoading(true);
    try {
      await authAPI.requestOtp({ phone });
      setOtpSent(true);
      toast.success('OTP sent successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.length < 4) return toast.error('Please enter a valid OTP');
    setLoading(true);
    try {
      const res = await authAPI.verifyOtp({ phone, otp });
      const data = res.data.data;
      localStorage.setItem('token', data.accessToken);
      if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);
      toast.success('Mobile Login successful!');
      window.location.href = router.query.redirect || (data.user.role === 'buyer' ? '/properties?listingType=sale' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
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
      routeUser(data.user.role);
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
        <Link href="/" className="inline-flex" aria-label="Realto home">
          <Logo size={36} textClassName="text-white" accentClassName="text-brand-200" markClassName="text-white" />
        </Link>
        <div>
          <h1 className="text-4xl font-bold mb-4 text-white">Welcome Back!</h1>
          <p className="text-brand-200 text-lg">Access your dashboard, manage listings, track leads, and explore AI-powered property insights.</p>
        </div>
        <p className="text-brand-300 text-sm">Hyderabad&apos;s smartest real estate marketplace</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 overflow-y-auto">
        <div className="w-full max-w-md">
          <Link href="/" className="lg:hidden inline-flex mb-8" aria-label="Realto home">
            <Logo size={36} textClassName="text-slate-900 dark:text-white" accentClassName="text-brand-500" />
          </Link>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Sign In</h2>
          <p className="text-slate-500 dark:text-slate-400 mb-6">Enter your credentials to access your account</p>

          <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6">
            <button onClick={() => setLoginMethod('email')} className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${loginMethod === 'email' ? 'bg-white dark:bg-slate-700 shadow text-brand-600 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'}`}>Email</button>
            <button onClick={() => setLoginMethod('mobile')} className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-colors ${loginMethod === 'mobile' ? 'bg-white dark:bg-slate-700 shadow text-brand-600 dark:text-white' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'}`}>Mobile OTP</button>
          </div>

          {loginMethod === 'email' ? (
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email <span className="text-red-500">*</span></label>
                <div className="relative">
                  <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="your@email.com" className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password <span className="text-red-500">*</span></label>
                <div className="relative">
                  <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Your password" className="w-full pl-10 pr-12 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:text-slate-400">
                    {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <input type="checkbox" className="rounded border-slate-300 dark:border-slate-700" /> Remember me
                </label>
                <Link href="/auth/forgot-password" className="text-sm text-brand-600 hover:underline">Forgot password?</Link>
              </div>

              <button type="submit" disabled={loading} className="w-full py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition disabled:opacity-50">
                {loading ? 'Signing in...' : 'Sign In with Email'}
              </button>
            </form>
          ) : (
            <form onSubmit={otpSent ? handleVerifyOtp : (e) => { e.preventDefault(); handleSendOtp(); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Mobile Number <span className="text-red-500">*</span></label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">+91</span>
                  <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} required disabled={otpSent} placeholder="9876543210" maxLength={10} className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none disabled:opacity-50 disabled:bg-slate-50" />
                </div>
              </div>

              {otpSent && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Enter OTP <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="text" value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))} required placeholder="6-digit OTP" maxLength={6} className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none text-center tracking-widest text-lg font-bold" />
                  </div>
                  <div className="text-right mt-1">
                    <button type="button" onClick={handleSendOtp} className="text-xs text-brand-600 font-medium hover:underline">Resend OTP</button>
                  </div>
                </div>
              )}

              <button type="submit" disabled={loading} className="w-full py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition disabled:opacity-50">
                {loading ? 'Processing...' : otpSent ? 'Verify & Sign In' : 'Send OTP'}
              </button>
            </form>
          )}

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
            <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-100 dark:border-slate-800">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4 flex items-center justify-between">
                <span>Ready to Use (Seeded)</span>
                <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Works Now</span>
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {seededAccounts.map((demo) => (
                  <button key={demo.label} onClick={() => handleDemoLogin(demo.email, demo.password)} className={`${demo.color} text-white p-3 rounded-lg text-xs hover:opacity-90 transition flex flex-col items-center justify-center text-center shadow-md border border-white/20 relative overflow-hidden group`}>
                    <span className="font-bold truncate w-full mb-1">{demo.label}</span>
                    <span className="text-[10px] font-medium opacity-90 truncate w-full">{demo.email}</span>
                    <span className="text-[10px] font-normal opacity-75 truncate w-full mt-1">Pwd: {demo.password}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
