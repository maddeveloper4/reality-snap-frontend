import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { vendorAPI, reviewAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { FiStar, FiMapPin, FiPhone, FiMail, FiGlobe, FiCalendar, FiArrowLeft, FiSend, FiImage, FiCheckCircle, FiUsers, FiMessageCircle } from 'react-icons/fi';

export default function VendorDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [vendor, setVendor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quoteForm, setQuoteForm] = useState({ requirements: '', budget: '', timeline: '' });
  const [showQuoteModal, setShowQuoteModal] = useState(false);

  useEffect(() => { if (id) fetchVendor(); }, [id]);

  const fetchVendor = async () => {
    try {
      const [vendorRes, reviewRes] = await Promise.all([
        vendorAPI.getOne(id),
        reviewAPI.getAll({ entityType: 'vendor', entity: id })
      ]);
      setVendor(vendorRes.data.data);
      setReviews(reviewRes.data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleQuote = async () => {
    try {
      await vendorAPI.requestQuote(id, quoteForm);
      setShowQuoteModal(false);
      setQuoteForm({ requirements: '', budget: '', timeline: '' });
    } catch (err) { console.error(err); }
  };

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse mb-6"></div>
      <div className="h-8 w-64 bg-slate-200 dark:bg-slate-800 rounded animate-pulse mb-4"></div>
      <div className="h-4 w-full bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
    </div>
  );

  if (!vendor) return <div className="text-center py-20"><p className="text-slate-500">Vendor not found.</p></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"><FiArrowLeft /> Back to Vendors</button>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="w-16 h-16 rounded-xl bg-brand-100 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center text-2xl font-bold overflow-hidden">
                {vendor.logo ? <img src={vendor.logo} alt="" className="w-full h-full object-cover" /> : vendor.companyName?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{vendor.companyName}</h1>
                  {vendor.isVerified && <FiCheckCircle className="text-brand-500" />}
                </div>
                <p className="text-sm text-slate-500 capitalize">{vendor.category?.replace(/_/g, ' ')}</p>
                {vendor.rating > 0 && (
                  <div className="flex items-center gap-1 mt-1">
                    <FiStar className="text-gold-500 fill-gold-500" size={14} />
                    <span className="text-sm font-medium">{vendor.rating?.toFixed(1)}</span>
                    <span className="text-xs text-slate-400">({vendor.totalReviews} reviews)</span>
                  </div>
                )}
              </div>
            </div>
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{vendor.description}</p>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Details</h2>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              {vendor.yearsInOperation > 0 && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><FiCalendar className="text-slate-400" /> {vendor.yearsInOperation} years experience</div>}
              {vendor.teamSize > 0 && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><FiUsers className="text-slate-400" /> Team of {vendor.teamSize}</div>}
              {vendor.address?.city && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><FiMapPin className="text-slate-400" /> Based in {vendor.address.city}</div>}
              {vendor.cities?.length > 0 && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300"><FiMapPin className="text-slate-400" /> Serves {vendor.cities.join(', ')}</div>}
              {vendor.pricing?.startingPrice > 0 && <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">Starting from {formatPrice(vendor.pricing.startingPrice)} / {vendor.pricing.type?.replace(/_/g, ' ')}</div>}
              {vendor.availability && <div className="flex items-center gap-2 text-green-600"><FiCheckCircle className="text-green-500" /> Available for new projects</div>}
            </div>
          </div>

          {vendor.portfolio?.length > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><FiImage /> Portfolio</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {vendor.portfolio.map((item, i) => (
                  <div key={i} className="rounded-lg bg-slate-100 dark:bg-slate-700 overflow-hidden border border-slate-100 dark:border-slate-700">
                    {item.images?.[0] && <div className="aspect-square overflow-hidden"><img src={item.images[0]} alt={item.title || ''} className="w-full h-full object-cover" /></div>}
                    {(item.title || item.description) && (
                      <div className="p-2">
                        {item.title && <div className="text-xs font-medium text-slate-700 dark:text-slate-200 line-clamp-1">{item.title}</div>}
                        {item.description && <div className="text-[11px] text-slate-500 line-clamp-2">{item.description}</div>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Reviews</h2>
            {reviews.length === 0 ? (
              <p className="text-sm text-slate-500">No reviews yet.</p>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review._id} className="border-b border-slate-100 dark:border-slate-700 pb-4 last:border-0">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="flex">{[...Array(5)].map((_, i) => <FiStar key={i} size={12} className={i < review.rating ? 'text-gold-500 fill-gold-500' : 'text-slate-300'} />)}</div>
                      <span className="text-xs text-slate-400">{review.user?.name}</span>
                    </div>
                    {review.title && <p className="text-sm font-medium text-slate-900 dark:text-white">{review.title}</p>}
                    <p className="text-sm text-slate-600 dark:text-slate-300">{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 sticky top-24">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Contact</h3>
            <div className="space-y-3 text-sm mb-6">
              {vendor.contactPhone && <a href={`tel:${vendor.contactPhone}`} className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-brand-600"><FiPhone size={14} /> {vendor.contactPhone}</a>}
              {vendor.whatsappNumber && <a href={`https://wa.me/${vendor.whatsappNumber.replace(/[^0-9]/g, '')}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-brand-600"><FiMessageCircle size={14} /> WhatsApp</a>}
              {vendor.contactEmail && <a href={`mailto:${vendor.contactEmail}`} className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-brand-600"><FiMail size={14} /> {vendor.contactEmail}</a>}
              {vendor.website && <a href={vendor.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-brand-600"><FiGlobe size={14} /> Website</a>}
            </div>
            <button onClick={() => setShowQuoteModal(true)} className="w-full py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 flex items-center justify-center gap-2"><FiSend size={16} /> Request Quote</button>
          </div>
        </div>
      </div>

      {showQuoteModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowQuoteModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Request a Quote</h3>
            <div className="space-y-3">
              <textarea value={quoteForm.requirements} onChange={(e) => setQuoteForm({ ...quoteForm, requirements: e.target.value })} placeholder="Describe your requirements..." rows={4} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
              <input value={quoteForm.budget} onChange={(e) => setQuoteForm({ ...quoteForm, budget: e.target.value })} placeholder="Budget (e.g., 5,00,000)" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
              <input value={quoteForm.timeline} onChange={(e) => setQuoteForm({ ...quoteForm, timeline: e.target.value })} placeholder="Timeline (e.g., 3 months)" className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowQuoteModal(false)} className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium">Cancel</button>
              <button onClick={handleQuote} className="flex-1 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
