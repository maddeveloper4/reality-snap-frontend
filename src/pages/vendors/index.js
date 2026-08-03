import { useState, useEffect } from 'react';
import Link from 'next/link';
import { vendorAPI } from '@/services/api';
import { CITY } from '@/utils/locations';
import { FiStar, FiMapPin, FiSearch, FiFilter, FiLock } from 'react-icons/fi';

const categories = [
  { id: 'property_management', name: 'Property Management', icon: '🏢' },
  { id: 'interiors', name: 'Interiors', icon: '🎨' },
  { id: 'home_vastu', name: 'Home Vastu', icon: '🧭' },
  { id: 'furniture', name: 'Furniture', icon: '🪑' },
  { id: 'electrical', name: 'Electrical', icon: '⚡' },
  { id: 'decor', name: 'Decor', icon: '🌸' },
  { id: 'flooring_tiles', name: 'Flooring & Tiles', icon: '🧱' },
];

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => { fetchVendors(); }, [selectedCategory]);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const params = { city: CITY };
      if (selectedCategory) params.category = selectedCategory;
      if (search) params.search = search;
      const { data } = await vendorAPI.getAll(params);
      setVendors(data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3">Vendors & Services Marketplace</h1>
        <p className="text-slate-500 max-w-2xl mx-auto">Connect with trusted property-related service providers in Hyderabad across 7 categories. From interiors to property management, find the right professional for your needs.</p>
      </div>

      {/* Categories */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 mb-8">
        <button onClick={() => setSelectedCategory('')} className={`p-4 rounded-xl text-center border transition ${!selectedCategory ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'}`}>
          <div className="text-2xl mb-1">🏠</div>
          <div className="text-xs font-medium text-slate-600 dark:text-slate-300">All</div>
        </button>
        {categories.map((cat) => (
          <button key={cat.id} onClick={() => setSelectedCategory(cat.id)} className={`p-4 rounded-xl text-center border transition ${selectedCategory === cat.id ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'}`}>
            <div className="text-2xl mb-1">{cat.icon}</div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">{cat.name}</div>
          </button>
        ))}
      </div>

      {/* Search */}
      <form onSubmit={(e) => { e.preventDefault(); fetchVendors(); }} className="flex gap-3 mb-8">
        <div className="flex items-center gap-2 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 text-sm text-slate-500 shrink-0" title="This marketplace operates in Hyderabad only">
          <FiLock size={13} /> Hyderabad
        </div>
        <div className="flex-1 relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by vendor name..." className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
        </div>
        <button type="submit" className="px-6 py-3 bg-brand-600 text-white rounded-xl text-sm font-medium hover:bg-brand-700">Search</button>
      </form>

      {/* Vendor Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <div key={i} className="h-64 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>)}
        </div>
      ) : vendors.length === 0 ? (
        <div className="text-center py-20"><p className="text-slate-500">No vendors found. Try a different category or search.</p></div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {vendors.map((vendor) => (
            <Link key={vendor._id} href={`/vendors/${vendor._id}`} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-lg transition">
              <div className="h-32 bg-gradient-to-br from-slate-100 to-slate-50 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center">
                {vendor.logo ? <img src={vendor.logo} alt="" className="h-16 w-16 rounded-full object-cover" /> : <span className="text-4xl">{categories.find((c) => c.id === vendor.category)?.icon || '🏠'}</span>}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-900 dark:text-white">{vendor.companyName}</h3>
                    <span className="text-xs text-brand-600 capitalize">{vendor.category?.replace(/_/g, ' ')}</span>
                  </div>
                  {vendor.isVerified && <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">Verified</span>}
                </div>
                <div className="flex items-center gap-3 mt-2 text-sm text-slate-500">
                  <span className="flex items-center gap-1"><FiStar className="text-gold-500" size={14} /> {vendor.rating?.toFixed(1) || '0.0'} ({vendor.totalReviews || 0})</span>
                  <span className="flex items-center gap-1"><FiMapPin size={14} /> {vendor.address?.city}</span>
                </div>
                {vendor.pricing?.startingPrice && (
                  <div className="mt-2 text-sm text-slate-600 dark:text-slate-400">Starting from ₹{vendor.pricing.startingPrice?.toLocaleString('en-IN')} / {vendor.pricing.type?.replace(/_/g, ' ')}</div>
                )}
                <p className="text-xs text-slate-500 mt-2 line-clamp-2">{vendor.description}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
