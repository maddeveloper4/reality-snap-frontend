import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { authAPI } from '@/services/api';
import { FiCheckCircle, FiXCircle, FiLoader } from 'react-icons/fi';

export default function VerifyEmail() {
  const router = useRouter();
  const { token } = router.query;
  const [status, setStatus] = useState('loading'); // 'loading', 'success', 'error'
  const [message, setMessage] = useState('Verifying your email...');

  useEffect(() => {
    if (token) {
      verifyToken(token);
    } else if (router.isReady && !token) {
      setStatus('error');
      setMessage('Invalid or missing verification token.');
    }
  }, [token, router.isReady]);

  const verifyToken = async (verificationToken) => {
    try {
      await authAPI.verifyEmail({ token: verificationToken });
      setStatus('success');
      setMessage('Your email has been verified successfully!');
    } catch (err) {
      setStatus('error');
      setMessage(err.response?.data?.message || 'Verification failed. The token may be expired or invalid.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#14223A]/50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex justify-center text-3xl font-bold text-brand-600">
          Realto
        </Link>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 dark:text-[#F5F7F6]">
          Email Verification
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-[#14223A] py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-slate-100 dark:border-white/5 text-center">
          
          {status === 'loading' && (
            <div className="flex flex-col items-center">
              <FiLoader className="h-12 w-12 text-brand-500 animate-spin mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-[#F5F7F6]">{message}</h3>
            </div>
          )}

          {status === 'success' && (
            <div className="flex flex-col items-center">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                <FiCheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 dark:text-[#F5F7F6] mb-2">{message}</h3>
              <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-6">Thank you for verifying your email address. You can now access all features of your account.</p>
              <Link href="/auth/login" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700">
                Continue to Login
              </Link>
            </div>
          )}

          {status === 'error' && (
            <div className="flex flex-col items-center">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
                <FiXCircle className="h-8 w-8 text-red-600" />
              </div>
              <h3 className="text-lg font-medium text-slate-900 dark:text-[#F5F7F6] mb-2">Verification Failed</h3>
              <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-6">{message}</p>
              <Link href="/auth/login" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 mb-3">
                Go to Login
              </Link>
              <Link href="/contact" className="text-sm font-medium text-brand-600 hover:text-brand-500">
                Contact Support
              </Link>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
