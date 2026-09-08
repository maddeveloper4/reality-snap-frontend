import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { userAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiMapPin, FiHeart, FiCheckCircle, FiStar, FiCheck } from 'react-icons/fi';

export default function SavedVendorsPage() {
  const { user, loading: authLoading, updateUser } = useAuth();
  const router = useRouter();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth/login');
    if (user) fetchSavedVendors();
  }, [user, authLoading]);

  const fetchSavedVendors = async () => {
    setLoading(true);
    try {
      const { data } = await userAPI.getSavedVendors();
      setVendors(data.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load saved vendors');
    } finally {
      setLoading(false);
    }
  };

  const handleUnsave = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await userAPI.unsaveVendor(id);
      setVendors((prev) => prev.filter((v) => v._id !== id));
      updateUser({ savedVendors: (user.savedVendors || []).filter(vId => vId !== id) });
      toast.success('Removed from saved vendors');
    } catch (err) {
      toast.error('Failed to remove vendor');
    }
  };

  if (authLoading || !user) return null;

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen pb-12">
      {/* Hero Section */}
      <div className="w-full overflow-hidden">
        <img 
          src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/vendors-bg.png" 
          alt="Saved Vendors Banner" 
          className="w-full h-[300px] md:h-[400px] object-cover"
        />
      </div>

      <div className="w-full px-4 lg:pl-0 lg:pr-[80px] mt-10">
        <h2 className="text-xl font-semibold text-[#1D293D] dark:text-white mb-6">{vendors.length} Saved Vendors</h2>

        {loading && vendors.length === 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 rounded-xl overflow-hidden animate-pulse border border-[#E6E9ED]">
                <div className="h-44 bg-slate-200 dark:bg-slate-700"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                  <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : vendors.length === 0 ? (
          <div className="text-center py-20 bg-[#F4F6F9] dark:bg-slate-800 rounded-xl border border-[#E6E9ED] dark:border-slate-700">
            <FiStar className="mx-auto text-slate-300 dark:text-slate-500 mb-4" size={48} />
            <h3 className="text-lg font-semibold text-[#1D293D] dark:text-white mb-2">No Saved Vendors</h3>
            <p className="text-[#626A78] dark:text-slate-400 mb-6">You haven't saved any vendors yet.</p>
            <Link href="/vendors" className="px-6 py-2.5 bg-[#0E9B00] hover:bg-[#0F7715] text-white font-medium rounded-full transition-colors">
              Browse Vendors
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {vendors.map((vendor) => (
              <div key={vendor._id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-lg transition-shadow flex flex-col group overflow-hidden relative">

                {/* Top Image */}
                <div className="h-44 bg-slate-200 dark:bg-slate-700 relative">
                  <img src={vendor.coverImage || vendor.banner || vendor.image || vendor.logo || `https://via.placeholder.com/600x400?text=${vendor.name}`} alt={vendor.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-3 left-3 bg-[#F0FDF4] px-3 py-1.5 rounded-full shadow-sm flex items-center">
                    <span className="text-[11px] font-bold text-[#1D293D] capitalize">{vendor.category?.replace(/_/g, ' ') || 'Interiors'}</span>
                  </div>
                  <button 
                    onClick={(e) => handleUnsave(e, vendor._id)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-colors bg-white text-[#FF1F2A] shadow-md hover:bg-rose-50"
                    title="Remove from saved"
                  >
                    <FiHeart size={16} className="fill-[#FF1F2A]" />
                  </button>
                </div>

                {/* Bottom Info */}
                <div className="p-5 flex-1 flex flex-col bg-white dark:bg-slate-900">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-base font-bold text-[#1D293D] dark:text-white truncate pr-2">{vendor.name}</h3>
                    {vendor.isVerified && <FiCheckCircle className="text-[#0E9B00] shrink-0" size={16} />}
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[#626A78] dark:text-slate-400 mb-3">
                    <FiStar className="text-yellow-400 fill-yellow-400" size={14} />
                    <span className="font-bold text-[#1D293D] dark:text-white">{vendor.rating ? vendor.rating.toFixed(1) : 'New'}</span>
                    {vendor.reviewCount > 0 && <span>({vendor.reviewCount} Reviews)</span>}
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[#4B566B] dark:text-slate-400 mb-4 truncate">
                    <FiMapPin className="text-[#0E9B00] shrink-0" size={14} />
                    {vendor.address?.city || 'Hyderabad'}
                  </div>

                  <div className="flex gap-2 text-[11px] text-[#1D293D] dark:text-white font-medium mb-5 min-h-[24px]">
                    {vendor.isVerified && (
                      <span className="pl-1 pr-2.5 py-1 bg-[#F0FDF4] dark:bg-slate-800 rounded-full flex items-center gap-1.5">
                        <div className="w-[18px] h-[18px] bg-[#1D293D] dark:bg-slate-700 rounded-full flex items-center justify-center">
                          <FiCheck className="text-white w-3 h-3" strokeWidth={3} />
                        </div>
                        Verified Vendor
                      </span>
                    )}
                  </div>

                  <div className="mt-auto flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800/50">
                    <div className="flex flex-col">
                      <p className="text-[10px] text-[#626A78] dark:text-slate-400 font-bold">Starting</p>
                      <p className="font-bold text-[#1D293D] dark:text-white text-[13px]">{vendor.price || (vendor.pricing?.startingPrice ? `₹${vendor.pricing.startingPrice}` : '₹3 Lakhs')}</p>
                    </div>
                    <Link href={`/vendors/${vendor._id}`} className="px-5 py-2 bg-white dark:bg-slate-900 border border-[#0E9B00] text-[#0E9B00] font-bold text-[11px] rounded-full hover:bg-[#ECFCE6] dark:hover:bg-[#0E9B00]/10 transition-colors">
                      View Profile
                    </Link>
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
