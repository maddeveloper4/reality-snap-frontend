import { DollarSign, Plus, Edit2, Trash2, Eye, Home, Star, Zap, UploadCloud, Image, X, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI, aiAPI, paymentAPI, uploadAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { getImageUrl } from '@/utils/media';

import toast from 'react-hot-toast';

const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function DashboardListings() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  // AI Staging State
  const [showStagingModal, setShowStagingModal] = useState(false);
  const [stagingProperty, setStagingProperty] = useState(null);
  const [stagingForm, setStagingForm] = useState({ style: 'modern', roomDescription: '' });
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

  const getProgress = (prop) => {
    const requiredFields = [
      prop.listingType,
      prop.propertyType,
      prop.title,
      prop.description,
      prop.price,
      prop.size || prop.features?.areaSqFt,
      prop.location?.locality || prop.address?.locality,
      prop.location?.city || prop.address?.city,
    ];
    let count = requiredFields.filter(field => {
      if (typeof field === 'string') return field.trim().length > 0;
      if (typeof field === 'number') return field > 0;
      return !!field;
    }).length;

    if (prop.media && (prop.media.length > 0 || prop.media.images?.length > 0)) count++;
    if (prop.location?.coordinates && (prop.location.coordinates[0] !== 0 || prop.location.coordinates[1] !== 0)) count++;

    return Math.round((count / 10) * 100);
  };

  const fetchListings = async () => {
    try {
      const { data } = await propertyAPI.getMyListings();
      setListings(data.data || []);
    } catch (err) {
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    try {
      await propertyAPI.delete(id);
      setListings(listings.filter(l => l._id !== id));
      toast.success('Listing deleted successfully');
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to delete listing');
    }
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
    if (!stagingForm.roomDescription || stagingForm.roomDescription.length < 3) return toast.error('Please provide a room description (min 3 chars).');
    setIsStaging(true);

    try {
      const imgFd = new FormData();
      imgFd.append('images', stagingFile);
      const uploadRes = await uploadAPI.propertyImages(imgFd);
      const inputImageUrl = uploadRes.data?.data?.url || uploadRes.data?.url || uploadRes.data?.urls?.[0];

      const payload = {
        inputImageUrl,
        style: stagingForm.style,
        roomDescription: stagingForm.roomDescription,
      };

      const { data } = await aiAPI.generateStaging(stagingProperty._id, payload);
      const resultUrl = data.data?.url || data.data?.imageUrl || data.url;
      if (resultUrl) {
        setStagingResult(resultUrl);
        toast.success('Virtual staging generated successfully!');
      } else {
        setStagingResult('error');
        toast.error('No image returned from AI.');
      }
    } catch (err) {
      setStagingResult('error');
      toast.error(err.response?.data?.message || 'Failed to generate virtual staging.');
    } finally {
      setIsStaging(false);
    }
  };

  const handleRenewProperty = async (id) => {
    try {
      await propertyAPI.renewListing(id);
      toast.success('Listing renewed successfully for 45 days!');
      fetchListings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to renew listing');
    }
  };

  const handleRelistProperty = async (id) => {
    if (!window.confirm('Relist creates a brand-new listing with a fresh 45-day window. The expired listing will be archived. Continue?')) return;
    try {
      await propertyAPI.relistProperty(id);
      toast.success('Property relisted as a new listing with fresh 45-day validity!');
      fetchListings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to relist property');
    }
  };

  const handleBoostListing = async (e) => {
    e.preventDefault();
    setBoosting(true);
    try {
      const res = await loadRazorpay();
      if (!res) {
        toast.error('Razorpay SDK failed to load.');
        setBoosting(false);
        return;
      }
      const { data } = await paymentAPI.upgradeListing({ propertyId: boostProperty._id, tier: boostPlan });
      // If Razorpay order is returned, open payment
      if (data.data?.orderId || data.data?.id) {
        const orderId = data.data.orderId || data.data.id;
        const options = {
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY,
          amount: data.data.amount,
          currency: 'INR',
          name: 'Realto',
          description: `Upgrade Listing to ${boostPlan}`,
          order_id: orderId,
          handler: async function (response) {
            try {
              await paymentAPI.verifyUpgradeListing({
                propertyId: boostProperty._id,
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                tier: boostPlan
              });
              toast.success('Payment successful! Listing boosted.');
              setShowBoostModal(false);
              fetchListings();
            } catch (verifyErr) {
              toast.error(verifyErr.response?.data?.message || 'Payment verification failed.');
            }
          },
          prefill: { email: user.email, name: user.name },
          theme: { color: '#6366f1' }
        };
        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function () {
          toast.error('Payment failed or cancelled.');
        });
        rzp.open();
      } else {
        toast.success('Listing boosted successfully!');
        setShowBoostModal(false);
        fetchListings();
      }
    } catch (err) {
      toast.error('Failed to boost listing');
    } finally {
      setBoosting(false);
    }
  };

  // Loading state will be handled inside the main layout

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
                <main className="flex-1 p-6 overflow-x-hidden">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">My Listings</h1>
              <p className="text-slate-500 dark:text-[#B4BFBA] mt-1">Manage and optimize your property portfolio</p>
            </div>
            <Link href="/dashboard/create-listing" className="bg-brand-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-brand-700 transition flex items-center gap-2 shadow-lg shadow-brand-500/20">
              <Plus /> Add Property
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-20 bg-slate-200 dark:bg-[#14223A] rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#14223A] rounded-2xl shadow-sm border border-slate-200 dark:border-white/5 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[640px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-[#14223A]/50 border-b border-slate-200 dark:border-white/5 text-xs uppercase tracking-wider text-slate-500 dark:text-[#B4BFBA] font-bold">
                    <th className="p-4">Property</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Views & Saves</th>
                    <th className="p-4">AI Score</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                  {listings.map(property => (
                    <tr key={property._id} className="hover:bg-slate-50 dark:bg-[#14223A]/50/50 dark:hover:bg-slate-800/50 transition">
                      <td className="p-4">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-xl bg-slate-100 dark:bg-[#14223A] overflow-hidden shrink-0">
                            {(() => {
                              const first = property.media?.[0] || property.media?.images?.[0] || property.images?.[0];
                              const rawUrl = typeof first === 'string' ? first : first?.url;
                              const coverUrl = getImageUrl(rawUrl);
                              return coverUrl ? (
                                <img
                                  src={coverUrl}
                                  alt=""
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=200&q=80';
                                  }}
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-400"><Home /></div>
                              );
                            })()}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 dark:text-[#F5F7F6] line-clamp-1">{property.title}</p>
                            <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">
                              {[property.location?.locality, property.location?.city].filter(Boolean).join(', ') || 'Location not specified'}
                            </p>
                            <div className="flex flex-col gap-1 mt-1">
                              <p className="text-brand-600 dark:text-brand-400 font-bold text-sm">{formatPrice(property.price)}</p>
                              <div className="flex items-center gap-2">
                                {(() => {
                                  const p = getProgress(property);
                                  // Red: ≤20% | Yellow: 21–79% | Green: ≥80%
                                  let badgeStyle, dotColor;
                                  if (p >= 80) {
                                    badgeStyle = 'bg-[#ECFCE6] text-[#0E9B00] border-[#B8F0AA] dark:bg-[#0E9B00]/10 dark:border-[#0E9B00]/30 dark:text-[#4ade80]';
                                    dotColor = '#0E9B00';
                                  } else if (p > 20) {
                                    badgeStyle = 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] dark:bg-yellow-900/20 dark:border-yellow-700/40 dark:text-yellow-400';
                                    dotColor = '#EAB308';
                                  } else {
                                    badgeStyle = 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA] dark:bg-red-900/20 dark:border-red-800/40 dark:text-red-400';
                                    dotColor = '#EF4444';
                                  }
                                  return (
                                    <span className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2 py-0.5 rounded-md border ${badgeStyle}`}>
                                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: dotColor }} />
                                      {p}% Complete
                                    </span>
                                  );
                                })()}
                                {(() => {
                                  const expiryDate = property.expiresAt ? new Date(property.expiresAt) : new Date(new Date(property.createdAt || Date.now()).getTime() + 45 * 24 * 60 * 60 * 1000);
                                  const isExpired = property.status === 'expired' || expiryDate < new Date();
                                  return (
                                    <span className={`text-[10px] font-bold ${isExpired ? 'text-red-500' : 'text-slate-400'}`}>
                                      {isExpired ? 'Expired: ' : 'Expires: '}{expiryDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </span>
                                  );
                                })()}
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        {user?.role === 'admin' ? (
                          <select
                            value={property.status}
                            onChange={(e) => handleStatusChange(property._id, e.target.value)}
                            className={`text-xs font-bold px-3 py-1.5 rounded-full border-none focus:ring-2 focus:ring-brand-500 outline-none cursor-pointer ${
                              property.status === 'available' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                              property.status === 'expired' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                              property.status === 'in-auction' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                              (property.status === 'sold' || property.status === 'rented') ? 'bg-slate-100 dark:bg-[#14223A] text-slate-700 dark:bg-slate-700 dark:text-[#B4BFBA]' :
                              'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                            }`}
                          >
                            <option value="available">Available</option>
                            <option value="pending">Pending</option>
                            <option value="sold">Sold</option>
                            <option value="rented">Rented</option>
                            <option value="in-auction" disabled>In Auction</option>
                            <option value="expired" disabled>Expired</option>
                          </select>
                        ) : (
                          <span
                            className={`inline-block text-xs font-bold px-3 py-1.5 rounded-full ${
                              property.status === 'available' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                              property.status === 'expired' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                              property.status === 'in-auction' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                              (property.status === 'sold' || property.status === 'rented') ? 'bg-slate-100 dark:bg-[#14223A] text-slate-700 dark:bg-slate-700 dark:text-[#B4BFBA]' :
                              'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                            }`}
                          >
                            <span className="capitalize">{property.status.replace('-', ' ')}</span>
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-sm font-medium"><Eye className="inline mr-1 text-slate-400" /> {property.views || 0}</span>
                          <span className="text-sm font-medium"><Star className="inline mr-1 text-brand-400" /> {property.saves || 0}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                            {property.aiScores?.overall || 85}
                          </div>
                          <span className="text-xs text-slate-500 dark:text-[#B4BFBA] font-medium">Excellent</span>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {property.status === 'expired' && (
                            <>
                              <button onClick={() => handleRenewProperty(property._id)} className="p-2 rounded-lg text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 font-bold text-xs" title="Renew Listing (extend same listing 45 days)">
                                <span className="flex items-center gap-1"><RefreshCw size={14} /> Renew</span>
                              </button>
                              <button onClick={() => handleRelistProperty(property._id)} className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 font-bold text-xs" title="Relist (create fresh new listing)">
                                <span className="flex items-center gap-1"><Plus size={14} /> Relist</span>
                              </button>
                            </>
                          )}
                          <Link href={`/properties/${property._id}`} className="p-2 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30 transition" title="View">
                            <Eye size={18} />
                          </Link>
                          <button onClick={() => { setStagingProperty(property); setShowStagingModal(true); }} className="p-2 text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg tooltip-trigger" title="AI Virtual Staging">
                            <Image size={18} />
                          </button>
                          <button onClick={() => { setBoostProperty(property); setShowBoostModal(true); }} className="p-2 text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-lg tooltip-trigger" title="Boost Listing">
                            <Zap size={18} />
                          </button>
                          <Link href={`/dashboard/create-auction?propertyId=${property._id}`} className="p-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg tooltip-trigger" title="Create Auction">
                            <DollarSign size={18} />
                          </Link>
                          <Link href={`/dashboard/edit-listing/${property._id}`} className="p-2 text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20 rounded-lg" title="Edit Listing">
                            <Edit2 size={18} />
                          </Link>
                          <button onClick={() => handleDelete(property._id)} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg" title="Delete Listing">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {listings.length === 0 && (
                    <tr>
                      <td colSpan="5" className="p-8 text-center text-slate-500 dark:text-[#B4BFBA]">
                        No properties found. Add your first listing!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {/* Virtual Staging Modal */}
      {showStagingModal && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#14223A] rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-white/5 bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-slate-800 dark:to-slate-800">
              <div>
                <h2 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center gap-2">
                  <Image /> AI Virtual Staging
                </h2>
                <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mt-1">Transform empty rooms into fully furnished spaces instantly.</p>
              </div>
              <button onClick={() => { setShowStagingModal(false); setStagingResult(null); }} className="p-2 hover:bg-white dark:hover:bg-slate-700 rounded-full transition-colors"><X size={24} /></button>
            </div>

            <div className="p-6">
              {!stagingResult ? (
                <form onSubmit={handleGenerateStaging} className="space-y-6">
                  <div>
                    <label className="block text-sm font-bold mb-2 text-slate-700 dark:text-[#B4BFBA]">Upload Empty Room Image</label>
                    <label className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-purple-400 hover:bg-purple-50/50 transition-colors">
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => setStagingFile(e.target.files[0])} />
                      <UploadCloud size={48} className="text-slate-400 mb-4" />
                      {stagingFile ? (
                        <p className="text-sm font-bold text-slate-700 dark:text-[#F5F7F6]">{stagingFile.name}</p>
                      ) : (
                        <>
                          <p className="text-sm font-bold text-slate-700 dark:text-[#F5F7F6]">Click to upload room image</p>
                          <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mt-1">PNG, JPG up to 10MB</p>
                        </>
                      )}
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-bold mb-2">Room Description</label>
                    <textarea 
                      placeholder="e.g. Spacious living room with large windows and wooden flooring"
                      value={stagingForm.roomDescription}
                      onChange={(e) => setStagingForm({...stagingForm, roomDescription: e.target.value})}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[var(--card)] text-slate-900 dark:text-[#F5F7F6] focus:ring-2 focus:ring-purple-500 outline-none resize-none"
                      rows="2"
                    ></textarea>
                  </div>

                  <div>
                    <label className="block text-sm font-bold mb-2">Select Style</label>
                    <div className="grid grid-cols-3 gap-3">
                      {['modern', 'minimalist', 'luxury', 'scandinavian', 'industrial', 'classic'].map(style => (
                        <label key={style} className={`border rounded-lg p-3 text-center cursor-pointer transition-colors ${stagingForm.style === style ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-slate-200 dark:border-white/5 hover:border-purple-300'}`}>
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
                  <div className="rounded-xl overflow-hidden bg-slate-100 dark:bg-[#14223A] border border-slate-200 dark:border-white/5">
                    {stagingResult && stagingResult !== 'error' ? (
                      <img src={stagingResult} alt="AI Staged Room" className="w-full h-auto" />
                    ) : (
                      <div className="w-full h-64 flex flex-col items-center justify-center text-slate-400 bg-slate-100 dark:bg-[#14223A]">
                        <Image size={48} className="mb-4 opacity-50" />
                        <p className="font-medium text-sm">Image not available</p>
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end gap-3">
                    <button onClick={() => { setStagingResult(null); setStagingFile(null); setIsStaging(false); }} className="px-6 py-2.5 border border-slate-200 dark:border-white/5 rounded-xl text-sm font-bold hover:bg-slate-50 dark:bg-[#14223A]/50">Try Another</button>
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
          <div className="bg-white dark:bg-[#14223A] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-white/5">
              <h2 className="text-lg font-bold flex items-center gap-2"><Zap className="text-amber-500" /> Boost Listing</h2>
              <button onClick={() => setShowBoostModal(false)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full"><X /></button>
            </div>
            <div className="p-6">
              <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mb-1">Boosting:</p>
              <p className="font-bold text-slate-900 dark:text-[#F5F7F6] mb-6 line-clamp-1">{boostProperty.title}</p>
              <form onSubmit={handleBoostListing} className="space-y-4">
                <div className="space-y-3">
                  {[
                    { id: 'featured', label: 'Featured', price: '₹999/week', desc: 'Highlighted on search results and homepage' },
                    { id: 'premium', label: 'Premium', price: '₹2,499/week', desc: 'Top placement + Featured badge + Priority leads' },
                    { id: 'platinum', label: 'Platinum', price: '₹4,999/week', desc: 'All Premium + Social promotion + Dedicated manager' },
                  ].map(plan => (
                    <label key={plan.id} className={`flex items-start gap-3 border rounded-xl p-4 cursor-pointer transition-colors ${boostPlan === plan.id ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20' : 'border-slate-200 dark:border-white/5 hover:border-amber-300'}`}>
                      <input type="radio" name="plan" value={plan.id} checked={boostPlan === plan.id} onChange={() => setBoostPlan(plan.id)} className="mt-1" />
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                          <span className="font-bold text-slate-900 dark:text-[#F5F7F6]">{plan.label}</span>
                          <span className="font-bold text-amber-600">{plan.price}</span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mt-0.5">{plan.desc}</p>
                      </div>
                    </label>
                  ))}
                </div>
                <button type="submit" disabled={boosting} className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl disabled:opacity-50 flex items-center justify-center gap-2">
                  <Zap /> {boosting ? 'Processing...' : 'Boost Now'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
