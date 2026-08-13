import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import VendorLayout from '@/components/vendor/VendorLayout';
import MediaUploader from '@/components/common/MediaUploader';
import { vendorListingAPI, uploadAPI } from '@/services/api';

export default function EditListing() {
  const router = useRouter();
  const { id } = router.query as { id: string };
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    city: '',
    state: ''
  });
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Load existing listing
  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const res = await vendorListingAPI.getOne(id);
        const data = res.data?.data || {};
        setForm({
          title: data.title || '',
          description: data.description || '',
          price: data.price?.toString() || '',
          city: data.location?.city || '',
          state: data.location?.state || ''
        });
        // If backend returns existing media URLs, you could pre‑populate files here (omitted for brevity)
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to load listing');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSaving(true);
    setError('');
    try {
      let mediaUrls: any[] = [];
      if (files.length > 0) {
        const uploadData = new FormData();
        files.forEach((file) => uploadData.append('media', file));
        const uploadRes = await uploadAPI.propertyImages(uploadData);
        const uploadedFiles = uploadRes.data?.data || [];
        mediaUrls = uploadedFiles.map((url: string, index: number) => ({
          url,
          order: index,
        }));
      }

      const payload: any = {
        title: form.title,
        description: form.description,
        price: Number(form.price),
        address: {
          locality: form.city, // fallback
          city: form.city,
          state: form.state,
          country: 'India'
        }
      };

      if (mediaUrls.length > 0) {
        payload.media = mediaUrls;
      }

      await vendorListingAPI.updateListing(id, payload);
      router.push('/vendor/listings');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update listing');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <VendorLayout><p className="text-gray-600 dark:text-gray-300">Loading…</p></VendorLayout>;

  return (
    <VendorLayout>
      <h1 className="text-3xl font-bold mb-6 text-ink-900 dark:text-white">Edit Listing</h1>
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
          disabled={saving}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded transition disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Update Listing'}
        </button>
      </form>
    </VendorLayout>
  );
}
