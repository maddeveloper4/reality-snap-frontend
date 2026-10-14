import { User, Mail, Lock, Phone, Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import { authAPI } from '@/services/api';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import PhoneInput from '@/components/common/PhoneInput';
import { registerSchema } from '@/validation/auth.schema';
import { validatePayload } from '@/validation/validate';

import Logo from '@/components/layout/Logo';

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [roles, setRoles] = useState([]);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: '', role: 'buyer' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await authAPI.getPublicRoles();
        if (res.data?.data) {
          const standardRoles = ['buyer', 'agent', 'owner', 'builder', 'vendor'];
          // Map backend roles to UI format and filter out custom/admin roles
          const formattedRoles = res.data.data
            .filter(r => standardRoles.includes(r.slug))
            .map(r => ({
              id: r.slug,
              label: r.name,
              desc: r.description || `Register as a ${r.name}`
            }));
          // Sort to keep buyer first, then arbitrary standard order
          formattedRoles.sort((a, b) => standardRoles.indexOf(a.id) - standardRoles.indexOf(b.id));
          
          setRoles(formattedRoles);
        }
      } catch (err) {
        console.error('Failed to fetch roles', err);
        // Fallback roles if API fails
        setRoles([
          { id: 'buyer',   label: 'Buyer',   desc: 'Looking to buy or rent a property' },
          { id: 'agent',   label: 'Agent',   desc: 'List & manage client properties' },
          { id: 'owner',   label: 'Owner',   desc: 'List your own property directly' },
          { id: 'builder', label: 'Builder', desc: 'Showcase development projects' },
          { id: 'vendor',  label: 'Vendor',  desc: 'Offer property-related services' },
        ]);
      }
    };
    fetchRoles();
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const getSafeRedirect = () => {
    let redirect = router.query.redirect;
    if (Array.isArray(redirect)) redirect = redirect[0];
    if (redirect && typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')) {
      return redirect;
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = validatePayload(registerSchema, formData);
    if (!validation.success) return;

    setLoading(true);
    try {
      await register(formData);
      toast.success('Registration successful!');
      const redirectUrl = getSafeRedirect();
      if (redirectUrl) {
        router.push(redirectUrl);
      } else {
        router.push('/');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setLoading(true);
    try {
      const res = await authAPI.googleAuth({ credential: credentialResponse.credential, role: formData.role });
      const data = res.data.data;

      localStorage.setItem('token', data.accessToken);
      if (data.refreshToken) localStorage.setItem('refreshToken', data.refreshToken);

      toast.success('Registration successful with Google!');
      const redirectUrl = getSafeRedirect();
      window.location.href = redirectUrl || (data.user.role === 'buyer' ? '/properties?listingType=sale' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Google Registration failed');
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
          <h1 className="text-4xl font-bold mb-4 text-white">Join Realto</h1>
          <p className="text-brand-100 text-lg">Create your account to explore properties, connect with agents, and leverage AI-powered insights for smarter investment decisions.</p>
        </div>
        <p className="text-brand-200 text-sm">Trusted by 10,000+ users across Hyderabad</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Link href="/" className="lg:hidden inline-flex mb-8" aria-label="Realto home">
            <Logo height={36} />
          </Link>

          <h2 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-2">Create Account</h2>
          <p className="text-slate-500 dark:text-[#B4BFBA] mb-6">Fill in your details to get started</p>

          <div className="mb-6">
            <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-2">I am a</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {roles.map((role) => (
                <button key={role.id} type="button" onClick={() => setFormData({ ...formData, role: role.id })} className={`p-3 rounded-xl text-left border transition ${formData.role === role.id ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-slate-200 dark:border-white/5 hover:border-slate-300 dark:border-white/5'}`}>
                  <div className={`text-sm font-medium ${formData.role === role.id ? 'text-brand-600' : 'text-slate-700 dark:text-[#B4BFBA]'}`}>{role.label}</div>
                  <div className="text-xs text-slate-500 dark:text-[#B4BFBA] mt-0.5">{role.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Full Name <span className="text-red-500">*</span></label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input name="name" minLength={2} value={formData.name} onChange={handleChange} required placeholder="Full Name" className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-[#F5F7F6] focus:ring-2 focus:ring-brand-500 outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Email Address <span className="text-red-500">*</span></label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input name="email" type="email" value={formData.email} onChange={handleChange} required placeholder="Email Address" className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-[#F5F7F6] focus:ring-2 focus:ring-brand-500 outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Phone Number</label>
              <div className="relative">
                <PhoneInput 
                  value={formData.phone} 
                  onChange={value => setFormData({ ...formData, phone: value })} 
                  placeholder="Phone Number" 
                  className="[&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:px-4 [&_.PhoneInputInput]:py-3 [&_.PhoneInputInput]:rounded-xl [&_.PhoneInputInput]:border [&_.PhoneInputInput]:border-slate-200 dark:[&_.PhoneInputInput]:border-white/5 [&_.PhoneInputInput]:bg-white dark:[&_.PhoneInputInput]:bg-[var(--card)] [&_.PhoneInputInput]:text-slate-900 dark:[&_.PhoneInputInput]:text-[#F5F7F6] focus:[&_.PhoneInputInput]:ring-2 focus:[&_.PhoneInputInput]:ring-brand-500 [&_.PhoneInputInput]:outline-none" 
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Password <span className="text-red-500">*</span></label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input name="password" type={showPassword ? 'text' : 'password'} value={formData.password} onChange={handleChange} required minLength={6} placeholder="Password (min 6 characters)" className="w-full pl-10 pr-12 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-[#F5F7F6] focus:ring-2 focus:ring-brand-500 outline-none" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition disabled:opacity-50">
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 dark:text-[#B4BFBA] mt-6 mb-6">
            Already have an account?{' '}
            <Link
              href={
                getSafeRedirect()
                  ? `/auth/login?redirect=${encodeURIComponent(getSafeRedirect())}`
                  : '/auth/login'
              }
              className="text-brand-600 font-medium hover:underline"
            >
              Sign In
            </Link>
          </p>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"></div>
            <span className="text-sm text-slate-400">or continue with</span>
            <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700"></div>
          </div>

          <div className="flex justify-center mb-4">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => toast.error('Google Registration Failed')}
              text="signup_with"
              useOneTap
            />
          </div>
        </div>
      </div>
    </div>
  );
}
