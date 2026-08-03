import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { auctionAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { FiArrowLeft, FiMapPin, FiCalendar, FiDollarSign, FiFileText, FiAlertCircle, FiPhone, FiDownload, FiClock, FiInfo } from 'react-icons/fi';

export default function AuctionDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [auction, setAuction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showInquiry, setShowInquiry] = useState(false);
  const [inquiryMsg, setInquiryMsg] = useState('');

  useEffect(() => { if (id) fetchAuction(); }, [id]);

  const fetchAuction = async () => {
    try {
      const { data } = await auctionAPI.getById(id);
      setAuction(data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleInquiry = async () => {
    try {
      await auctionAPI.inquire(id, { message: inquiryMsg });
      setShowInquiry(false);
      setInquiryMsg('');
    } catch (err) { console.error(err); }
  };

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse mb-6"></div>
      <div className="h-8 w-80 bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
    </div>
  );

  if (!auction) return <div className="text-center py-20"><p className="text-slate-500">Auction not found.</p></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"><FiArrowLeft /> Back to Auctions</button>

      <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl p-4 mb-6 flex items-start gap-3">
        <FiAlertCircle className="text-amber-600 mt-0.5 flex-shrink-0" />
        <p className="text-sm text-amber-700 dark:text-amber-300">Always verify legal documents independently before bidding. This listing is for informational purposes only.</p>
      </div>

      {auction.images?.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mb-6 rounded-xl overflow-hidden">
          {auction.images.map((img, i) => <div key={i} className={`${i === 0 ? 'col-span-2 row-span-2' : ''} bg-slate-200 dark:bg-slate-700`}><img src={img.url} alt="" className="w-full h-full object-cover" /></div>)}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-2.5 py-1 text-xs rounded-full bg-amber-100 text-amber-700 font-medium capitalize">{auction.auctionType} Auction</span>
              <span className={`px-2.5 py-1 text-xs rounded-full font-medium ${auction.status === 'upcoming' ? 'bg-brand-100 text-brand-700' : auction.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'}`}>{auction.status}</span>
              <span className="px-2.5 py-1 text-xs rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 capitalize">{auction.propertyType}</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{auction.title}</h1>
            <p className="text-sm text-slate-500 flex items-center gap-1"><FiMapPin size={12} /> {auction.address?.street && `${auction.address.street}, `}{auction.address?.locality}, {auction.address?.city}, {auction.address?.state} {auction.address?.pincode}</p>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mt-4">{auction.description}</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
              <p className="text-sm text-slate-500 mb-1">Reserve Price</p>
              <p className="text-2xl font-bold text-gold-600">{formatPrice(auction.reservePrice)}</p>
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
              <p className="text-sm text-slate-500 mb-1">EMD Amount</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{formatPrice(auction.emdAmount)}</p>
            </div>
            {auction.incrementAmount && (
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                <p className="text-sm text-slate-500 mb-1">Bid Increment</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white">{formatPrice(auction.incrementAmount)}</p>
              </div>
            )}
            {auction.size && (
              <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                <p className="text-sm text-slate-500 mb-1">Size</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white">{auction.size.superBuiltUp || auction.size.builtUp} sq ft</p>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><FiInfo /> Auction Details</h2>
            <div className="grid sm:grid-cols-2 gap-y-3 gap-x-6 text-sm">
              {auction.bankName && <div><span className="text-slate-500">Bank/Authority:</span><p className="font-medium text-slate-900 dark:text-white">{auction.bankName}</p></div>}
              {auction.borrowerName && <div><span className="text-slate-500">Borrower:</span><p className="font-medium text-slate-900 dark:text-white">{auction.borrowerName}</p></div>}
              {auction.caseNumber && <div><span className="text-slate-500">Case Number:</span><p className="font-medium text-slate-900 dark:text-white">{auction.caseNumber}</p></div>}
              <div><span className="text-slate-500">Auction Date:</span><p className="font-medium text-slate-900 dark:text-white">{new Date(auction.auctionDate).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
            </div>
          </div>

          {auction.schedule && (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><FiClock /> Schedule</h2>
              <div className="space-y-3 text-sm">
                {auction.schedule.inspectionDate && <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700"><span className="text-slate-500">Property Inspection</span><span className="font-medium text-slate-900 dark:text-white">{new Date(auction.schedule.inspectionDate).toLocaleDateString('en-IN')}</span></div>}
                {auction.schedule.emdDeadline && <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700"><span className="text-slate-500">EMD Deadline</span><span className="font-medium text-red-600">{new Date(auction.schedule.emdDeadline).toLocaleDateString('en-IN')}</span></div>}
                {auction.schedule.startTime && <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700"><span className="text-slate-500">Auction Time</span><span className="font-medium text-slate-900 dark:text-white">{auction.schedule.startTime} - {auction.schedule.endTime}</span></div>}
              </div>
            </div>
          )}

          {auction.legalDocuments?.length > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><FiFileText /> Legal Documents</h2>
              <div className="space-y-2">
                {auction.legalDocuments.map((doc, i) => (
                  <a key={i} href={doc.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700 transition">
                    <div className="flex items-center gap-2">
                      <FiFileText className="text-slate-400" />
                      <span className="text-sm text-slate-700 dark:text-slate-300">{doc.name || `Document ${i + 1}`}</span>
                    </div>
                    <FiDownload className="text-brand-500" size={14} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 sticky top-24">
            <div className="text-center mb-4">
              <p className="text-sm text-slate-500">Reserve Price</p>
              <p className="text-3xl font-bold text-gold-600">{formatPrice(auction.reservePrice)}</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3 mb-4 text-center">
              <p className="text-xs text-slate-500">Auction Date</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white flex items-center justify-center gap-1"><FiCalendar size={12} /> {new Date(auction.auctionDate).toLocaleDateString('en-IN')}</p>
            </div>
            <button onClick={() => setShowInquiry(true)} className="w-full py-3 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 mb-3">Inquire About Auction</button>
            <a href={`tel:${auction.contactPhone || ''}`} className="w-full py-3 border border-slate-200 dark:border-slate-700 rounded-lg font-medium text-sm flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700"><FiPhone size={14} /> Contact</a>
          </div>
        </div>
      </div>

      {showInquiry && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowInquiry(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Auction Inquiry</h3>
            <textarea value={inquiryMsg} onChange={(e) => setInquiryMsg(e.target.value)} placeholder="Your message or questions about this auction..." rows={4} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowInquiry(false)} className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium">Cancel</button>
              <button onClick={handleInquiry} className="flex-1 py-2.5 bg-orange-500 text-white rounded-lg text-sm font-medium hover:bg-orange-600">Send Inquiry</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
