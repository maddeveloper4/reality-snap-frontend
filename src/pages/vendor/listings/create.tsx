import React, { useState } from 'react';
import VendorLayout from '@/components/vendor/VendorLayout';
import MediaUploader from '@/components/common/MediaUploader';
import { vendorListingAPI, uploadAPI } from '@/services/api';
import { useRouter } from 'next/router';

export default function CreateListing() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    city: '',
    state: ''
  });
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      let mediaUrls: any[] = [];
      if (files.length > 0) {
        const uploadData = new FormData();
        files.forEach((file) => uploadData.append('media', file));
        // Use uploadAPI for property images
        const uploadRes = await uploadAPI.propertyImages(uploadData);
        // Assuming uploadRes.data.data returns an array of strings or media objects.
        // We'll map them to the format Property schema expects.
        const uploadedFiles = uploadRes.data?.data || [];
        mediaUrls = uploadedFiles.map((url: string, index: number) => ({
          url,
          order: index,
        }));
      }

      const payload = {
        title: form.title,
        description: form.description,
        price: Number(form.price),
        listingType: 'sale',
        propertyType: 'commercial', // Default fallback for vendor listing
        address: {
          locality: form.city, // using city as fallback
          city: form.city,
          state: form.state,
          country: 'India'
        },
        features: {
          areaSqFt: 1 // dummy fallback
        },
        media: mediaUrls
      };

      await vendorListingAPI.createListing(payload);
      router.push('/vendor/listings');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <VendorLayout>
      <h1 className="text-3xl font-bold mb-6 text-ink-900 dark:text-white">Create New Listing</h1>
      {error && <p className="text-red-600 mb-4">{error}</p>}
      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <input
          name="title"
          value={form.title}
          onChange={handleChange}
          placeholder="Title"
          required
          className="w-full p-2 border rounded bg-white dark:bg-ink-800"
        />
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Description"
          required
          className="w-full p-2 border rounded bg-white dark:bg-ink-800"
        />
        <input
          name="price"
          type="number"
          value={form.price}
          onChange={handleChange}
          placeholder="Price"
          required
          className="w-full p-2 border rounded bg-white dark:bg-ink-800"
        />
        <div className="flex space-x-2">
          <input
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="City"
            required
            className="flex-1 p-2 border rounded bg-white dark:bg-ink-800"
          />
          <input
            name="state"
            value={form.state}
            onChange={handleChange}
            placeholder="State"
            required
            className="flex-1 p-2 border rounded bg-white dark:bg-ink-800"
          />
        </div>
        <MediaUploader maxFiles={5} onChange={setFiles} />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded transition disabled:opacity-50"
        >
          {loading ? 'Saving…' : 'Create Listing'}
        </button>
      </form>
    </VendorLayout>
  );
}
