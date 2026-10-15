import { Mail, Lock, ArrowRight, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function VendorLogin() {
  const router = useRouter();
  const { user, loading, login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace('/dashboard');
  }, [loading, user, router]);

  if (!loading && user) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await login(form.email, form.password, true);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password');
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    const demoEmail = process.env.NEXT_PUBLIC_DEMO_VENDOR_EMAIL || 'vendor@demo.com';
    const demoPassword = process.env.NEXT_PUBLIC_DEMO_VENDOR_PASSWORD || 'Demo@123';
    setForm({ email: demoEmail, password: demoPassword });
    setIsSubmitting(true);
    try {
      await login(demoEmail, demoPassword, true);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Demo login failed');
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Vendor Portal | Realto</title>
      </Head>
      <div className="min-h-screen flex bg-white dark:bg-slate-900 font-sans overflow-hidden">

        {/* Left Side - Image/Brand Area */}
        <div className="hidden lg:flex lg:w-1/2 relative bg-slate-900">
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent z-10" />
          <img 
            src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/bg/vendor_login_bg.jpg" 
            alt="Luxury Architecture" 
            className="absolute inset-0 w-full h-full object-cover opacity-90"
          />
          <div className="relative z-20 flex flex-col justify-between p-16 h-full">
            <div>
              <Link href="/" className="text-3xl font-black tracking-tighter text-white inline-flex items-center gap-2">
                <div className="w-10 h-10 bg-[#0E9B00] rounded-xl flex items-center justify-center">
                  <span className="text-white text-xl">R</span>
                </div>
                Realto
              </Link>
            </div>

            <div className="max-w-md">
              <h1 className="text-5xl font-bold text-white mb-6 leading-tight">Elevate your real estate business.</h1>
              <p className="text-lg text-slate-300 mb-8 font-light">Access premium clientele, manage your luxury portfolio, and dominate your market with our exclusive vendor tools.</p>

              <div className="space-y-4">
                <div className="flex items-center gap-4 text-white">
                  <CheckCircle className="text-[#0E9B00]" size={24} />
                  <span className="font-medium">Verified elite badge on your profile</span>
                </div>
                <div className="flex items-center gap-4 text-white">
                  <CheckCircle className="text-[#0E9B00]" size={24} />
                  <span className="font-medium">Direct leads from high-net-worth clients</span>
                </div>
                <div className="flex items-center gap-4 text-white">
                  <CheckCircle className="text-[#0E9B00]" size={24} />
                  <span className="font-medium">Advanced analytics and performance insights</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form Area */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-16 lg:p-24 bg-white dark:bg-slate-900 relative">

          <Link href="/" className="lg:hidden absolute top-8 left-8 text-2xl font-black tracking-tighter text-[#1D293D] dark:text-[#F5F7F6] inline-flex items-center gap-2">
            <div className="w-8 h-8 bg-[#0E9B00] rounded-lg flex items-center justify-center">
              <span className="text-white text-sm">R</span>
            </div>
            Realto
          </Link>

          <div className="w-full max-w-md">
            <div className="mb-12">
              <h2 className="text-3xl font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-3">Welcome back</h2>
              <p className="text-[#626A78] dark:text-[#B4BFBA]">Log in to your vendor dashboard to continue.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              {error && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/30 rounded-xl flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-red-100 dark:bg-red-800/40 flex flex-shrink-0 items-center justify-center text-red-600 dark:text-red-400 mt-0.5">
                    !
                  </div>
                  <p className="text-sm text-red-700 dark:text-red-300 font-medium">{error}</p>
                </div>
              )}

              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-2">Email Address or Role ID</label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#626A78] group-focus-within:text-[#0E9B00] transition-colors">
                      <Mail size={18} />
                    </div>
                    <input
                      name="email"
                      type="text"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="Enter your email or ID"
                      className="w-full pl-12 pr-4 py-3.5 bg-[#F4F6F9] dark:bg-slate-800 border-2 border-transparent focus:border-[#0E9B00]/30 focus:bg-white dark:focus:bg-slate-900 rounded-xl text-sm font-medium text-[#1D293D] dark:text-[#F5F7F6] outline-none transition-all placeholder:text-[#94A3B8]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-bold text-[#1D293D] dark:text-[#F5F7F6]">Password</label>
                    <Link href="#" className="text-xs font-bold text-[#0E9B00] hover:underline">Forgot password?</Link>
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#626A78] group-focus-within:text-[#0E9B00] transition-colors">
                      <Lock size={18} />
                    </div>
                    <input
                      name="password"
                      type="password"
                      required
                      value={form.password}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full pl-12 pr-4 py-3.5 bg-[#F4F6F9] dark:bg-slate-800 border-2 border-transparent focus:border-[#0E9B00]/30 focus:bg-white dark:focus:bg-slate-900 rounded-xl text-sm font-medium text-[#1D293D] dark:text-[#F5F7F6] outline-none transition-all placeholder:text-[#94A3B8]"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full relative flex items-center justify-center gap-2 py-4 bg-[#0E9B00] hover:bg-[#0F7715] text-white rounded-xl font-bold transition-all disabled:opacity-70 disabled:cursor-not-allowed group overflow-hidden"
              >
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span className="relative z-10">Access Dashboard</span>
                    <ArrowRight className="relative z-10 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800/50">
              <p className="text-center text-sm text-[#626A78] dark:text-[#B4BFBA] mb-4">Want to try it out first?</p>
              <button 
                onClick={handleDemoLogin}
                type="button"
                className="w-full py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#1D293D] dark:text-[#F5F7F6] rounded-xl font-bold transition-colors text-sm"
              >
                Login as Demo Vendor
              </button>
            </div>

            <div className="mt-8 text-center space-y-3">
              <p className="text-sm text-[#626A78] dark:text-[#B4BFBA]">
                Don't have a vendor account yet?{' '}
                <Link href="/vendor/auth/signup" className="font-bold text-[#0E9B00] hover:underline">
                  Apply Now
                </Link>
              </p>
              <p className="text-sm text-[#626A78] dark:text-[#B4BFBA]">
                Not a vendor?{' '}
                <Link href="/auth/login" className="font-bold text-[#1D293D] dark:text-[#F5F7F6] hover:underline">
                  Go to General Login
                </Link>
              </p>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}