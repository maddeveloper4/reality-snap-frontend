import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { vendorAPI } from '@/services/api';
import { VENDOR_CATEGORIES } from '@/utils/dashboardNav';
import { FiEye, FiEdit2, FiTrash2, FiPlus, FiCalendar, FiX, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function VendorListingsPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Slot Management State
  const [showSlotModal, setShowSlotModal] = useState(false);
  const [activeVendorId, setActiveVendorId] = useState(null);
  const [slots, setSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [newSlot, setNewSlot] = useState({ date: '', timeSlot: '' });

  const handleOpenSlots = async (vendorId) => {
    setActiveVendorId(vendorId);
    setShowSlotModal(true);
    setSlotsLoading(true);
    try {
      const res = await vendorAPI.getSlots(vendorId);
      setSlots(res.data?.data?.slots || []);
    } catch (err) {
      toast.error('Failed to load slots');
    } finally {
      setSlotsLoading(false);
    }
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    if (!newSlot.date || !newSlot.timeSlot) return toast.error('Fill all fields');
    try {
      await vendorAPI.addSlots(activeVendorId, { slots: [newSlot] });
      toast.success('Slot added successfully');
      setNewSlot({ date: '', timeSlot: '' });
      const res = await vendorAPI.getSlots(activeVendorId);
      setSlots(res.data?.data?.slots || []);
    } catch (err) {
      toast.error('Failed to add slot');
    }
  };

  const handleDeleteSlot = async (slotId) => {
    if (!confirm('Are you sure you want to delete this slot?')) return;
    try {
      await vendorAPI.deleteSlot(activeVendorId, slotId);
      toast.success('Slot deleted successfully');
      setSlots(slots.filter(s => s._id !== slotId));
    } catch (err) {
      toast.error('Failed to delete slot');
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push('/auth/login?redirect=/dashboard/vendor-listings');
      return;
    }
    if (user.role !== 'vendor') {
      router.push('/dashboard');
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const { data } = await vendorAPI.getMyListings();
        if (cancelled) return;
        setListings(data.data || []);
      } catch (err) {
        if (!cancelled) setError(err?.response?.data?.message || 'Failed to load listings');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [user, authLoading, router]);

  if (authLoading || !user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
        
        <main className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">My Listings</h1>
              <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Manage your vendor service listings.</p>
            </div>
            <Link href="/dashboard/vendor-listing" className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
              <FiPlus size={16} /> Create Listing
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] overflow-hidden">
            {loading ? (
              <div className="p-6 text-sm text-slate-500 dark:text-[#B4BFBA]">Loading listings...</div>
            ) : error ? (
              <div className="p-6 text-sm text-orange-600">{error}</div>
            ) : listings.length === 0 ? (
              <div className="p-10 text-center text-slate-500 dark:text-[#B4BFBA]">
                No listings yet. Create your first vendor listing!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#101D33]">
                      <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-[#B4BFBA]">Business</th>
                      <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-[#B4BFBA]">Category</th>
                      <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-[#B4BFBA]">Rating</th>
                      <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-[#B4BFBA]">Reviews</th>
                      <th className="text-left px-4 py-3 font-medium text-slate-500 dark:text-[#B4BFBA]">Status</th>
                      <th className="text-right px-4 py-3 font-medium text-slate-500 dark:text-[#B4BFBA]">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {listings.map((listing) => (
                      <tr key={listing._id} className="border-b border-slate-100 dark:border-white/5/60">
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-[#F5F7F6]">{listing.name}</td>
                        <td className="px-4 py-3 text-slate-600 dark:text-[#B4BFBA]">
                          {VENDOR_CATEGORIES.find((c) => c.id === listing.category)?.name || listing.category}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-[#B4BFBA] flex items-center gap-1">
                          <FiStar className="text-amber-400 fill-amber-400" size={14} /> 
                          {listing.rating || 0}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-[#B4BFBA]">{listing.reviewCount || 0}</td>
                        <td className="px-4 py-3">
                          {listing.status === 'draft' ? (
                            <span className="inline-flex items-center rounded-md bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-800 ring-1 ring-inset ring-yellow-600/20">Draft</span>
                          ) : (
                            <span className="inline-flex items-center rounded-md bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">Active</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => handleOpenSlots(listing._id)} className="p-2 rounded-lg text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20" title="Manage Slots">
                              <FiCalendar size={14} />
                            </button>
                            <Link href={`/vendors/${listing._id}`} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg text-slate-500 dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-white dark:bg-[#101D33]" title="View public listing">
                              <FiEye size={14} />
                            </Link>
                            <Link href={`/dashboard/vendor-listing?id=${listing._id}`} className="p-2 rounded-lg text-slate-500 dark:text-[#B4BFBA] hover:bg-slate-100 dark:hover:bg-white dark:bg-[#101D33]" title="Edit">
                              <FiEdit2 size={14} />
                            </Link>
                            <button className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10" title="Delete" disabled>
                              <FiTrash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {showSlotModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowSlotModal(false)}>
          <div className="bg-white dark:bg-[#14223A] rounded-2xl p-8 w-full max-w-lg shadow-2xl transform transition-all" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[#1D293D]">Manage Consultation Slots</h3>
              <button onClick={() => setShowSlotModal(false)} className="text-slate-400 hover:text-slate-600 dark:text-[#B4BFBA]"><FiX size={24} /></button>
            </div>
            
            <form onSubmit={handleAddSlot} className="flex gap-2 mb-6">
              <input type="date" value={newSlot.date} onChange={e => setNewSlot({...newSlot, date: e.target.value})} className="px-3 py-2 border rounded-lg text-sm w-full" required />
              <input type="text" placeholder="e.g. 10:00 AM - 11:00 AM" value={newSlot.timeSlot} onChange={e => setNewSlot({...newSlot, timeSlot: e.target.value})} className="px-3 py-2 border rounded-lg text-sm w-full" required />
              <button type="submit" className="px-4 py-2 bg-[#0E9B00] text-white rounded-lg text-sm font-bold flex items-center shrink-0 hover:bg-[#0F7715]"><FiPlus /></button>
            </form>

            <div>
              <h4 className="text-sm font-bold mb-3 text-slate-700 dark:text-[#B4BFBA]">Existing Slots</h4>
              {slotsLoading ? (
                <p className="text-sm text-slate-500 dark:text-[#B4BFBA]">Loading...</p>
              ) : slots.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-[#B4BFBA] bg-slate-50 dark:bg-[#14223A]/50 p-4 rounded-lg text-center">No slots available</p>
              ) : (
                <div className="space-y-2 max-h-[300px] overflow-y-auto">
                  {slots.map(s => (
                    <div key={s._id} className="flex justify-between items-center p-3 border rounded-xl">
                      <div>
                        <div className="text-sm font-bold">{new Date(s.date).toLocaleDateString()}</div>
                        <div className="text-xs text-slate-500 dark:text-[#B4BFBA]">{s.timeSlot}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`text-xs px-2 py-1 rounded-full ${s.isBooked ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                          {s.isBooked ? 'Booked' : 'Available'}
                        </span>
                        {!s.isBooked && (
                          <button onClick={() => handleDeleteSlot(s._id)} className="text-slate-400 hover:text-red-500" title="Delete Slot">
                            <FiTrash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
