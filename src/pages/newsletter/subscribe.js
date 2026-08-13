import React, { useState } from 'react';
import { newsletterAPI } from '@/services/api';

export default function NewsletterSubscribe() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, pending, success, error
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('pending');
    setMessage('');
    try {
      await newsletterAPI.subscribe({ email });
      setStatus('success');
      setMessage('Thank you! You have been subscribed.');
    } catch (err) {
      console.error(err);
      setStatus('error');
      setMessage('Subscription failed. Please try again.');
    }
  };

  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4 text-gray-800">Subscribe to our Newsletter</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <input
          type="email"
          required
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border px-4 py-2 rounded focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <button
          type="submit"
          disabled={status === 'pending'}
          className={`px-4 py-2 rounded bg-brand-600 text-white hover:bg-brand-700 transition ${status === 'pending' ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {status === 'pending' ? 'Subscribing...' : 'Subscribe'}
        </button>
      </form>
      {message && (
        <p className={`mt-4 ${status === 'success' ? 'text-green-600' : 'text-red-600'}`}>
          {message}
        </p>
      )}
    </main>
  );
}
