import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import Head from 'next/head';
import { vendorAPI, reviewAPI } from '@/services/api';
import { FiStar, FiMapPin, FiPhone, FiChevronRight, FiChevronLeft, FiGrid, FiClock, FiShield, FiBriefcase, FiX, FiCheckCircle, FiGlobe, FiCalendar, FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';

import WriteReviewModal from '@/components/reviews/WriteReviewModal';
import { getImageUrl } from '@/utils/media';

export default function VendorDetailPage() {
  const router = useRouter();
  const { user } = useAuth();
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

  useEffect(() => {
    if (user) {
      setContactForm((prev) => ({
        ...prev,
        name: prev.name || user.name || '',
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  // Slots State
  const [slots, setSlots] = useState([]);
  const [showBookSlotModal, setShowBookSlotModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [bookSlotForm, setBookSlotForm] = useState({ clientName: '', clientPhone: '', clientEmail: '', userNotes: '' });
  
  const [showAllSlots, setShowAllSlots] = useState(false);

  useEffect(() => { 
    if (id) {
      fetchVendor(); 
      fetchSlots();
    }
  }, [id]);

  const fetchSlots = async () => {
    try {
      const res = await vendorAPI.getSlots(id);
      setSlots(res.data?.data?.slots || []);
    } catch (err) {
      console.error('Failed to load slots', err);
    }
  };

  const fetchVendor = async () => {
    try {
      const vendorRes = await vendorAPI.getOne(id);
      setVendor(vendorRes.data.data);

      try {
        const reviewRes = await reviewAPI.getAll({ targetType: 'vendor', targetId: id });
        setReviews(reviewRes.data.data || []);
      } catch (reviewErr) {
        console.warn('Failed to load reviews:', reviewErr);
        setReviews([]);
      }
    } catch (err) {
      console.error(err);
      setVendor(null);
      setReviews([]);
    } finally { setLoading(false); }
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
      setContactForm({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    }
  };

  const handleBookSlot = async (e) => {
    e.preventDefault();
    try {
      await vendorAPI.bookSlot(id, { slotId: selectedSlot._id, ...bookSlotForm });
      toast.success('Consultation booked successfully!');
      setShowBookSlotModal(false);
      setBookSlotForm({ clientName: '', clientPhone: '', clientEmail: '', userNotes: '' });
      fetchSlots();
    } catch (err) {
      toast.error('Failed to book slot');
    }
  };

  if (loading) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse mb-6"></div>
    </div>
  );

  if (!vendor) return <div className="text-center py-20"><p className="text-slate-500 dark:text-slate-400">Vendor not found.</p></div>;

  const galleryImages = [];
  const galleryVideos = [];

  if (vendor.portfolio && vendor.portfolio.length > 0) {
    vendor.portfolio.forEach(item => {
      if (item.images && Array.isArray(item.images)) galleryImages.push(...item.images);
      if (item.videoUrls && Array.isArray(item.videoUrls)) galleryVideos.push(...item.videoUrls);
    });
  }

  const featuredProjects = vendor.portfolio?.slice(0, 3) || [];

  return (
    <>
      <Head>
        <title>{vendor.name} · Reality Snap</title>
      </Head>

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

          {/* Hero Banner Image */}
          <div className="w-full h-64 md:h-[400px] rounded-2xl overflow-hidden bg-slate-900 shadow-sm mb-8">
            <img src={getImageUrl(vendor.coverImage) || "https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/vendor-detail-hero.png"} alt="Vendor Project Hero" className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/vendor-detail-hero.png'; }} />
          </div>

          {/* Vendor Header Info */}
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

            <div className="flex items-center gap-2 md:pt-1">
              <FiStar className="text-[#FF9900] fill-[#FF9900]" size={20} />
              <span className="text-lg font-bold text-[#1D293D] dark:text-white">{vendor.rating?.toFixed(1) || '4.4'}</span>
              <span className="text-sm font-medium text-[#626A78] dark:text-slate-400">({vendor.reviewCount || 245} Reviews)</span>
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
                  {vendor.description || 'Modern Living Interiors is a premier interior design studio based in Hyderabad, specializing in creating beautiful, functional, and timeless spaces. We offer end-to-end interior solutions for homes, apartments, villas, and commercial spaces with a perfect blend of creativity and practicality.'}
                </p>

                <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-700 pt-6 divide-x divide-slate-200 dark:divide-slate-700 overflow-x-auto scrollbar-hide">
                  <div className="flex-1 flex items-center gap-3 pr-4 shrink-0">
                    <div className="w-10 h-10 rounded-full bg-[#ECFCE6] border border-[#0E9B00]/10 text-[#0E9B00] flex items-center justify-center shrink-0">
                      <FiCheckCircle size={18} />
                    </div>
                    <div>
                      <p className="text-[14px] font-extrabold text-[#1D293D] dark:text-white whitespace-nowrap">{vendor.projectsCompleted || '150+'}</p>
                      <p className="text-[11px] text-[#626A78] dark:text-slate-400 whitespace-nowrap">Projects Completed</p>
                    </div>
                  </div>
                  <div className="flex-1 flex items-center gap-3 px-4 shrink-0">
                    <div className="w-10 h-10 rounded-full bg-[#ECFCE6] border border-[#0E9B00]/10 text-[#0E9B00] flex items-center justify-center shrink-0">
                      <FiClock size={18} />
                    </div>
                    <div>
                      <p className="text-[14px] font-extrabold text-[#1D293D] dark:text-white whitespace-nowrap">{vendor.yearsInOperation || '7+'}</p>
                      <p className="text-[11px] text-[#626A78] dark:text-slate-400 whitespace-nowrap">Years Experience</p>
                    </div>
                  </div>
                  <div className="flex-1 flex items-center gap-3 pl-4 shrink-0">
                    <div className="w-10 h-10 rounded-full bg-[#ECFCE6] border border-[#0E9B00]/10 text-[#0E9B00] flex items-center justify-center shrink-0">
                      <FiShield size={18} />
                    </div>
                    <div>
                      <p className="text-[14px] font-extrabold text-[#1D293D] dark:text-white whitespace-nowrap">{vendor.services?.length || '20+'}</p>
                      <p className="text-[11px] text-[#626A78] dark:text-slate-400 whitespace-nowrap">Expert Designers</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Gallery Section */}
              <div className="bg-white dark:bg-slate-900 rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800/50 p-8">
                <h2 className="text-lg font-bold text-[#1D293D] dark:text-white mb-4">Gallery</h2>
                
                <div className="flex gap-6 text-sm font-bold text-[#626A78] dark:text-slate-400 border-b border-slate-100 dark:border-slate-800/50 mb-6">
                  <span className="flex items-center gap-1.5 pb-2 border-b-[3px] border-[#1D293D] dark:border-white text-[#1D293D] dark:text-white cursor-pointer"><FiGrid size={16} /> Photos ({galleryImages.length || 42})</span>
                  <span className="flex items-center gap-1.5 pb-2 border-b-[3px] border-transparent hover:text-[#1D293D] dark:text-white cursor-pointer"><FiStar size={16} /> Video ({galleryVideos.length || 3})</span>
                </div>

                {galleryImages.length > 0 || galleryVideos.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                    {galleryImages.slice(0, 8).map((img, idx) => (
                      <div key={idx} className="relative rounded-xl overflow-hidden cursor-pointer group shadow-sm border border-slate-100 dark:border-slate-800 aspect-square" onClick={() => setSelectedMedia({ type: 'image', url: getImageUrl(img) })}>
                        <img src={getImageUrl(img)} alt={`Gallery ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300"></div>
                      </div>
                    ))}
                    {galleryVideos.slice(0, 1).map((vid, idx) => (
                      <div key={`vid-${idx}`} className="relative rounded-xl overflow-hidden cursor-pointer group shadow-sm border border-slate-100 dark:border-slate-800 bg-slate-900 aspect-square" onClick={() => setSelectedMedia({ type: 'video', url: getImageUrl(vid) })}>
                        <video src={getImageUrl(vid)} className="w-full h-full object-cover opacity-80" muted />
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/20 group-hover:bg-black/40 transition-colors duration-300">
                          <div className="w-12 h-12 bg-white/90 group-hover:bg-white rounded-full flex items-center justify-center transition-colors shadow-lg">
                            <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[12px] border-l-[#1D293D] border-b-[8px] border-b-transparent ml-1"></div>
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

                <button className="px-6 py-2.5 bg-white dark:bg-slate-900 border border-[#0E9B00] text-[#0E9B00] text-[13px] font-bold rounded-full hover:bg-[#ECFCE6] transition-colors">
                  View More
                </button>
              </div>

            </div>

            {/* Right Column (Sidebar) */}
            <div className="w-full lg:w-[350px] space-y-6 sticky top-24 h-fit">

              {/* Contact Widget */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-100 dark:border-slate-800/50 p-6">
                <h3 className="text-lg font-bold text-[#1D293D] dark:text-white mb-4">Contact Us</h3>

                <div className="flex items-center gap-4 p-4 bg-[#F4F6F9] dark:bg-slate-950 rounded-xl mb-6">
                  <div className="w-12 h-12 bg-white dark:bg-slate-900 rounded-full shadow-sm border border-slate-100 dark:border-slate-800/50 flex items-center justify-center text-[#1D293D] dark:text-white font-bold text-xl overflow-hidden">
                    {vendor.logo ? <img src={getImageUrl(vendor.logo)} className="w-full h-full object-cover" alt="" /> : vendor.name[0]}
                  </div>
                  <div>
                    <p className="font-bold text-[#1D293D] dark:text-white text-sm">{vendor.name}</p>
                    <p className="text-xs text-[#626A78] dark:text-slate-400 flex items-center gap-1 mt-0.5"><FiPhone size={10} className="text-[#0E9B00]" /> {vendor.phone || 'Not provided'}</p>
                  </div>
                </div>

                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#1D293D] dark:text-white mb-1.5">Name</label>
                    <input
                      type="text"
                      required
                      placeholder="Your full name"
                      className="w-full px-4 py-2.5 bg-[#F4F6F9] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00]"
                      value={contactForm.name}
                      onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1D293D] dark:text-white mb-1.5">Email</label>
                    <input
                      type="email"
                      required
                      placeholder="Your email address"
                      className="w-full px-4 py-2.5 bg-[#F4F6F9] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00]"
                      value={contactForm.email}
                      onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1D293D] dark:text-white mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="Your phone number"
                      className="w-full px-4 py-2.5 bg-[#F4F6F9] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00]"
                      value={contactForm.phone}
                      onChange={e => setContactForm({ ...contactForm, phone: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1D293D] dark:text-white mb-1.5">Message</label>
                    <textarea
                      required
                      placeholder="I'm interested in..."
                      rows={4}
                      className="w-full px-4 py-3 bg-[#F4F6F9] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00] resize-none"
                      value={contactForm.message}
                      onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                    ></textarea>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3.5 bg-white dark:bg-slate-900 border border-[#0E9B00] hover:bg-[#ECFCE6] text-[#0E9B00] font-bold text-sm rounded-xl transition-colors"
                  >
                    Send Message
                  </button>
                </form>

              </div>

              {/* Vendor Information Info Table */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800/50 p-6">
                <h3 className="text-lg font-bold text-[#1D293D] dark:text-white mb-5">Vendor Information</h3>
                <ul className="space-y-4">
                  <li className="flex gap-2 text-sm">
                    <FiChevronRight className="text-[#1D293D] dark:text-white shrink-0 mt-1" size={14} />
                    <div className="flex-1">
                      <span className="font-bold text-[#1D293D] dark:text-white inline-block w-[110px]">Location:</span>
                      <span className="text-[#626A78] dark:text-slate-400 text-xs leading-relaxed">No. 87, 100 Feet Road, Mega Hills, Madhapur, Hyderabad, Telangana 500081</span>
                    </div>
                  </li>
                  <li className="flex gap-2 text-sm">
                    <FiChevronRight className="text-[#1D293D] dark:text-white shrink-0 mt-1" size={14} />
                    <div className="flex-1">
                      <span className="font-bold text-[#1D293D] dark:text-white inline-block w-[110px]">Category:</span>
                      <span className="text-[#626A78] dark:text-slate-400 text-xs">{vendor.category?.replace(/_/g, ' ') || 'Interiors'}</span>
                    </div>
                  </li>
                  <li className="flex gap-2 text-sm">
                    <FiChevronRight className="text-[#1D293D] dark:text-white shrink-0 mt-1" size={14} />
                    <div className="flex-1">
                      <span className="font-bold text-[#1D293D] dark:text-white inline-block w-[110px]">Subcategory:</span>
                      <span className="text-[#626A78] dark:text-slate-400 text-xs">{vendor.subcategory || 'Home Interior Design'}</span>
                    </div>
                  </li>
                  <li className="flex gap-2 text-sm">
                    <FiChevronRight className="text-[#1D293D] dark:text-white shrink-0 mt-1" size={14} />
                    <div className="flex-1">
                      <span className="font-bold text-[#1D293D] dark:text-white inline-block w-[110px]">Experience:</span>
                      <span className="text-[#626A78] dark:text-slate-400 text-xs">{vendor.yearsInOperation ? `${vendor.yearsInOperation} Years` : '7+ Years'}</span>
                    </div>
                  </li>
                  <li className="flex gap-2 text-sm">
                    <FiChevronRight className="text-[#1D293D] dark:text-white shrink-0 mt-1" size={14} />
                    <div className="flex-1">
                      <span className="font-bold text-[#1D293D] dark:text-white inline-block w-[110px]">Working Hours:</span>
                      <span className="text-[#626A78] dark:text-slate-400 text-xs">{typeof vendor.workingHours === 'object' && vendor.workingHours !== null ? `${vendor.workingHours.start || '9:00 AM'} - ${vendor.workingHours.end || '7:00 PM'}` : (vendor.workingHours || 'Mon - Sat: 9:00 AM - 7:00 PM')}</span>
                    </div>
                  </li>
                  <li className="flex gap-2 text-sm">
                    <FiChevronRight className="text-[#1D293D] dark:text-white shrink-0 mt-1" size={14} />
                    <div className="flex-1">
                      <span className="font-bold text-[#1D293D] dark:text-white inline-block w-[110px] align-top">Specialization:</span>
                      <span className="text-[#626A78] dark:text-slate-400 text-xs inline-block w-[calc(100%-115px)]">Residential Interiors, Commercial Spaces, Turnkey Projects</span>
                    </div>
                  </li>
                  <li className="flex gap-2 text-sm">
                    <FiChevronRight className="text-[#1D293D] dark:text-white shrink-0 mt-1" size={14} />
                    <div className="flex-1 flex items-center overflow-hidden">
                      <span className="font-bold text-[#1D293D] dark:text-white inline-block w-[110px] shrink-0">Email:</span>
                      <a href={`mailto:${vendor.email || 'hello@modernlivinginteriors.com'}`} className="text-[#0E9B00] font-medium text-xs hover:underline truncate">{vendor.email || 'hello@modernlivinginteriors.com'}</a>
                    </div>
                  </li>
                  <li className="flex gap-2 text-sm">
                    <FiChevronRight className="text-[#1D293D] dark:text-white shrink-0 mt-1" size={14} />
                    <div className="flex-1 flex items-center overflow-hidden">
                      <span className="font-bold text-[#1D293D] dark:text-white inline-block w-[110px] shrink-0">Website:</span>
                      <a href={vendor.website || '#'} className="text-[#0E9B00] font-medium text-xs hover:underline truncate">{vendor.website || 'www.modernlivinginteriors.com'}</a>
                    </div>
                  </li>
                  {vendor.portfolio?.find(p => p.virtualTourUrl) && (
                    <li className="flex gap-2 text-sm">
                      <FiChevronRight className="text-[#1D293D] dark:text-white shrink-0 mt-1" size={14} />
                      <div className="flex-1 flex items-center overflow-hidden">
                        <span className="font-bold text-[#1D293D] dark:text-white inline-block w-[110px] shrink-0">3D Tour:</span>
                        <a href={vendor.portfolio.find(p => p.virtualTourUrl).virtualTourUrl} target="_blank" rel="noopener noreferrer" className="text-[#0E9B00] font-medium text-xs flex items-center gap-1 hover:underline truncate">
                          <FiGlobe size={12} /> View Virtual Tour
                        </a>
                      </div>
                    </li>
                  )}
                </ul>

                <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800/50">
                  <h4 className="font-bold text-[#1D293D] dark:text-white text-sm mb-3">Our Services</h4>
                  <div className="flex flex-wrap gap-2">
                    {(vendor.services || ['Interior Design', 'Turn-key Projects', 'Minimalistic', 'Modular Kitchens', 'Home Styling', 'Space Planning']).map(service => (
                      <span key={service} className="px-3 py-1.5 bg-[#ECFCE6] dark:bg-[#0E9B00]/10 border border-[#0E9B00]/20 text-[#0E9B00] text-[10px] font-bold rounded-full">
                        {service}
                      </span>
                    ))}
                  </div>
                </div>

              </div>

            </div>

          </div>

          {/* Full Width Divider */}
          <div className="w-full h-px bg-slate-200 dark:bg-slate-800 my-10"></div>

          {/* Featured Projects (FULL WIDTH) */}
          <div className="w-full">
            <div className="flex justify-between items-end mb-6">
              <h2 className="text-xl font-bold text-[#1D293D] dark:text-white">Featured Projects</h2>
              {vendor.portfolio && vendor.portfolio.length > 3 && (
                <button onClick={() => setShowAllProjects(true)} className="text-[13px] font-bold text-[#0E9B00] hover:underline">View All Projects</button>
              )}
            </div>

            {featuredProjects.length > 0 ? (
              <div className="grid md:grid-cols-3 gap-6">
                {featuredProjects.map((project, idx) => (
                  <div key={idx} onClick={() => setSelectedProject(project)} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-2xl p-3 cursor-pointer group hover:shadow-md transition-shadow">
                    <div className="h-[200px] rounded-xl relative overflow-hidden mb-4 bg-slate-100 dark:bg-slate-800">
                      {project.images?.[0] ? (
                        <img src={getImageUrl(project.images[0])} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : project.videoUrls?.[0] ? (
                        <video src={getImageUrl(project.videoUrls[0])} className="w-full h-full object-cover opacity-80" muted />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400"><FiGrid size={24} /></div>
                      )}
                      <span className="absolute top-3 left-3 px-3 py-1 bg-white/90 backdrop-blur text-[#1D293D] text-[10px] font-bold rounded-full shadow-sm capitalize">
                        {vendor.category?.replace(/_/g, ' ') || 'Project'}
                      </span>
                    </div>
                    <div className="px-1 pb-1">
                      <h3 className="font-bold text-[#1D293D] dark:text-white text-[15px] mb-1.5 truncate">{project.title}</h3>
                      <p className="text-[11px] font-medium text-[#626A78] dark:text-slate-400 flex items-center gap-1.5 truncate">
                        <FiMapPin className="text-[#0E9B00] shrink-0" size={12} />
                        {project.location || vendor.address?.city || 'Mega Hills, Madhapur, Hyderabad'}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                <p className="text-sm text-slate-500 dark:text-slate-400">No featured projects available.</p>
              </div>
            )}
          </div>

          {/* Full Width Divider */}
          <div className="w-full h-px bg-slate-200 dark:bg-slate-800 my-10"></div>

          {/* Customer Reviews (FULL WIDTH) */}
          <div className="w-full relative mb-8">
            <div className="flex justify-between items-end mb-6">
              <h2 className="text-xl font-bold text-[#1D293D] dark:text-white">Customer Reviews</h2>
              <div className="flex items-center gap-4">
                {reviews.length > 0 && (
                  <button onClick={() => setShowAllReviews(true)} className="text-[13px] font-bold text-[#0E9B00] hover:underline">View All Reviews</button>
                )}
              </div>
            </div>
            
            {reviews.length > 0 ? (
              <div className="flex gap-6 overflow-hidden relative pb-4">
                <button className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-center text-slate-400 hover:text-[#0E9B00] hover:border-[#0E9B00] z-10 -ml-5">
                  <FiChevronLeft size={20} />
                </button>

                {reviews.map((review, i) => (
                  <div key={i} className="flex-1 min-w-[300px] border border-slate-200 dark:border-slate-800 rounded-2xl p-6 bg-white dark:bg-slate-900">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center font-bold text-sm">
                          {review.user?.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="font-bold text-[#1D293D] dark:text-white text-sm">{review.user?.name || 'User'}</p>
                          <p className="text-[10px] text-[#626A78] dark:text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex gap-1 text-[#FF9900]">
                        {[...Array(5)].map((_, idx) => (
                          <FiStar key={idx} className={idx < review.rating ? "fill-[#FF9900]" : "text-slate-200 dark:text-slate-700"} size={14} />
                        ))}
                      </div>
                    </div>
                    
                    <p className="text-[13px] text-[#4B566B] dark:text-slate-400 leading-relaxed line-clamp-3">
                      "{review.comment}"
                    </p>
                  </div>
                ))}

                <button className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0E9B00] text-white shadow-sm flex items-center justify-center hover:bg-[#0F7715] z-10 -mr-5">
                  <FiChevronRight size={20} />
                </button>
              </div>
            ) : (
              <div className="text-center py-8 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 mb-6">
                <p className="text-sm text-slate-500 dark:text-slate-400">No reviews yet for this vendor.</p>
              </div>
            )}
            
            {user?.role !== 'admin' && (
              <div className="mt-6">
                <button onClick={() => setIsReviewModalOpen(true)} className="px-6 py-2.5 bg-white dark:bg-slate-900 border border-[#0E9B00] text-[#0E9B00] text-[13px] font-bold rounded-full hover:bg-[#ECFCE6] transition-colors">
                  Write a Review
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Book Slot Modal */}
      {showBookSlotModal && selectedSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/50 flex justify-between items-center">
              <h3 className="font-bold text-[#1D293D] dark:text-white text-lg">Book Consultation</h3>
              <button onClick={() => setShowBookSlotModal(false)} className="text-slate-400 hover:text-slate-600 dark:text-slate-400">
                <FiX size={20} />
              </button>
            </div>
            
            <form onSubmit={handleBookSlot} className="p-6 space-y-4">
              <div className="p-3 bg-[#ECFCE6] text-[#0E9B00] rounded-lg border border-[#0E9B00]/20 text-sm font-bold flex gap-4">
                <span><FiCalendar className="inline mr-1" /> {new Date(selectedSlot.date).toLocaleDateString()}</span>
                <span><FiClock className="inline mr-1" /> {selectedSlot.timeSlot}</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1D293D] dark:text-white mb-1.5">Your Name</label>
                <input 
                  type="text" required
                  className="w-full px-4 py-2.5 bg-[#F4F6F9] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00]"
                  value={bookSlotForm.clientName} onChange={e => setBookSlotForm({...bookSlotForm, clientName: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1D293D] dark:text-white mb-1.5">Phone Number</label>
                <input 
                  type="tel" required
                  className="w-full px-4 py-2.5 bg-[#F4F6F9] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00]"
                  value={bookSlotForm.clientPhone} onChange={e => setBookSlotForm({...bookSlotForm, clientPhone: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1D293D] dark:text-white mb-1.5">Email Address</label>
                <input 
                  type="email" required
                  className="w-full px-4 py-2.5 bg-[#F4F6F9] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00]"
                  value={bookSlotForm.clientEmail} onChange={e => setBookSlotForm({...bookSlotForm, clientEmail: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#1D293D] dark:text-white mb-1.5">Notes (Optional)</label>
                <textarea 
                  rows="3"
                  className="w-full px-4 py-2 bg-[#F4F6F9] dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00] resize-none"
                  value={bookSlotForm.userNotes} onChange={e => setBookSlotForm({...bookSlotForm, userNotes: e.target.value})}
                ></textarea>
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowBookSlotModal(false)} className="flex-1 py-3 text-[#626A78] dark:text-slate-400 font-bold text-sm bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:bg-slate-700 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-3 bg-[#0E9B00] text-white font-bold text-sm hover:bg-[#0F7715] rounded-xl transition-colors">
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fullscreen Media Lightbox */}
      {selectedMedia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm" onClick={() => setSelectedMedia(null)}>
          <button className="absolute top-6 right-6 text-white hover:text-red-500 transition-colors" onClick={() => setSelectedMedia(null)}>
            <FiX size={32} />
          </button>
          <div className="max-w-5xl w-full max-h-[90vh] flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            {selectedMedia.type === 'video' ? (
              <video src={selectedMedia.url} controls autoPlay className="max-w-full max-h-[85vh] rounded-xl shadow-2xl bg-black" />
            ) : (
              <img src={selectedMedia.url} className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl" alt="Gallery preview" />
            )}
          </div>
        </div>
      )}

      {/* Project Details Modal */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedProject(null)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl relative" onClick={e => e.stopPropagation()}>
            <button className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:bg-slate-700 z-10 transition-colors" onClick={() => setSelectedProject(null)}>
              <FiX size={20} />
            </button>

            <div className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-800/50 shrink-0">
              <span className="px-3 py-1 bg-[#ECFCE6] text-[#0E9B00] text-xs font-bold rounded-full mb-3 inline-block capitalize">
                {vendor.category?.replace(/_/g, ' ') || 'Project'}
              </span>
              <h2 className="text-2xl font-bold text-[#1D293D] dark:text-white mb-2">{selectedProject.title}</h2>
              {selectedProject.description && (
                <p className="text-sm text-[#4B566B] dark:text-slate-400 leading-relaxed max-w-2xl">{selectedProject.description}</p>
              )}
              {selectedProject.virtualTourUrl && (
                <a href={selectedProject.virtualTourUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-brand-600 text-white text-sm font-bold rounded-lg hover:bg-brand-700 transition-colors">
                  <FiGlobe /> View Virtual 3D Tour
                </a>
              )}
            </div>

            <div className="p-6 md:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-800/50 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedProject.images?.map((img, idx) => (
                  <div key={`img-${idx}`} className="rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 cursor-pointer" onClick={() => setSelectedMedia({ type: 'image', url: getImageUrl(img) })}>
                    <img src={getImageUrl(img)} alt={`Project image ${idx + 1}`} className="w-full h-64 object-cover hover:scale-105 transition-transform" />
                  </div>
                ))}
                {selectedProject.videoUrls?.map((vid, idx) => (
                  <div key={`vid-${idx}`} className="rounded-xl overflow-hidden bg-black shadow-sm border border-slate-200 dark:border-slate-800 cursor-pointer relative group" onClick={() => setSelectedMedia({ type: 'video', url: getImageUrl(vid) })}>
                    <video src={getImageUrl(vid)} className="w-full h-64 object-cover opacity-80" muted />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-12 h-12 bg-black/50 group-hover:bg-black/70 rounded-full flex items-center justify-center transition-colors">
                        <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[12px] border-l-white border-b-[8px] border-b-transparent ml-1"></div>
                      </div>
                    </div>
                  </div>
                ))}
                {!selectedProject.images?.length && !selectedProject.videoUrls?.length && (
                  <div className="col-span-full py-12 text-center text-slate-500 dark:text-slate-400 text-sm">
                    No media available for this project.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* All Projects Modal */}
      {showAllProjects && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowAllProjects(false)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-5xl h-[85vh] overflow-hidden flex flex-col shadow-2xl relative" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 dark:border-slate-800/50 flex items-center justify-between shrink-0 sticky top-0 bg-white dark:bg-slate-900 z-10">
              <div>
                <h2 className="text-xl font-bold text-[#1D293D] dark:text-white">{vendor.name}'s Portfolio</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{vendor.portfolio?.length || 0} projects</p>
              </div>
              <button className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:bg-slate-700 transition-colors" onClick={() => setShowAllProjects(false)}>
                <FiX size={20} />
              </button>
            </div>

            <div className="p-6 md:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-800/50 flex-1">
              <div className="grid md:grid-cols-3 gap-6">
                {vendor.portfolio?.map((project, idx) => (
                  <div key={idx} onClick={() => { setShowAllProjects(false); setSelectedProject(project); }} className="block bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden hover:shadow-lg hover:border-[#0E9B00]/30 transition-all cursor-pointer group">
                    <div className="h-40 bg-slate-200 dark:bg-slate-700 relative overflow-hidden">
                      {project.images?.[0] ? (
                        <img src={getImageUrl(project.images[0])} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : project.videoUrls?.[0] ? (
                        <video src={getImageUrl(project.videoUrls[0])} className="w-full h-full object-cover opacity-80" muted />
                      ) : (
                        <div className="w-full h-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400"><FiGrid size={24} /></div>
                      )}
                      <span className="absolute top-3 left-3 px-2.5 py-1 bg-white dark:bg-slate-900/90 backdrop-blur-sm text-[#1D293D] dark:text-white text-[10px] font-bold rounded-full shadow-sm capitalize">
                        {vendor.category?.replace(/_/g, ' ') || 'Project'}
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-[#1D293D] dark:text-white text-base mb-1.5 truncate group-hover:text-[#0E9B00] transition-colors">{project.title}</h3>
                      {project.description && (
                        <p className="text-[12px] text-[#626A78] dark:text-slate-400 line-clamp-2 leading-relaxed">{project.description}</p>
                      )}
                      {project.virtualTourUrl && (
                        <div className="mt-3">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-brand-600 bg-brand-50 px-2 py-1 rounded-md">
                            <FiGlobe size={10} /> 3D Tour Available
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* All Reviews Modal */}
      {showAllReviews && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowAllReviews(false)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl relative" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-slate-100 dark:border-slate-800/50 flex items-center justify-between shrink-0 sticky top-0 bg-white dark:bg-slate-900 z-10">
              <div>
                <h2 className="text-xl font-bold text-[#1D293D] dark:text-white">All Customer Reviews</h2>
                <div className="flex items-center gap-2 mt-1 text-sm">
                  <span className="font-bold text-[#1D293D] dark:text-white">{vendor.rating?.toFixed(1) || '4.8'}</span>
                  <div className="flex gap-0.5 text-yellow-400">
                    {[...Array(5)].map((_, idx) => (
                      <FiStar key={idx} className={idx < Math.round(vendor.rating || 5) ? "fill-yellow-400" : "text-slate-300"} size={14} />
                    ))}
                  </div>
                  <span className="text-[#626A78] dark:text-slate-400">({reviews.length} Reviews)</span>
                </div>
              </div>
              <button className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:bg-slate-700 transition-colors" onClick={() => setShowAllReviews(false)}>
                <FiX size={20} />
              </button>
            </div>

            <div className="p-6 md:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-800/50 flex-1 space-y-4">
              {reviews.map((review, i) => (
                <div key={i} className="border border-slate-200 dark:border-slate-800 rounded-xl p-6 bg-white dark:bg-slate-900 shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-lg">
                        {review.user?.name?.charAt(0) || review.author?.name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <p className="font-bold text-[#1D293D] dark:text-white">{review.user?.name || review.author?.name || 'Anonymous User'}</p>
                        <p className="text-xs text-[#626A78] dark:text-slate-400">{new Date(review.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <div className="flex gap-1 text-yellow-400">
                      {[...Array(5)].map((_, idx) => (
                        <FiStar key={idx} className={idx < review.rating ? "fill-yellow-400" : "text-slate-300"} size={14} />
                      ))}
                    </div>
                  </div>
                  
                  {review.title && <h4 className="font-bold text-[#1D293D] dark:text-white mb-2">{review.title}</h4>}
                  
                  <p className="text-sm text-[#4B566B] dark:text-slate-400 leading-relaxed">
                    "{review.comment}"
                  </p>
                  
                  {(review.pros?.length > 0 || review.cons?.length > 0) && (
                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/50 flex flex-wrap gap-2">
                      {review.pros?.map((pro, idx) => (
                        <span key={`pro-${idx}`} className="px-2 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-full border border-green-100">+ {pro}</span>
                      ))}
                      {review.cons?.map((con, idx) => (
                        <span key={`con-${idx}`} className="px-2 py-1 bg-red-50 text-red-700 text-xs font-medium rounded-full border border-red-100">- {con}</span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <WriteReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        targetType="vendor"
        targetId={id}
        onSuccess={() => {
          // Re-fetch reviews to show the new one
          reviewAPI.getAll({ targetType: 'vendor', targetId: id })
            .then(res => setReviews(res.data?.data || []))
            .catch(console.error);
        }}
      />

      {/* Quote Modal */}
      {showQuoteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowQuoteModal(false)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 w-full max-w-md shadow-2xl transform transition-all" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[#1D293D] dark:text-white">Request a Quote</h3>
              <button onClick={() => setShowQuoteModal(false)} className="text-slate-400 hover:text-slate-600 dark:text-slate-400"><FiX size={24} /></button>
            </div>
            <p className="text-sm text-[#4B566B] dark:text-slate-400 mb-6">Provide your details to get a customized quote from {vendor.name}.</p>
            
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1D293D] dark:text-white mb-1.5">Your Name</label>
                <input type="text" value={quoteForm.name} onChange={e => setQuoteForm({...quoteForm, name: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-[#0E9B00]" placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1D293D] dark:text-white mb-1.5">Email Address</label>
                <input type="email" value={quoteForm.email} onChange={e => setQuoteForm({...quoteForm, email: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-[#0E9B00]" placeholder="john@example.com" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1D293D] dark:text-white mb-1.5">Phone Number</label>
                <input type="tel" value={quoteForm.phone} onChange={e => setQuoteForm({...quoteForm, phone: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-[#0E9B00]" placeholder="+91 98765 43210" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1D293D] dark:text-white mb-1.5">Message / Requirements</label>
                <textarea value={quoteForm.message} onChange={e => setQuoteForm({...quoteForm, message: e.target.value})} rows={3} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-[#0E9B00] resize-none" placeholder="Describe your requirements..."></textarea>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button onClick={() => setShowQuoteModal(false)} className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 text-[#4B566B] dark:text-slate-400 rounded-xl text-sm font-bold hover:bg-slate-200 dark:bg-slate-700 transition-colors">Cancel</button>
              <button onClick={handleRequestQuote} disabled={!quoteForm.name || !quoteForm.phone} className="flex-1 py-3 bg-[#0E9B00] text-white rounded-xl text-sm font-bold hover:bg-[#0F7715] shadow-md transition-colors disabled:opacity-50">Submit Request</button>
            </div>
          </div>
        </div>
      )}
      {/* Book Slot Modal */}
      {showBookSlotModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowBookSlotModal(false)}>
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 w-full max-w-lg shadow-2xl transform transition-all max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-[#1D293D] dark:text-white">Book Consultation</h3>
              <button onClick={() => setShowBookSlotModal(false)} className="text-slate-400 hover:text-slate-600 dark:text-slate-400"><FiX size={24} /></button>
            </div>
            
            <div className="mb-6">
              <label className="block text-sm font-bold text-[#1D293D] dark:text-white mb-3">Available Slots</label>
              {slots.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-lg text-center">No available slots found for this vendor.</p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {slots.map(slot => (
                    <button 
                      key={slot._id}
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-3 rounded-xl border text-left transition ${selectedSlot?._id === slot._id ? 'border-[#0E9B00] bg-[#ECFCE6]' : 'border-slate-200 dark:border-slate-800 hover:border-brand-300'}`}
                    >
                      <div className="text-sm font-bold text-[#1D293D] dark:text-white">{new Date(slot.date).toLocaleDateString()}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{slot.timeSlot}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {selectedSlot && (
              <form onSubmit={handleBookSlot} className="space-y-4 border-t border-slate-100 dark:border-slate-800/50 pt-6">
                <div>
                  <label className="block text-xs font-semibold text-[#1D293D] dark:text-white mb-1.5">Your Name</label>
                  <input required type="text" value={bookSlotForm.clientName} onChange={e => setBookSlotForm({...bookSlotForm, clientName: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-[#0E9B00]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1D293D] dark:text-white mb-1.5">Phone Number</label>
                  <input required type="tel" value={bookSlotForm.clientPhone} onChange={e => setBookSlotForm({...bookSlotForm, clientPhone: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-[#0E9B00]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1D293D] dark:text-white mb-1.5">Email</label>
                  <input required type="email" value={bookSlotForm.clientEmail} onChange={e => setBookSlotForm({...bookSlotForm, clientEmail: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-[#0E9B00]" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1D293D] dark:text-white mb-1.5">Notes (Optional)</label>
                  <textarea value={bookSlotForm.userNotes} onChange={e => setBookSlotForm({...bookSlotForm, userNotes: e.target.value})} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:border-[#0E9B00] resize-none" rows="2"></textarea>
                </div>
                
                <button type="submit" className="w-full py-3 mt-4 bg-[#0E9B00] text-white rounded-xl text-sm font-bold hover:bg-[#0F7715] shadow-md transition-colors">Confirm Booking</button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
