import { MapPin, Heart, CheckCircle, Star, Check } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { userAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { getCategoryName } from '@/utils/dashboardNav';
import { getImageUrl } from '@/utils/media';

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
    <div className="bg-white dark:bg-[#14223A] min-h-screen pb-12">
      {/* Hero Section */}
      <div className="w-full overflow-hidden flex items-center justify-center bg-slate-900">
        <img 
          src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/vendors-bg.png" 
          alt="Saved Vendors Banner" 
          className="w-full h-auto max-h-[360px] object-cover object-center"
        />
      </div>

      <div className="w-full px-4 lg:px-8 mt-10">
        <h2 className="text-xl font-semibold text-[#1D293D] dark:text-[#F5F7F6] mb-6">{vendors.length} Saved Vendors</h2>

        {loading && vendors.length === 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-[#14223A] rounded-xl overflow-hidden animate-pulse border border-[#E6E9ED]">
                <div className="h-44 bg-slate-200 dark:bg-slate-700"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
                  <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : vendors.length === 0 ? (
          <div className="text-center py-20 bg-[#F4F6F9] dark:bg-[#14223A] rounded-xl border border-[#E6E9ED] dark:border-white/5">
            <Star className="mx-auto text-slate-300 dark:text-slate-500 mb-4" size={48} />
            <h3 className="text-lg font-semibold text-[#1D293D] dark:text-[#F5F7F6] mb-2">No Saved Vendors</h3>
            <p className="text-[#626A78] dark:text-[#B4BFBA] mb-6">You haven't saved any vendors yet.</p>
            <Link href="/vendors" className="px-6 py-2.5 bg-[#0E9B00] hover:bg-[#0F7715] text-white font-medium rounded-full transition-colors">
              Browse Vendors
            </Link>
          </div>
        ) : (
          <div className="flex flex-wrap gap-[24px] mb-10">
            {vendors.map((vendor) => (
              <div key={vendor._id} className="w-full sm:w-[413px] bg-white dark:bg-[#14223A] rounded-[20px] p-[20px] border border-[#E6E9ED] dark:border-white/5 shadow-sm hover:shadow-lg transition-shadow flex flex-col gap-[12px] group relative shrink-0">

                {/* Top Image */}
                <div className="h-[275px] w-full bg-slate-200 dark:bg-slate-700 relative rounded-[12px] overflow-hidden shrink-0">
                  <img src={getImageUrl(vendor.coverImage || vendor.banner || vendor.image || vendor.logo) || 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600&q=80'} alt={vendor.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-3 left-3 bg-[#F0FDF4] px-3 py-1.5 rounded-full shadow-sm flex items-center">
                    <span className="text-[11px] font-bold text-[#1D293D]">{getCategoryName(vendor.category)}</span>
                  </div>
                  <button 
                    onClick={(e) => handleUnsave(e, vendor._id)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-colors bg-white text-[#FF1F2A] shadow-md hover:bg-rose-50"
                    title="Remove from saved"
                  >
                    <Heart size={16} className="fill-[#FF1F2A]" />
                  </button>
                </div>

                {/* Bottom Info */}
                <div className="flex-1 flex flex-col bg-white dark:bg-[#14223A]">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-[18px] font-bold text-[#1D293D] dark:text-[#F5F7F6] truncate pr-2">{vendor.name}</h3>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-[#626A78] dark:text-[#B4BFBA] mb-3">
                    <Star className="text-[#FFB800] fill-[#FFB800]" size={14} />
                    <span className="font-bold text-[#1D293D] dark:text-[#F5F7F6]">{vendor.rating ? vendor.rating.toFixed(1) : 'New'}</span>
                    <span>({vendor.reviewCount || 0} Reviews)</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[13px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-4 truncate">
                    <MapPin className="text-[#0E9B00] shrink-0" size={14} />
                    {vendor.address?.city || vendor.city || 'Hyderabad'}
                  </div>

                  <div className="flex gap-2 text-[11px] text-[#1D293D] dark:text-[#F5F7F6] font-bold mb-5 min-h-[24px]">
                    {vendor.isVerified && (
                      <span className="pl-1.5 pr-3 py-1.5 bg-[#F0FDF4] dark:bg-[#14223A] rounded-full flex items-center gap-1.5">
                        <div className="w-[18px] h-[18px] bg-[#1D293D] dark:bg-slate-700 rounded-full flex items-center justify-center">
                          <Check className="text-white w-3 h-3" strokeWidth={4} />
                        </div>
                        Verified Vendor
                      </span>
                    )}
                    {vendor.projectsCompleted ? (
                      <span className="pl-1.5 pr-3 py-1.5 bg-[#F0FDF4] dark:bg-[#14223A] rounded-full flex items-center gap-1.5">
                        <div className="w-[18px] h-[18px] bg-[#1D293D] dark:bg-slate-700 rounded-full flex items-center justify-center">
                          <Check className="text-white w-3 h-3" strokeWidth={4} />
                        </div>
                        {vendor.projectsCompleted}+ Projects
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-auto flex justify-between items-center pt-4 border-t border-dashed border-[#E6E9ED] dark:border-white/5">
                    <div className="flex flex-col">
                      <p className="text-[11px] text-[#626A78] font-bold">Starting</p>
                      <p className="font-bold text-[#1D293D] dark:text-[#F5F7F6] text-[16px]">
                        {(() => {
                          const p = vendor.pricing?.startingPrice || vendor.price;
                          if (!p) return 'On Request';
                          if (p >= 10000000) return `₹${(p / 10000000).toFixed(1).replace(/\.0$/, '')} Cr`;
                          if (p >= 100000) return `₹${(p / 100000).toFixed(1).replace(/\.0$/, '')} Lakhs`;
                          return `₹${p.toLocaleString('en-IN')}`;
                        })()}
                      </p>
                    </div>
                    <Link href={`/vendors/${vendor._id}`} className="px-6 py-2 bg-white dark:bg-[#14223A] border border-[#0E9B00] text-[#0E9B00] font-bold text-[12px] rounded-2xl hover:bg-[#ECFCE6] transition-colors">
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
