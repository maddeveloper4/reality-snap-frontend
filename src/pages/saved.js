import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI } from '@/services/api';
import { formatPrice, formatArea, timeAgo } from '@/utils/cn';
import toast from 'react-hot-toast';
import { FiMapPin, FiHeart, FiCheck, FiHome, FiGitMerge } from 'react-icons/fi';

export default function SavedPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth/login');
    if (user) fetchSaved();
  }, [user, authLoading]);

  const fetchSaved = async () => {
    setLoading(true);
    try {
      const { data } = await propertyAPI.getSaved();
      setProperties(data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleUnsave = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await propertyAPI.save(id);
      setProperties((prev) => prev.filter((p) => p._id !== id));
      toast.success('Removed from saved');
    } catch (err) { toast.error('Failed to remove'); }
  };

  if (authLoading || !user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Saved Properties</h1>
          <p className="text-slate-500 text-sm mt-1">{properties.length} {properties.length === 1 ? 'property' : 'properties'} saved</p>
        </div>
        {properties.length > 1 && (
          <Link href="/compare" className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
            <FiGitMerge size={16} /> Compare
          </Link>
        )}
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden animate-pulse border border-slate-200 dark:border-slate-700">
              <div className="h-48 bg-slate-200 dark:bg-slate-700"></div>
              <div className="p-4 space-y-3">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center mx-auto mb-4">
            <FiHeart size={28} />
          </div>
          <h3 className="text-lg font-medium text-slate-700 dark:text-slate-300">No saved properties yet</h3>
          <p className="text-slate-500 mt-1 mb-6">Tap the heart on any listing to save it here for later.</p>
          <Link href="/properties?listingType=buy" className="inline-block px-6 py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition">Browse Properties</Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.map((property) => (
            <div key={property._id} className="relative bg-white dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 property-card transition-all duration-200 hover:shadow-lg">
              <button
                onClick={(e) => handleUnsave(e, property._id)}
                aria-label="Remove from saved"
                className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-900/80 flex items-center justify-center text-brand-600 hover:bg-white shadow-sm"
              >
                <FiHeart size={16} className="fill-brand-600" />
              </button>
              <Link href={`/properties/${property.slug || property._id}`} className="block">
                <div className="relative h-48 bg-slate-200 dark:bg-slate-700">
                  {property.images?.[0] ? (
                    <img src={property.images[0].url} alt={property.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="flex items-center justify-center h-full text-slate-400"><FiHome size={32} /></div>
                  )}
                  <div className="absolute top-3 left-3 flex gap-2">
                    {property.isVerified && <span className="px-2 py-1 bg-brand-500 text-white text-xs rounded-full flex items-center gap-1"><FiCheck size={10} /> Verified</span>}
                    {property.listingTier === 'featured' && <span className="px-2 py-1 bg-gold-500 text-white text-xs rounded-full">Featured</span>}
                  </div>
                  <div className="absolute bottom-3 left-3 px-2 py-1 bg-black/60 text-white text-xs rounded">{property.listingType === 'rent' ? 'Rent' : 'Buy'}</div>
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-slate-900 dark:text-white line-clamp-2">{property.title}</h3>
                  <p className="text-xl font-bold text-brand-600 mt-1">{formatPrice(property.price)}{property.listingType === 'rent' ? '/mo' : ''}</p>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-2">
                    <FiMapPin size={12} />
                    <span className="truncate">{property.address?.locality}, {property.address?.city}</span>
                  </div>
                  <div className="flex gap-3 mt-3 text-xs text-slate-600 dark:text-slate-400">
                    {property.bedrooms && <span>{property.bedrooms} BHK</span>}
                    <span>{formatArea(property.size)}</span>
                    {property.pricePerSqFt && <span>{formatPrice(property.pricePerSqFt)}/sqft</span>}
                  </div>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-700">
                    <span className="text-xs text-slate-400">{timeAgo(property.createdAt)}</span>
                    <span className="text-xs text-slate-500 capitalize">{property.furnishing?.replace('_', ' ')}</span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
