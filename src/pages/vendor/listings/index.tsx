import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import VendorLayout from '@/components/vendor/VendorLayout';
import { vendorListingAPI } from '@/services/api';

export default function VendorListings() {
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

  if (loading) return <VendorLayout><p className="text-gray-600 dark:text-gray-300">Loading listings…</p></VendorLayout>;
  if (error) return <VendorLayout><p className="text-red-600">{error}</p></VendorLayout>;

  return (
    <VendorLayout>
      <h1 className="text-3xl font-bold mb-6 text-ink-900 dark:text-white">My Listings</h1>
      {listings.length === 0 ? (
        <p className="text-gray-600 dark:text-gray-300">You have no listings yet.</p>
      ) : (
        <ul className="space-y-4">
          {listings.map((listing) => (
            <li key={listing.id} className="p-4 bg-white dark:bg-ink-800 rounded-lg shadow-sm border border-ink-100 dark:border-white/10 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-ink-900 dark:text-white">{listing.title}</h2>
                <p className="text-gray-600 dark:text-gray-300">{listing.location?.city}, {listing.location?.state}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">${listing.price?.toLocaleString()}</p>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`px-2 py-1 rounded text-xs font-medium ${listing.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                  {listing.status?.toUpperCase() || 'PENDING'}
                </span>
                <Link href={`/vendor/listings/${listing.id}/edit`}>
                  <a className="text-indigo-600 hover:underline">Edit</a>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-8">
        <Link href="/vendor/listings/create">
          <a className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded transition">
            Create New Listing
          </a>
        </Link>
      </div>
    </VendorLayout>
  );
}
