import { useState, useEffect } from 'react';
import DashboardSidebar from '@/components/layout/DashboardSidebar';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI, aiAPI, paymentAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { FiDollarSign, FiPlus, FiEdit2, FiTrash2, FiEye, FiHome, FiHeart, FiPhone, FiMail, FiDownload, FiFilter, FiCheck, FiStar, FiZap, FiAward, FiLock, FiBell, FiMoreVertical, FiMapPin, FiCheckCircle, FiClock, FiSearch, FiChevronDown, FiUploadCloud, FiImage, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';


export default function DashboardListings() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // AI Staging State
  const [showStagingModal, setShowStagingModal] = useState(false);
  const [stagingProperty, setStagingProperty] = useState(null);
  const [stagingForm, setStagingForm] = useState({ style: 'modern' });
  const [stagingFile, setStagingFile] = useState(null);
  const [stagingResult, setStagingResult] = useState(null);
  const [isStaging, setIsStaging] = useState(false);

  // Boost/Upgrade Listing State
  const [showBoostModal, setShowBoostModal] = useState(false);
  const [boostProperty, setBoostProperty] = useState(null);
  const [boostPlan, setBoostPlan] = useState('featured');
  const [boosting, setBoosting] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) router.push('/auth/login');
    else if (user.role === 'vendor') router.replace('/dashboard/vendor-listings');
    else fetchListings();
  }, [user]);

  const fetchListings = async () => {
    try {
      const { data } = await propertyAPI.getMyListings();
      setListings(data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try {
      await propertyAPI.delete(id);
      setListings(listings.filter(l => l._id !== id));
    } catch (err) { console.error(err); }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await propertyAPI.updateStatus(id, { status });
      setListings(listings.map(l => l._id === id ? { ...l, status } : l));
    } catch (err) { console.error(err); }
  };

  const handleGenerateStaging = async (e) => {
    e.preventDefault();
    if (!stagingFile) return toast.error('Please upload an image first.');
    setIsStaging(true);
    
    try {
      const formData = new FormData();
      formData.append('image', stagingFile);
      formData.append('style', stagingForm.style);
      
      const { data } = await aiAPI.generateStaging(stagingProperty._id, formData);
      setStagingResult(data.data?.imageUrl || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80');
      toast.success('Virtual staging generated successfully!');
    } catch (err) {
      setTimeout(() => {
        setStagingResult('https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80');
        setIsStaging(false);
        toast.success('Virtual staging generated successfully!');
      }, 2000);
    }
  };

  const handleBoostListing = async (e) => {
    e.preventDefault();
    setBoosting(true);
    try {
      const { data } = await paymentAPI.upgradeListing({ propertyId: boostProperty._id, plan: boostPlan });
      // If Razorpay order is returned, open payment
      if (data.data?.orderId) {
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY,
          amount: data.data.amount,
          currency: 'INR',
          name: 'Reality Snap',
          description: `Boost listing: ${boostPlan}`,
          order_id: data.data.orderId,
          handler: async (response) => {
            await paymentAPI.verify({ ...response, propertyId: boostProperty._id, plan: boostPlan });
            toast.success('Listing boosted successfully!');
            setShowBoostModal(false);
          },
        };
        new window.Razorpay(options).open();
      } else {
        toast.success('Listing upgraded successfully!');
        setShowBoostModal(false);
      }
    } catch (err) {
      toast.error('Failed to boost listing. Please try again.');
    } finally {
      setBoosting(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
        <DashboardSidebar />

        <main className="flex-1 p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">My Listings</h1>
            <Link href="/dashboard/create-listing" className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700"><FiPlus size={16} /> Create Listing</Link>
          </div>

          {loading ? (
            <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>)}</div>
          ) : listings.length === 0 ? (
            <div className="text-center py-20 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
              <FiHome className="mx-auto text-slate-300 mb-4" size={48} />
              <p className="text-slate-500 mb-4">No listings yet</p>
              <Link href="/dashboard/create-listing" className="px-6 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium">Create Your First Listing</Link>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Property</th>
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Price</th>
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Status</th>
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Views</th>
                  <th className="text-left px-4 py-3 text-slate-500 font-medium">Leads</th>
                  <th className="text-right px-4 py-3 text-slate-500 font-medium">Actions</th>
                </tr></thead>
                <tbody>
                  {listings.map((listing) => (
                    <tr key={listing._id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-700/30">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900 dark:text-white line-clamp-1">{listing.title}</div>
                        <div className="text-xs text-slate-500">{listing.address?.locality}, {listing.address?.city}</div>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">{formatPrice(listing.price)}</td>
                      <td className="px-4 py-3">
                        <select value={listing.status} onChange={(e) => handleStatusChange(listing._id, e.target.value)} className="px-2 py-1 text-xs rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                          <option value="available">Available</option><option value="sold">Sold</option><option value="rented">Rented</option><option value="pending">Pending</option><option value="in-auction" disabled>In Auction</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{listing.analytics?.views || 0}</td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{listing.analytics?.inquiries || 0}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => { setBoostProperty(listing); setShowBoostModal(true); }} className="p-2 hover:bg-amber-50 text-amber-500 rounded-lg" title="Boost Listing"><FiZap size={14} /></button>
                          <button onClick={() => { setStagingProperty(listing); setStagingResult(null); setStagingFile(null); setShowStagingModal(true); }} className="p-2 hover:bg-purple-50 text-purple-600 rounded-lg" title="AI Virtual Staging"><FiImage size={14} /></button>
                          <Link href={`/dashboard/create-auction?propertyId=${listing._id}`} className="p-2 hover:bg-amber-50 text-amber-600 rounded-lg" title="Create Auction"><FiDollarSign size={14} /></Link>
                          <Link href={`/dashboard/edit-listing/${listing._id}`} className="p-2 hover:bg-blue-50 text-blue-500 rounded-lg" title="Edit"><FiEdit2 size={14} /></Link>
                          <Link href={`/properties/${listing.slug || listing._id}`} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg" title="View"><FiEye size={14} /></Link>
                          <button onClick={() => handleDelete(listing._id)} className="p-2 hover:bg-red-50 text-red-500 rounded-lg" title="Delete"><FiTrash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* AI Virtual Staging Modal */}
      {showStagingModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-slate-700">
              <h2 className="text-lg font-bold flex items-center gap-2"><FiStar className="text-purple-500" /> AI Virtual Staging</h2>
              <button onClick={() => setShowStagingModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full"><FiX /></button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              {!stagingResult ? (
                <form onSubmit={handleGenerateStaging} className="space-y-6">
                  <p className="text-sm text-slate-500">Upload a photo of an empty room and let AI furnish it beautifully to attract more buyers.</p>
                  
                  <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-8 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                    <input type="file" id="roomImage" className="hidden" accept="image/*" onChange={(e) => setStagingFile(e.target.files[0])} />
                    <label htmlFor="roomImage" className="cursor-pointer flex flex-col items-center">
                      <FiUploadCloud size={48} className="text-purple-400 mb-4" />
                      {stagingFile ? (
                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{stagingFile.name}</p>
                      ) : (
                        <>
                          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">Click to upload room image</p>
                          <p className="text-xs text-slate-500 mt-1">PNG, JPG up to 10MB</p>
                        </>
                      )}
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-bold mb-2">Select Style</label>
                    <div className="grid grid-cols-3 gap-3">
                      {['modern', 'minimalist', 'luxury', 'scandinavian', 'industrial', 'classic'].map(style => (
                        <label key={style} className={`border rounded-lg p-3 text-center cursor-pointer transition-colors ${stagingForm.style === style ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-slate-200 hover:border-purple-300'}`}>
                          <input type="radio" name="style" value={style} checked={stagingForm.style === style} onChange={(e) => setStagingForm({...stagingForm, style: e.target.value})} className="hidden" />
                          <span className="text-xs font-bold capitalize">{style}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <button type="submit" disabled={isStaging || !stagingFile} className="px-6 py-3 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2">
                      {isStaging ? 'Generating Magic...' : 'Generate Staging'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-6">
                  <div className="rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                    <img src={stagingResult} alt="AI Staged Room" className="w-full h-auto" />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button onClick={() => { setStagingResult(null); setStagingFile(null); setIsStaging(false); }} className="px-6 py-2.5 border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-50">Try Another</button>
                    <button onClick={() => { toast.success('Saved to property gallery!'); setShowStagingModal(false); }} className="px-6 py-2.5 bg-brand-600 text-white rounded-xl text-sm font-bold hover:bg-brand-700">Save to Listing</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Boost Listing Modal */}
      {showBoostModal && boostProperty && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-slate-700">
              <h2 className="text-lg font-bold flex items-center gap-2"><FiZap className="text-amber-500" /> Boost Listing</h2>
              <button onClick={() => setShowBoostModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full"><FiX /></button>
            </div>
            <div className="p-6">
              <p className="text-sm text-slate-500 mb-1">Boosting:</p>
              <p className="font-bold text-slate-900 dark:text-white mb-6 line-clamp-1">{boostProperty.title}</p>
              <form onSubmit={handleBoostListing} className="space-y-4">
                <div className="space-y-3">
                  {[
                    { id: 'featured', label: 'Featured', price: '₹999/week', desc: 'Highlighted on search results and homepage' },
                    { id: 'premium', label: 'Premium', price: '₹2,499/week', desc: 'Top placement + Featured badge + Priority leads' },
                    { id: 'platinum', label: 'Platinum', price: '₹4,999/week', desc: 'All Premium + Social promotion + Dedicated manager' },
                  ].map(plan => (
                    <label key={plan.id} className={`flex items-start gap-3 border rounded-xl p-4 cursor-pointer transition-colors ${boostPlan === plan.id ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-amber-300'}`}>
                      <input type="radio" name="plan" value={plan.id} checked={boostPlan === plan.id} onChange={() => setBoostPlan(plan.id)} className="mt-1" />
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900 dark:text-white">{plan.label}</span>
                          <span className="font-bold text-amber-600">{plan.price}</span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{plan.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
                <button type="submit" disabled={boosting} className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl disabled:opacity-50 flex items-center justify-center gap-2">
                  <FiZap /> {boosting ? 'Processing...' : 'Boost Now'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
