import React, { useEffect, useState } from 'react';
import { vendorInquiryAPI } from '@/services/api';

export default function InquiryList() {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await vendorInquiryAPI.getAll({ limit: 5 });
        setInquiries(res.data?.data || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load inquiries');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <p className="text-gray-600 dark:text-gray-300">Loading inquiries…</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!inquiries.length) return <p className="text-gray-600 dark:text-gray-300">No recent inquiries.</p>;

  return (
    <ul className="space-y-2">
      {inquiries.map((inq: any) => (
        <li key={inq.id} className="p-3 bg-white dark:bg-ink-800 rounded shadow-sm">
          <p className="font-medium text-ink-900 dark:text-white">{inq.title || 'Inquiry'}</p>
          <p className="text-sm text-gray-600 dark:text-gray-300">{inq.message}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{new Date(inq.createdAt).toLocaleString()}</p>
        </li>
      ))}
    </ul>
  );
}
