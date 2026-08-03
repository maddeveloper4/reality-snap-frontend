import { useState, useEffect } from 'react';
import Link from 'next/link';
import { auctionAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { HYDERABAD_LOCALITIES, CITY } from '@/utils/locations';
import { FiMapPin, FiCalendar, FiSearch, FiDollarSign, FiFileText, FiAlertCircle, FiLock } from 'react-icons/fi';

export default function AuctionPage() {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ locality: '', propertyType: '', auctionType: '', minPrice: '', maxPrice: '' });

  useEffect(() => { fetchAuctions(); }, []);

  const fetchAuctions = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries({ ...filters, city: CITY }).filter(([_, v]) => v));
      const { data } = await auctionAPI.getAll(params);
      setAuctions(data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="bg-gradient-to-br from-gold-500 to-orange-600 rounded-2xl p-8 md:p-12 text-white mb-8">
        <h1 className="text-3xl font-bold mb-3">Auction Properties</h1>
        <p className="text-white/90 max-w-xl mb-4">Bank-mandated and Debt Recovery Tribunal property auctions with legal documentation and auction schedules. A distinct investment opportunity at below-market prices.</p>
        <div className="flex items-center gap-2 text-sm text-white/80"><FiAlertCircle /> Always verify legal documents independently before bidding</div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-8">
        <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 text-sm text-slate-500 shrink-0" title="This marketplace operates in Hyderabad only">
          <FiLock size={13} /> Hyderabad
        </div>
        <select value={filters.locality} onChange={(e) => setFilters({ ...filters, locality: e.target.value })} className="flex-1 min-w-[180px] px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
          <option value="">All Localities</option>
          {HYDERABAD_LOCALITIES.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
        </select>
        <select value={filters.propertyType} onChange={(e) => setFilters({ ...filters, propertyType: e.target.value })} className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
          <option value="">All Types</option><option value="residential">Residential</option><option value="commercial">Commercial</option><option value="land">Land</option><option value="industrial">Industrial</option>
        </select>
        <select value={filters.auctionType} onChange={(e) => setFilters({ ...filters, auctionType: e.target.value })} className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
          <option value="">All Sources</option><option value="bank">Bank</option><option value="drt">DRT</option><option value="government">Government</option><option value="court">Court</option>
        </select>
        <button onClick={fetchAuctions} className="px-6 py-2.5 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600">Search</button>
      </div>

      {/* Auction Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{[...Array(6)].map((_, i) => <div key={i} className="h-72 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse"></div>)}</div>
      ) : auctions.length === 0 ? (
        <div className="text-center py-20"><p className="text-slate-500">No auctions found.</p></div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {auctions.map((auction) => (
            <Link key={auction._id} href={`/auction/${auction._id}`} className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-lg transition">
              <div className="h-40 bg-slate-200 dark:bg-slate-700 relative">
                {auction.images?.[0] && <img src={auction.images[0].url} alt="" className="w-full h-full object-cover" />}
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className="px-2 py-1 bg-gold-500 text-white text-xs rounded-full font-medium capitalize">{auction.auctionType}</span>
                  <span className={`px-2 py-1 text-xs rounded-full font-medium ${auction.status === 'upcoming' ? 'bg-brand-500 text-white' : 'bg-orange-500 text-white'}`}>{auction.status}</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-slate-900 dark:text-white line-clamp-2">{auction.title}</h3>
                <p className="text-sm text-slate-500 flex items-center gap-1 mt-1"><FiMapPin size={12} /> {[auction.address?.locality, auction.address?.city].filter(Boolean).join(', ')}</p>
                <div className="mt-3 space-y-1.5 text-sm">
                  <div className="flex justify-between"><span className="text-slate-500">Reserve Price</span><span className="font-semibold text-gold-600">{formatPrice(auction.reservePrice)}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">EMD Amount</span><span className="font-medium text-slate-700 dark:text-slate-300">{formatPrice(auction.emdAmount)}</span></div>
                  <div className="flex justify-between"><span className="text-slate-500">Auction Date</span><span className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1"><FiCalendar size={12} /> {new Date(auction.auctionDate).toLocaleDateString('en-IN')}</span></div>
                </div>
                {auction.legalDocuments?.length > 0 && (
                  <div className="flex items-center gap-1 mt-3 text-xs text-green-600"><FiFileText size={12} /> {auction.legalDocuments.length} legal documents available</div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
