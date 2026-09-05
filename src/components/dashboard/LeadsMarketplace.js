import { useState, useEffect } from 'react';
import { leadAPI } from '@/services/api';
import toast from 'react-hot-toast';
import { FiMapPin, FiClock, FiDollarSign, FiUser, FiUnlock, FiHome, FiCheckCircle } from 'react-icons/fi';
import { timeAgo } from '@/utils/cn';

export default function LeadsMarketplace({ onPurchaseSuccess }) {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [purchasingId, setPurchasingId] = useState(null);
  
  useEffect(() => {
    fetchMarketplaceLeads();
  }, []);

  const fetchMarketplaceLeads = async () => {
    try {
      setLoading(true);
      const res = await leadAPI.getMarketplace();
      setLeads(res.data.data || []);
    } catch (err) {
      console.error('Failed to fetch marketplace leads:', err);
      toast.error('Could not load marketplace leads');
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (id) => {
    try {
      setPurchasingId(id);
      await leadAPI.purchaseFromMarketplace(id);
      toast.success('Lead purchased successfully!');
      
      // Remove the purchased lead from the marketplace view
      setLeads(prev => prev.filter(l => l._id !== id));
      
      // Notify parent to refresh their pipeline
      if (onPurchaseSuccess) {
        onPurchaseSuccess();
      }
    } catch (err) {
      console.error('Failed to purchase lead:', err);
      toast.error(err.response?.data?.message || 'Failed to purchase lead. Check balance.');
    } finally {
      setPurchasingId(null);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 h-48 animate-pulse">
            <div className="flex gap-4 mb-4">
              <div className="w-12 h-12 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
              <div className="flex-1 space-y-2 py-1">
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4"></div>
                <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2"></div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
              <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-5/6"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (leads.length === 0) {
    return (
      <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
        <FiUnlock className="mx-auto text-brand-300 dark:text-brand-900 mb-4" size={48} />
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Marketplace is Empty</h3>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
          There are currently no new leads available in the marketplace. Check back later!
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {leads.map((lead) => (
        <div key={lead._id} className="bg-white dark:bg-slate-900 rounded-[16px] border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col h-full relative overflow-hidden group">
          {/* Top accent line */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-500 to-blue-500 opacity-50 group-hover:opacity-100 transition-opacity"></div>
          
          <div className="flex justify-between items-start mb-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-50 dark:bg-brand-900/30 rounded-full flex items-center justify-center border border-brand-100 dark:border-brand-800/50">
                <FiUser className="text-brand-600 dark:text-brand-400" size={18} />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Verified Buyer</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Added {timeAgo(lead.createdAt)}</p>
              </div>
            </div>
            
            {/* Price badge (assuming backend sends it, fallback to default 500) */}
            <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-xs font-bold px-3 py-1.5 rounded-full border border-green-100 dark:border-green-800/30 flex items-center gap-1.5">
              <FiDollarSign size={12} />
              {lead.price || 500} Tokens
            </div>
          </div>

          {/* Anonymized Details */}
          <div className="space-y-4 flex-1">
            <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-800 space-y-3">
              {lead.propertyType && (
                <div className="flex items-start gap-3">
                  <FiHome className="text-slate-400 mt-0.5" size={14} />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Looking for</p>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 capitalize">{lead.propertyType}</p>
                  </div>
                </div>
              )}
              
              {lead.location && (
                <div className="flex items-start gap-3">
                  <FiMapPin className="text-slate-400 mt-0.5" size={14} />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Location</p>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{lead.location}</p>
                  </div>
                </div>
              )}
              
              {lead.budget && (
                <div className="flex items-start gap-3">
                  <FiDollarSign className="text-slate-400 mt-0.5" size={14} />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Budget</p>
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">{lead.budget}</p>
                  </div>
                </div>
              )}
              
              {lead.message && (
                <div className="flex items-start gap-3">
                  <FiCheckCircle className="text-slate-400 mt-0.5" size={14} />
                  <div>
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Requirement</p>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">{lead.message}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button 
            onClick={() => handlePurchase(lead._id)}
            disabled={purchasingId === lead._id}
            className="w-full mt-5 bg-slate-900 hover:bg-brand-600 dark:bg-white dark:hover:bg-brand-500 dark:text-slate-900 dark:hover:text-white text-white font-bold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed text-sm"
          >
            {purchasingId === lead._id ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
            ) : (
              <>
                <FiUnlock size={16} />
                Unlock Contact Details
              </>
            )}
          </button>
        </div>
      ))}
    </div>
  );
}
