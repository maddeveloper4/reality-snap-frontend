import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { vendorAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiCalendar, FiClock, FiPlus, FiTrash2, FiLoader } from 'react-icons/fi';
import EmptyState from '@/components/common/EmptyState';

export default function VendorSlotsDashboard() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [vendorId, setVendorId] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSlot, setNewSlot] = useState({ date: '', timeSlot: '' });

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth/login');
    if (user?.role === 'vendor') {
      fetchVendorAndSlots();
    } else if (user) {
      router.push('/dashboard');
    }
  }, [user, authLoading]);

  const fetchVendorAndSlots = async () => {
    try {
      setLoading(true);
      // Fetch vendor listing to get the ID
      const profileRes = await vendorAPI.getMyListings();
      if (profileRes.data?.data && profileRes.data.data.length > 0) {
        const id = profileRes.data.data[0]._id;
        setVendorId(id);
        
        // Fetch slots
        const slotsRes = await vendorAPI.getSlots(id);
        setSlots(slotsRes.data?.data?.slots || []);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load slots');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    if (!vendorId) return;
    try {
      await vendorAPI.addSlots(vendorId, { slots: [newSlot] });
      toast.success('Slot added successfully');
      setShowAddModal(false);
      setNewSlot({ date: '', timeSlot: '' });
      fetchVendorAndSlots(); // refresh
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to add slot');
    }
  };

  const handleDeleteSlot = async (slotId) => {
    if (!confirm('Are you sure you want to delete this slot?')) return;
    try {
      await vendorAPI.deleteSlot(vendorId, slotId);
      toast.success('Slot deleted successfully');
      setSlots(slots.filter(s => s._id !== slotId));
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete slot');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[var(--rt-bg-page)] flex items-center justify-center">
        <FiLoader className="animate-spin text-brand-600" size={32} />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Manage Slots · Dashboard</title>
      </Head>
      
      <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)] p-4 lg:p-8 max-w-[1400px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">Consultation Slots</h1>
            <p className="text-sm text-slate-500 dark:text-[#B4BFBA] mt-1">Manage your availability for clients to book consultations.</p>
          </div>
          
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold text-sm transition-colors shadow-sm"
          >
            <FiPlus size={18} /> Add New Slot
          </button>
        </div>

        {slots.length > 0 ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {slots.map(slot => (
              <div key={slot._id} className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-5 shadow-sm hover:shadow-md transition-shadow relative group">
                <div className="flex justify-between items-start mb-4">
                  <div className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${slot.status === 'available' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-slate-100 text-slate-600 dark:bg-[#14223A] dark:text-[#B4BFBA]'}`}>
                    {slot.status}
                  </div>
                  
                  <button onClick={() => handleDeleteSlot(slot._id)} className="text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                    <FiTrash2 size={16} />
                  </button>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-slate-900 dark:text-[#F5F7F6] font-bold">
                    <FiCalendar className="text-brand-500" />
                    <span>{new Date(slot.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-[#B4BFBA]">
                    <FiClock className="text-brand-500" />
                    <span>{slot.timeSlot}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState 
            icon={FiCalendar}
            title="No Slots Available"
            description="You haven't added any consultation slots yet. Add slots to let clients book time with you."
            action={{
              label: 'Add First Slot',
              onClick: () => setShowAddModal(true)
            }}
          />
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#14223A] rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-white/5 flex justify-between items-center">
              <h3 className="font-bold text-slate-900 dark:text-[#F5F7F6] text-lg">Add New Slot</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600 dark:text-[#B4BFBA]">
                &times;
              </button>
            </div>
            
            <form onSubmit={handleAddSlot} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-[#F5F7F6] mb-1.5">Date</label>
                <input 
                  type="date" required
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[var(--rt-bg-page)] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-brand-500"
                  value={newSlot.date} onChange={e => setNewSlot({...newSlot, date: e.target.value})}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-[#F5F7F6] mb-1.5">Time Slot (e.g. 10:00 AM - 11:00 AM)</label>
                <input 
                  type="text" required placeholder="10:00 AM - 11:00 AM"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-[var(--rt-bg-page)] border border-slate-200 dark:border-white/5 rounded-xl text-sm focus:outline-none focus:border-brand-500"
                  value={newSlot.timeSlot} onChange={e => setNewSlot({...newSlot, timeSlot: e.target.value})}
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 text-slate-500 font-bold text-sm bg-slate-100 hover:bg-slate-200 dark:bg-[#14223A] dark:hover:bg-slate-700 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-3 bg-brand-600 text-white font-bold text-sm hover:bg-brand-700 rounded-xl transition-colors">
                  Add Slot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
