import { useState } from 'react';
import Link from 'next/link';
import { authAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiArrowLeft } from 'react-icons/fi';
import Logo from '@/components/layout/Logo';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.forgotPassword({ email });
      toast.success('OTP sent to your email');
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.resetPassword({ email, otp, newPassword });
      toast.success('Password reset successful!');
      window.location.href = '/auth/login';
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-sand-50 dark:bg-[var(--background)] p-8">
      <div className="w-full max-w-md">
        <Link href="/" className="flex justify-center mb-8" aria-label="Realto home">
          <Logo size={36} textClassName="text-slate-900 dark:text-[#F5F7F6]" accentClassName="text-brand-500" />
        </Link>

        <div className="bg-white dark:bg-[var(--card)] rounded-2xl shadow-sm border border-slate-200 dark:border-white/10 p-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-2">Reset Password</h2>
          <p className="text-sm text-slate-500 dark:text-[#B8CDF4] mb-6">{step === 1 ? 'Enter your email to receive a verification code' : 'Enter the OTP and your new password'}</p>

          {step === 1 ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div className="relative">
                <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="your@email.com" className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[var(--background)] text-slate-900 dark:text-[#F5F7F6] focus:ring-2 focus:ring-brand-500 outline-none" />
              </div>
              <button type="submit" disabled={loading} className="w-full py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition disabled:opacity-50">
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} required placeholder="Enter 6-digit OTP" maxLength={6} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[var(--background)] text-slate-900 dark:text-[#F5F7F6] focus:ring-2 focus:ring-brand-500 outline-none text-center text-lg tracking-widest" />
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required placeholder="New Password" className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[var(--background)] text-slate-900 dark:text-[#F5F7F6] focus:ring-2 focus:ring-brand-500 outline-none" />
              </div>
              <button type="submit" disabled={loading} className="w-full py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition disabled:opacity-50">
                {loading ? 'Resetting...' : 'Reset Password'}
              </button>
            </form>
          )}

          <Link href="/auth/login" className="flex items-center gap-2 justify-center text-sm text-brand-600 mt-6 hover:underline">
            <FiArrowLeft size={14} /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
