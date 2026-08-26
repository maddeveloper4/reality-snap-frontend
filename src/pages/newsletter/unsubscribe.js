import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { newsletterAPI } from '@/services/api';

export default function NewsletterUnsubscribe() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, pending, success, error
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (router.query.email) {
      setEmail(router.query.email);
    }
  }, [router.query.email]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('pending');
    setMessage('');
    try {
      await newsletterAPI.unsubscribe({ email });
      setStatus('success');
      setMessage('You have been successfully unsubscribed.');
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage(err.response?.data?.message || 'Unsubscribe failed. Please try again.');
    }
  };

  return (
    <main className="max-w-2xl mx-auto p-6 mt-10 text-center">
      <h1 className="text-3xl font-bold mb-4 text-gray-800 dark:text-gray-100">Unsubscribe</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">We're sorry to see you go. Please confirm your email to unsubscribe.</p>
      
      {status === 'success' ? (
        <div className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 p-6 rounded-lg border border-green-200 dark:border-green-800">
          <p className="font-medium">{message}</p>
          <button 
            onClick={() => router.push('/')}
            className="mt-4 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
          >
            Return to Home
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 max-w-md mx-auto text-left">
          <input
            type="email"
            required
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            type="submit"
            disabled={status === 'pending' || !email}
            className={`px-4 py-2 rounded font-medium bg-red-600 text-white hover:bg-red-700 transition ${status === 'pending' ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {status === 'pending' ? 'Unsubscribing...' : 'Unsubscribe'}
          </button>
        </form>
      )}
      
      {status === 'error' && (
        <p className="mt-4 text-red-600 font-medium">
          {message}
        </p>
      )}
    </main>
  );
}
