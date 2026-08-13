import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import VendorLayout from '@/components/vendor/VendorLayout';
import { vendorListingAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';

export default function VendorDashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const res = await vendorListingAPI.getMyListings();
        setListings(res.data?.data || []);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load listings');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const approved = listings.filter((l) => l.status === 'approved').length;
  const pending = listings.length - approved;

  return (
    <VendorLayout>
      <h1 className="text-3xl font-bold mb-2 text-ink-900 dark:text-white">
        Welcome back{user?.name ? `, ${user.name}` : ''}!
      </h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">Manage your listings and verification from here.</p>

      {loading ? (
        <p className="text-gray-600 dark:text-gray-300">Loading dashboard…</p>
      ) : error ? (
        <p className="text-red-600">{error}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="p-6 bg-white dark:bg-ink-800 rounded-lg shadow-sm border border-ink-100 dark:border-white/10">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Listings</p>
            <p className="text-3xl font-bold text-ink-900 dark:text-white mt-1">{listings.length}</p>
          </div>
          <div className="p-6 bg-white dark:bg-ink-800 rounded-lg shadow-sm border border-ink-100 dark:border-white/10">
            <p className="text-sm text-gray-500 dark:text-gray-400">Approved</p>
            <p className="text-3xl font-bold text-green-600 mt-1">{approved}</p>
          </div>
          <div className="p-6 bg-white dark:bg-ink-800 rounded-lg shadow-sm border border-ink-100 dark:border-white/10">
            <p className="text-sm text-gray-500 dark:text-gray-400">Pending</p>
            <p className="text-3xl font-bold text-yellow-600 mt-1">{pending}</p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-4">
        <Link href="/vendor/listings" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded transition">
          My Listings
        </Link>
        <Link href="/vendor/listings/create" className="bg-white dark:bg-ink-800 border border-indigo-200 dark:border-white/10 hover:border-indigo-400 text-indigo-600 dark:text-indigo-400 px-4 py-2 rounded transition">
          Create Listing
        </Link>
        <Link href="/vendor/verification" className="bg-white dark:bg-ink-800 border border-indigo-200 dark:border-white/10 hover:border-indigo-400 text-indigo-600 dark:text-indigo-400 px-4 py-2 rounded transition">
          Verification
        </Link>
      </div>
    </VendorLayout>
  );
}