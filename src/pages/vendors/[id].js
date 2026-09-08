import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import Head from 'next/head';
import { vendorAPI, reviewAPI, userAPI } from '@/services/api';
import { FiStar, FiMapPin, FiPhone, FiChevronRight, FiClock, FiShield, FiX, FiCheckCircle, FiGlobe, FiCalendar, FiGrid, FiHeart } from 'react-icons/fi';
import toast from 'react-hot-toast';

import WriteReviewModal from '@/components/reviews/WriteReviewModal';
import VendorReviews, { AllReviewsModal } from '@/components/vendor/VendorReviews';
import VendorProjects, { ProjectDetailModal, AllProjectsModal } from '@/components/vendor/VendorProjects';
import { getImageUrl } from '@/utils/media';

export default function VendorDetailPage() {
  const router = useRouter();
  const { user, updateUser } = useAuth();
  const { id } = router.query;

  const [vendor, setVendor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteForm, setQuoteForm] = useState({ name: '', email: '', phone: '', message: '' });

  // Slots state
  const [slots, setSlots] = useState([]);
  const [showBookSlotModal, setShowBookSlotModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookSlotForm, setBookSlotForm] = useState({ clientName: '', clientPhone: '', clientEmail: '', userNotes: '' });

  useEffect(() => {
    if (id) { fetchVendor(); fetchSlots(); }
  }, [id]);

  const fetchSlots = async () => {
    try {
      const res = await vendorAPI.getSlots(id);
      setSlots(res.data?.data?.slots || []);
    } catch (err) { console.error('Failed to load slots', err); }
  };

  const fetchVendor = async () => {
    try {
      const vendorRes = await vendorAPI.getOne(id);
      setVendor(vendorRes.data.data);
      try {
        const reviewRes = await reviewAPI.getAll({ targetType: 'vendor', targetId: id });
        setReviews(reviewRes.data.data || []);
      } catch (reviewErr) { setReviews([]); }
    } catch (err) {
      setVendor(null);
      setReviews([]);
    } finally { setLoading(false); }
  };

  const isSaved = user?.savedVendors?.includes(id);

  const toggleSave = async () => {
    if (!user) {
      toast.error('Please login to save vendors');
      return;
    }
    
    const newSavedVendors = isSaved 
      ? (user.savedVendors || []).filter(vId => vId !== id)
      : [...(user.savedVendors || []), id];
      
    updateUser({ savedVendors: newSavedVendors });

    try {
      if (isSaved) {
        await userAPI.unsaveVendor(id);
        toast.success('Vendor removed from saved list');
      } else {
        await userAPI.saveVendor(id);
        toast.success('Vendor saved successfully');
      }
    } catch (err) {
      const revertVendors = isSaved 
        ? [...(user.savedVendors || []), id]
        : (user.savedVendors || []).filter(vId => vId !== id);
      updateUser({ savedVendors: revertVendors });
      toast.error('Failed to update saved status');
    }
  };

  const handleRequestQuote = async () => {
    try {
      await vendorAPI.requestQuote(id, quoteForm);
      toast.success('Quote requested successfully');
      setShowQuoteModal(false);
      setQuoteForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) { toast.error('Failed to request quote'); }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactForm.phone || contactForm.phone.trim().length < 5) {
      toast.error('Please provide a valid contact phone number (min 5 digits)');
      return;
    }
    try {
      await vendorAPI.requestQuote(id, contactForm);
      toast.success('Your message has been sent to the vendor!');
      setContactForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to send message'); }
  };

  const handleBookSlot = async (e) => {
    e.preventDefault();
    try {
      await vendorAPI.bookSlot(id, { slotId: selectedSlot._id, ...bookSlotForm });
      toast.success('Consultation booked successfully!');
      setShowBookSlotModal(false);
      setBookSlotForm({ clientName: '', clientPhone: '', clientEmail: '', userNotes: '' });
      fetchSlots();
    } catch (err) { toast.error('Failed to book slot'); }
  };

  if (loading) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse mb-6" />
    </div>
  );
  if (!vendor) return <div className="text-center py-20"><p className="text-slate-500 dark:text-slate-400">Vendor not found.</p></div>;

  const galleryImages = [];
  const galleryVideos = [];
  if (vendor.portfolio?.length > 0) {
    vendor.portfolio.forEach(item => {
      if (item.images && Array.isArray(item.images)) galleryImages.push(...item.images);
      if (item.videoUrls && Array.isArray(item.videoUrls)) galleryVideos.push(...item.videoUrls);
    });
  }

  const featuredProjects = vendor.portfolio?.slice(0, 3) || [];

  return (
    <>
      <Head><title>{vendor.name} · Reality Snap</title></Head>

      <div className="bg-[#F4F6F9] dark:bg-slate-950 min-h-screen pb-16">
        <div className="max-w-[1200px] mx-auto px-4 pt-6">

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-6">
            <Link href="/" className="hover:text-[#0E9B00]">Home</Link>
            <span>&gt;</span>
            <Link href="/vendors" className="hover:text-[#0E9B00]">Vendors</Link>
            <span>&gt;</span>
            <span className="text-slate-700 dark:text-slate-300 font-semibold">{vendor.name}</span>
          </div>

          {/* Hero Banner */}
          <div className="w-full h-64 md:h-[400px] rounded-2xl overflow-hidden bg-slate-900 shadow-sm mb-8">
            <img
              src={getImageUrl(vendor.coverImage) || 'https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/vendor-detail-hero.png'}
              alt="Vendor Project Hero"
              className="w-full h-full object-cover"
              onError={(e) => { e.target.onerror = null; e.target.src = 'https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/vendor-detail-hero.png'; }}
            />
          </div>

          {/* Vendor Header */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-[28px] md:text-3xl font-bold text-[#1D293D] dark:text-white">{vendor.name}</h1>
                {vendor.isVerified && (
                  <span className="flex items-center gap-1.5 px-3 py-1 bg-[#ECFCE6] text-[#0E9B00] rounded-full text-[11px] font-bold border border-[#0E9B00]/10">
                    <FiCheckCircle size={14} /> Verified
                  </span>
                )}
              </div>
              <p className="text-[13px] text-[#1D293D] dark:text-white font-bold flex items-center gap-1.5">
                <FiMapPin className="text-[#0E9B00]" size={16} /> {vendor.address?.city || 'Mega Hills, Madhapur, Hyderabad'}
              </p>
            </div>
            <div className="flex items-center gap-4 md:pt-1">
              <div className="flex items-center gap-2">
                <FiStar className="text-[#FF9900] fill-[#FF9900]" size={20} />
                <span className="text-lg font-bold text-[#1D293D] dark:text-white">{vendor.rating?.toFixed(1) || '4.4'}</span>
                <span className="text-sm font-medium text-[#626A78] dark:text-slate-400">({vendor.reviewCount || 245} Reviews)</span>
              </div>
              <button 
                onClick={toggleSave} 
                className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm border transition-all ${isSaved ? 'bg-rose-50 border-rose-200 text-rose-500' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-500 hover:border-rose-200'}`}
                title={isSaved ? "Remove from Saved" : "Save Vendor"}
              >
                <FiHeart size={18} className={isSaved ? 'fill-rose-500' : ''} />
              </button>
            </div>
          </div>

          {/* Main 2-Column Layout */}
          <div className="flex flex-col lg:flex-row gap-8">

            {/* Left Column */}
            <div className="flex-1 space-y-8">
              {/* Price & Call CTA */}
              <div className="bg-white dark:bg-slate-900 rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800/50 p-6 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold text-[#626A78] dark:text-slate-400 mb-1">Starting from:</p>
                  <p className="text-[22px] font-extrabold text-[#1D293D] dark:text-white leading-tight">
                    ₹{(() => {
                      const p = vendor.pricing?.startingPrice || vendor.price;
                      if (!p) return '3 Lakhs';
                      if (p >= 100000) return (p / 100000).toFixed(1).replace(/\.0$/, '') + ' Lakhs';
                      return p.toLocaleString('en-IN');
                    })()}
                    {vendor.pricing?.type && (
                      <span className="text-sm font-bold text-[#626A78] dark:text-slate-400 ml-1">
                        {vendor.pricing.type.replace(/_/g, ' ')}
                      </span>
                    )}
                  </p>
                </div>
                <a href={`tel:${vendor.phone || '0000000000'}`} className="px-8 py-3 bg-[#0E9B00] hover:bg-[#0F7715] text-white font-bold rounded-full transition-colors text-sm">
                  Call Now
                </a>
              </div>

              {/* About Section */}
              <div className="bg-white dark:bg-slate-900 rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800/50 p-8">
                <h2 className="text-lg font-bold text-[#1D293D] dark:text-white mb-3">About</h2>
                <p className="text-[13px] text-[#4B566B] dark:text-slate-400 leading-relaxed mb-6">
                  {vendor.description || 'Modern Living Interiors is a premier interior design studio based in Hyderabad, specializing in creating beautiful, functional, and timeless spaces.'}
                </p>
                <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-700 pt-6 divide-x divide-slate-200 dark:divide-slate-700 overflow-x-auto scrollbar-hide">
                  {[
                    { icon: <FiCheckCircle size={18} />, value: vendor.projectsCompleted || '150+', label: 'Projects Completed' },
                    { icon: <FiClock size={18} />, value: vendor.yearsInOperation || '7+', label: 'Years Experience' },
                    { icon: <FiShield size={18} />, value: vendor.services?.length || '20+', label: 'Expert Designers' },
                  ].map(({ icon, value, label }, i) => (
                    <div key={i} className="flex-1 flex items-center gap-3 px-4 shrink-0 first:pl-0 last:pr-0">
                      <div className="w-10 h-10 rounded-full bg-[#ECFCE6] border border-[#0E9B00]/10 text-[#0E9B00] flex items-center justify-center shrink-0">{icon}</div>
                      <div>
                        <p className="text-[14px] font-extrabold text-[#1D293D] dark:text-white whitespace-nowrap">{value}</p>
                        <p className="text-[11px] text-[#626A78] dark:text-slate-400 whitespace-nowrap">{label}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gallery Section */}
              <div className="bg-white dark:bg-slate-900 rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800/50 p-8">
                <h2 className="text-lg font-bold text-[#1D293D] dark:text-white mb-4">Gallery</h2>
                {galleryImages.length > 0 || galleryVideos.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                    {galleryImages.slice(0, 8).map((img, idx) => (
                      <div key={idx} className="relative rounded-xl overflow-hidden cursor-pointer group shadow-sm border border-slate-100 aspect-square" onClick={() => setSelectedMedia({ type: 'image', url: getImageUrl(img) })}>
                        <img src={getImageUrl(img)} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                      </div>
                    ))}
                    {galleryVideos.slice(0, 1).map((vid, idx) => (
                      <div key={`vid-${idx}`} className="relative rounded-xl overflow-hidden cursor-pointer group shadow-sm border border-slate-100 bg-slate-900 aspect-square" onClick={() => setSelectedMedia({ type: 'video', url: getImageUrl(vid) })}>
                        <video src={getImageUrl(vid)} className="w-full h-full object-cover opacity-80" muted />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/20 group-hover:bg-black/40 transition-colors duration-300">
                          <div className="w-12 h-12 bg-white/90 group-hover:bg-white rounded-full flex items-center justify-center shadow-lg">
                            <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[12px] border-l-[#1D293D] border-b-[8px] border-b-transparent ml-1" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 bg-slate-50 dark:bg-slate-800/50 rounded-xl mb-6">
                    <p className="text-sm text-slate-500 dark:text-slate-400">No media in portfolio yet.</p>
                  </div>
                )}
                <button className="px-6 py-2.5 bg-white dark:bg-slate-900 border border-[#0E9B00] text-[#0E9B00] text-[13px] font-bold rounded-full hover:bg-[#ECFCE6] transition-colors">View More</button>
              </div>
            </div>

            {/* Right Column (Sidebar) */}
            <div className="w-full lg:w-[350px] space-y-6 sticky top-24 h-fit">
              {/* Contact Widget */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-800/50 p-6">
                <h3 className="text-lg font-bold text-[#1D293D] dark:text-white mb-4">Contact Us</h3>
                <div className="flex items-center gap-4 p-4 bg-[#F4F6F9] dark:bg-slate-950 rounded-xl mb-6">
                  <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-full shadow-sm border border-slate-100 flex items-center justify-center text-[#1D293D] font-bold text-xl overflow-hidden">
                    {vendor.logo ? <img src={getImageUrl(vendor.logo)} className="w-full h-full object-cover" alt="" /> : vendor.name[0]}
                  </div>
                  <div>
                    <p className="font-bold text-[#1D293D] dark:text-white text-sm">{vendor.name}</p>
                    <p className="text-xs text-[#626A78] dark:text-slate-400 flex items-center gap-1 mt-0.5"><FiPhone size={10} className="text-[#0E9B00]" /> {vendor.phone || 'Not provided'}</p>
                  </div>
                </div>
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  {[
                    { label: 'Name', key: 'name', type: 'text', placeholder: 'Your full name' },
                    { label: 'Email', key: 'email', type: 'email', placeholder: 'Your email address' },
                    { label: 'Phone Number', key: 'phone', type: 'tel', placeholder: 'Your phone number' },
                  ].map(({ label, key, type, placeholder }) => (
                    <div key={key}>
                      <label className="block text-xs font-bold text-[#1D293D] dark:text-white mb-1.5">{label}</label>
                      <input type={type} required placeholder={placeholder} className="w-full px-4 py-2.5 bg-[#F4F6F9] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00]"
                        value={contactForm[key]} onChange={e => setContactForm({ ...contactForm, [key]: e.target.value })} />
                    </div>
                  ))}
                  <div>
                    <label className="block text-xs font-bold text-[#1D293D] dark:text-white mb-1.5">Message</label>
                    <textarea required placeholder="I'm interested in..." rows={4} className="w-full px-4 py-3 bg-[#F4F6F9] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00] resize-none"
                      value={contactForm.message} onChange={e => setContactForm({ ...contactForm, message: e.target.value })} />
                  </div>
                  <button type="submit" className="w-full py-3.5 bg-white dark:bg-slate-900 border border-[#0E9B00] hover:bg-[#ECFCE6] text-[#0E9B00] font-bold text-sm rounded-xl transition-colors">Send Message</button>
                </form>
              </div>

              {/* Vendor Info Table */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800/50 p-6">
                <h3 className="text-lg font-bold text-[#1D293D] dark:text-white mb-5">Vendor Information</h3>
                <ul className="space-y-4">
                  {[
                    { label: 'Category:', value: vendor.category?.replace(/_/g, ' ') || 'Interiors' },
                    { label: 'Subcategory:', value: vendor.subcategory || 'Home Interior Design' },
                    { label: 'Experience:', value: vendor.yearsInOperation ? `${vendor.yearsInOperation} Years` : '7+ Years' },
                    { label: 'Working Hours:', value: typeof vendor.workingHours === 'object' && vendor.workingHours ? `${vendor.workingHours.start || '9:00 AM'} - ${vendor.workingHours.end || '7:00 PM'}` : (vendor.workingHours || 'Mon - Sat: 9:00 AM - 7:00 PM') },
                  ].map(({ label, value }) => (
                    <li key={label} className="flex gap-2 text-sm">
                      <FiChevronRight className="text-[#1D293D] dark:text-white shrink-0 mt-1" size={14} />
                      <div className="flex-1">
                        <span className="font-bold text-[#1D293D] dark:text-white inline-block w-[110px]">{label}</span>
                        <span className="text-[#626A78] dark:text-slate-400 text-xs">{value}</span>
                      </div>
                    </li>
                  ))}
                  <li className="flex gap-2 text-sm">
                    <FiChevronRight className="text-[#1D293D] dark:text-white shrink-0 mt-1" size={14} />
                    <div className="flex-1 flex items-center overflow-hidden">
                      <span className="font-bold text-[#1D293D] dark:text-white inline-block w-[110px] shrink-0">Email:</span>
                      <a href={`mailto:${vendor.email || 'hello@modernlivinginteriors.com'}`} className="text-[#0E9B00] font-medium text-xs hover:underline truncate">{vendor.email || 'hello@modernlivinginteriors.com'}</a>
                    </div>
                  </li>
                </ul>
                <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800/50">
                  <h4 className="font-bold text-[#1D293D] dark:text-white text-sm mb-3">Our Services</h4>
                  <div className="flex flex-wrap gap-2">
                    {(vendor.services || ['Interior Design', 'Turn-key Projects', 'Modular Kitchens', 'Home Styling', 'Space Planning']).map(service => (
                      <span key={service} className="px-3 py-1.5 bg-[#ECFCE6] dark:bg-[#0E9B00]/10 border border-[#0E9B00]/20 text-[#0E9B00] text-[10px] font-bold rounded-full">{service}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="w-full h-px bg-slate-200 dark:bg-slate-800 my-10" />

          {/* Featured Projects */}
          <VendorProjects vendor={vendor} featuredProjects={featuredProjects} onSelectProject={setSelectedProject} onViewAll={() => setShowAllProjects(true)} />

          {/* Divider */}
          <div className="w-full h-px bg-slate-200 dark:bg-slate-800 my-10" />

          {/* Customer Reviews */}
          <VendorReviews reviews={reviews} vendor={vendor} user={user} onWriteReview={() => setIsReviewModalOpen(true)} onViewAll={() => setShowAllReviews(true)} />

        </div>
      </div>

      {/* Media Lightbox */}
      {selectedMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm" onClick={() => setSelectedMedia(null)}>
          <button className="absolute top-6 right-6 text-white hover:text-red-500 transition-colors" onClick={() => setSelectedMedia(null)}><FiX size={32} /></button>
          <div className="max-w-5xl w-full max-h-[90vh] flex items-center justify-center" onClick={e => e.stopPropagation()}>
            {selectedMedia.type === 'video' ? (
              <video src={selectedMedia.url} controls autoPlay className="max-w-full max-h-[85vh] rounded-xl shadow-2xl bg-black" />
            ) : (
              <img src={selectedMedia.url} className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl" alt="Gallery preview" />
            )}
          </div>
        </div>
      )}

      {/* Project Modals */}
      <ProjectDetailModal project={selectedProject} vendor={vendor} onClose={() => setSelectedProject(null)} onMediaSelect={setSelectedMedia} />
      <AllProjectsModal show={showAllProjects} vendor={vendor} onClose={() => setShowAllProjects(false)} onSelectProject={setSelectedProject} />
      <AllReviewsModal show={showAllReviews} onClose={() => setShowAllReviews(false)} reviews={reviews} vendor={vendor} />

      {/* Write Review Modal */}
      <WriteReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        targetType="vendor"
        targetId={id}
        onSuccess={() => {
          reviewAPI.getAll({ targetType: 'vendor', targetId: id }).then(res => setReviews(res.data?.data || [])).catch(console.error);
        }}
      />

      {/* Quote Modal */}
      {showQuoteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowQuoteModal(false)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[#1D293D] dark:text-white">Request a Quote</h3>
              <button onClick={() => setShowQuoteModal(false)} className="text-slate-400 hover:text-slate-600"><FiX size={24} /></button>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Your Name', key: 'name', type: 'text', placeholder: 'John Doe' },
                { label: 'Email Address', key: 'email', type: 'email', placeholder: 'john@example.com' },
                { label: 'Phone Number', key: 'phone', type: 'tel', placeholder: '+91 98765 43210' },
              ].map(({ label, key, type, placeholder }) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-[#1D293D] dark:text-white mb-1.5">{label}</label>
                  <input type={type} value={quoteForm[key]} onChange={e => setQuoteForm({ ...quoteForm, [key]: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E9B00]" placeholder={placeholder} />
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold text-[#1D293D] dark:text-white mb-1.5">Message / Requirements</label>
                <textarea value={quoteForm.message} onChange={e => setQuoteForm({ ...quoteForm, message: e.target.value })} rows={3} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E9B00] resize-none" placeholder="Describe your requirements..." />
              </div>
            </div>
            <div className="flex gap-4 mt-8">
              <button onClick={() => setShowQuoteModal(false)} className="flex-1 py-3 bg-slate-100 text-[#4B566B] rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors">Cancel</button>
              <button onClick={handleRequestQuote} disabled={!quoteForm.name || !quoteForm.phone} className="flex-1 py-3 bg-[#0E9B00] text-white rounded-xl text-sm font-bold hover:bg-[#0F7715] shadow-md transition-colors disabled:opacity-50">Submit Request</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
