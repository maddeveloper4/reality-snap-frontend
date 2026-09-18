import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { builderAPI, reviewAPI, qaAPI, magazineAPI } from '@/services/api';
import {
  FiStar, FiMapPin, FiCheckCircle, FiPhone, FiMail, FiGlobe,
  FiCheck, FiHome, FiAward, FiCalendar, FiArrowLeft, FiClock
} from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { MdLocationOn } from 'react-icons/md';
import QASection from '@/components/profile/QASection';

import BuilderReviews, { BuilderReviewModal, BuilderQAModal } from '@/components/builder/BuilderReviews';
import PortfolioGallery from '@/components/common/PortfolioGallery';

export default function BuilderDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();

  const [builder, setBuilder] = useState(null);
  const [projects, setProjects] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState([]);
  const [questions, setQuestions] = useState([]);

  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });

  const [showQAModal, setShowQAModal] = useState(false);
  const [qaForm, setQaForm] = useState({ question: '' });
  const [submittingQuestion, setSubmittingQuestion] = useState(false);

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 0, comment: '', project: '', completedMonth: '', completedYear: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);

  const defaultServices = [
    'Residential Projects || Modern homes for family living. Built with quality and comfort.',
    'Commercial Projects || Business spaces in prime locations. Designed for growth and success.',
    'Luxury Villas || Exclusive villas with premium living. Designed for comfort and privacy.',
    'Townships || Integrated communities with amenities. Everything you need in one place.',
    'Apartments || Modern apartments for urban lifestyles. Smart layouts and convenience.',
    'Mixed-use Developments || Live, work, and connect seamlessly. A blend of homes and businesses.',
  ];

  useEffect(() => { if (id) fetchBuilder(); }, [id]);

  const fetchBuilder = async () => {
    try {
      const [builderRes, projectRes] = await Promise.all([builderAPI.getById(id), builderAPI.getProjects(id)]);
      setBuilder(builderRes.data.data);
      setProjects(projectRes.data.data || []);
      setServices(builderRes.data.data.services?.length ? builderRes.data.data.services : defaultServices);

      try {
        const [reviewRes, qaRes] = await Promise.allSettled([
          reviewAPI.getAll({ targetType: 'builder', targetId: id }),
          qaAPI.getQuestions({ targetType: 'builder', targetId: id }),
        ]);
        if (reviewRes.status === 'fulfilled') setReviews(reviewRes.value.data.data || []);
        if (qaRes.status === 'fulfilled') setQuestions(qaRes.value.data.data || []);
      } catch (err) {}
    } catch (err) {
      setBuilder(null); setProjects([]); setReviews([]); setQuestions([]);
    } finally { setLoading(false); }
  };

  const reloadReviews = async () => {
    const revRes = await reviewAPI.getAll({ targetType: 'builder', targetId: id });
    setReviews(revRes.data?.data || []);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to submit a review'); return; }
    if (reviewForm.rating === 0) { toast.error('Please select a rating'); return; }
    try {
      setSubmittingReview(true);
      const payload = {
        targetType: 'builder', targetId: id,
        rating: reviewForm.rating, comment: reviewForm.comment, project: reviewForm.project,
        completedDate: reviewForm.completedMonth && reviewForm.completedYear ? `${reviewForm.completedMonth} ${reviewForm.completedYear}` : '',
      };
      if (editingReviewId) { await reviewAPI.update(editingReviewId, payload); toast.success('Review updated!'); }
      else { await reviewAPI.create(payload); toast.success('Review submitted!'); }
      setShowReviewModal(false); setEditingReviewId(null);
      setReviewForm({ rating: 0, comment: '', project: '', completedMonth: '', completedYear: '' });
      await reloadReviews();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit review'); }
    finally { setSubmittingReview(false); }
  };

  const handleEditReview = (review) => {
    setEditingReviewId(review._id);
    setReviewForm({
      rating: review.rating || 0, comment: review.comment || '', project: review.project || '',
      completedMonth: review.completedDate ? review.completedDate.split(' ')[0] : '',
      completedYear: review.completedDate ? review.completedDate.split(' ')[1] : '',
    });
    setShowReviewModal(true);
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await reviewAPI.delete(reviewId);
      toast.success('Review deleted'); await reloadReviews();
    } catch (err) { toast.error('Failed to delete review'); }
  };

  const handleSubmitContact = async (e) => {
    e.preventDefault();
    if (!contactForm.phone || contactForm.phone.trim().length < 5) { toast.error('Please enter a valid phone number (min 5 digits)'); return; }
    try {
      await builderAPI.inquire(id, contactForm);
      toast.success('Your message has been sent to the builder!');
      setContactForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to send message'); }
  };

  const handleSubmitQuestion = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to ask a question'); return; }
    try {
      setSubmittingQuestion(true);
      await qaAPI.askQuestion({ targetType: 'builder', targetId: id, title: qaForm.question, content: qaForm.question });
      toast.success('Question submitted!');
      setShowQAModal(false); setQaForm({ question: '' });
      const qaRes = await qaAPI.getQuestions({ targetType: 'builder', targetId: id });
      setQuestions(qaRes.data.data || []);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to submit question'); }
    finally { setSubmittingQuestion(false); }
  };

  if (loading) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse mb-6" />
    </div>
  );
  if (!builder) return <div className="text-center py-20"><p className="text-slate-500 dark:text-[#B4BFBA]">Builder not found.</p></div>;

  const avgRating = reviews.length > 0 ? (reviews.reduce((acc, curr) => acc + (curr.rating || 0), 0) / reviews.length).toFixed(1) : (builder.rating?.toFixed(1) || '0.0');

  const galleryImages = [];
  const galleryVideos = [];
  if (projects?.length > 0) {
    projects.forEach(project => {
      if (project.media && Array.isArray(project.media)) {
        project.media.forEach(m => {
          if (m.url && !m.url.match(/\.(mp4|webm|mkv|avi)$/i)) galleryImages.push(m.url);
          else if (m.url) galleryVideos.push(m.url);
        });
      }
      if (project.videoWalkthroughUrl) galleryVideos.push(project.videoWalkthroughUrl);
    });
  }

  return (
    <>
      <Head>
        <title>{builder.name} · Realto</title>
        <meta name="description" content={`View projects and reviews for ${builder.name} on Realto.`} />
      </Head>

      <div className="bg-[#FFFFFF] dark:bg-[var(--rt-bg-page)] min-h-screen pb-16">
        <div className="w-full mx-auto px-4 lg:pl-[32px] lg:pr-[80px] pt-6">

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm font-semibold text-[#091638] dark:text-[var(--rt-text-primary)] mb-6">
            <Link href="/" className="flex items-center gap-2 hover:opacity-80"><FiArrowLeft size={16} /> Home</Link>
            <span>&gt;</span>
            <Link href="/builders" className="hover:text-[#0E9B00]">Builders</Link>
            <span>&gt;</span>
            <span>{builder.name}</span>
          </div>

          {/* Hero Banner with Inset Logo */}
          <div className="relative mb-8">
            <div className="w-full h-[400px] rounded-[16px] overflow-hidden bg-slate-900 shadow-sm relative">
              <img src={builder.coverImage || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1600&h=400&fit=crop'} alt="Builder Hero" className="w-full h-full object-cover opacity-80" onError={e => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/1200x400'; }} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            </div>
            <div className="absolute bottom-0 left-8 w-[150px] h-[150px] bg-white rounded-[16px] shadow-[0_4px_12px_rgba(0,0,0,0.1)] z-10 translate-y-1/2 flex items-center justify-center overflow-hidden dark:bg-[var(--rt-bg-card)]">
              {builder.logo ? <img src={builder.logo} alt={builder.name} className="w-full h-full object-cover" /> : (
                <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-slate-300">{builder.name?.[0]?.toUpperCase()}</div>
              )}
            </div>
          </div>

          {/* Header Info */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8 pt-20 pl-2">
            <div>
              <div className="flex items-center gap-4 mb-2">
                <h1 className="text-[32px] font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)]">{builder.name}</h1>
                {builder.isVerified && <span className="flex items-center gap-1.5 px-3 py-1 bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)] text-[#0E9B00] rounded-full text-xs font-bold"><FiCheckCircle size={14} /> Verified</span>}
              </div>
              <p className="text-[15px] font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] flex items-center gap-1.5 mt-2">
                <MdLocationOn className="text-[#0E9B00]" size={20} /> {builder.city || 'Location not specified'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <FiStar className="text-[#F1B105] fill-[#F1B105]" size={24} />
              <span className="text-[24px] font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)]">{avgRating}</span>
              <span className="text-[#626A78] dark:text-[var(--rt-text-secondary)]">({reviews.length > 0 ? reviews.length : (builder.reviewCount || 0)} Reviews)</span>
            </div>
          </div>

          {/* Main 2-Column Layout */}
          <div className="flex flex-col lg:flex-row gap-8 mb-12">

            {/* Left Column */}
            <div className="flex-1 space-y-12">
              {/* About */}
              <div className="bg-white rounded-[16px] p-8 border border-[#E9ECEF] shadow-[0_2px_10px_-4px_rgba(0,0,0,0.1)] dark:bg-[var(--rt-bg-card)]">
                <h2 className="text-[20px] font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-4">About</h2>
                <p className="text-[14px] text-[#626A78] dark:text-[var(--rt-text-secondary)] leading-relaxed mb-6">{builder.description || 'No description available.'}</p>
                <div className="flex items-center justify-between border-t border-[#D9D9D9] pt-6">
                  {[
                    { icon: <FiCheckCircle size={20} />, value: builder.completedProjects || 0, label: 'Projects Completed' },
                    { icon: <FiClock size={20} />, value: builder.ongoingProjects || 0, label: 'Ongoing Projects' },
                    { icon: <FiCheckCircle size={20} />, value: builder.totalProjects || 0, label: 'Total Projects' },
                  ].map(({ icon, value, label }, i) => (
                    <div key={i} className="flex items-center gap-3 w-[30%]" style={{ justifyContent: i === 1 ? 'center' : i === 2 ? 'flex-end' : 'flex-start' }}>
                      <div className="w-10 h-10 rounded-full bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)] text-[#0E9B00] flex items-center justify-center shrink-0">{icon}</div>
                      <div>
                        <p className="text-[15px] font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)]">{value}</p>
                        <p className="text-[12px] text-[#626A78] dark:text-[var(--rt-text-secondary)]">{label}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Gallery Section */}
              <PortfolioGallery images={galleryImages} videos={galleryVideos} title="Project Gallery" />

              {/* Services */}
              <div className="mt-8">
                <h2 className="text-[20px] font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-6">Our Services</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {services.map((service, idx) => {
                    const [name, description] = (typeof service === 'string' ? service : service.name + (service.description ? ' || ' + service.description : '')).split(' || ');
                    return (
                      <div key={idx} className="bg-white rounded-[20px] px-6 py-10 border border-[#E9ECEF] flex flex-col items-center text-center shadow-sm h-[260px] dark:bg-[var(--rt-bg-card)]">
                        <div className="w-[72px] h-[72px] rounded-full bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)] text-[#0E9B00] flex items-center justify-center mb-6 shrink-0"><FiCheckCircle size={34} strokeWidth={2} /></div>
                        <h3 className="text-[15px] font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-2 leading-snug">{name}</h3>
                        {description && <p className="text-[13px] text-[#626A78] dark:text-[var(--rt-text-secondary)] leading-relaxed mt-1">{description}</p>}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Q&A Section */}
              <div className="mt-8">
                <QASection targetId={builder._id} targetType="builder" />
              </div>

            </div>

            {/* Right Column */}
            <div className="w-full lg:w-[420px] space-y-8">
              {/* Contact Widget */}
              <div className="bg-white rounded-[16px] p-6 border border-[#E9ECEF] shadow-[0_2px_10px_-4px_rgba(0,0,0,0.1)] dark:bg-[var(--rt-bg-card)]">
                <h3 className="text-[20px] font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-6">Contact us</h3>
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-[#E9ECEF] flex items-center justify-center bg-white shadow-sm shrink-0 dark:bg-[var(--rt-bg-card)]">
                    {builder.logo ? <img src={builder.logo} className="w-full h-full object-cover" alt="" /> : <span className="text-xl font-bold">{builder.name[0]}</span>}
                  </div>
                  <div>
                    <p className="font-bold text-[#091638] dark:text-[var(--rt-text-primary)] text-[15px]">{builder.name}</p>
                    {builder.contactPhone && (
                      <a href={`tel:${builder.contactPhone}`} className="text-[#091638] dark:text-[var(--rt-text-primary)] text-[13px] mt-0.5 flex items-center gap-1.5 font-semibold hover:underline">
                        <FiPhone className="text-[#091638] dark:text-[var(--rt-text-primary)]" size={12} /> <u>{builder.contactPhone}</u>
                      </a>
                    )}
                  </div>
                </div>
                <form onSubmit={handleSubmitContact} className="space-y-4">
                  {[
                    { label: 'Name', key: 'name', type: 'text', placeholder: 'Your full name' },
                    { label: 'Email', key: 'email', type: 'email', placeholder: 'Your email' },
                    { label: 'Phone Number', key: 'phone', type: 'tel', placeholder: 'Your phone number' },
                  ].map(({ label, key, type, placeholder }) => (
                    <div key={key}>
                      <label className="block text-[13px] font-bold text-[#091638] dark:text-[var(--rt-text-primary)] mb-1.5">{label}</label>
                      <input type={type} required placeholder={placeholder} className="w-full px-4 py-2.5 bg-white border border-[#D9D9D9] rounded-[8px] text-[14px] text-[#1D293D] dark:text-[var(--rt-text-primary)] focus:outline-none focus:border-[#0E9B00] dark:bg-[var(--rt-bg-card)]"
                        value={contactForm[key]} onChange={e => setContactForm({ ...contactForm, [key]: e.target.value })} />
                    </div>
                  ))}
                  <div>
                    <label className="block text-[13px] font-bold text-[#091638] dark:text-[var(--rt-text-primary)] mb-1.5">Message</label>
                    <textarea required placeholder="Your message" rows={4} className="w-full px-4 py-2.5 bg-white border border-[#D9D9D9] rounded-[8px] text-[14px] text-[#1D293D] dark:text-[var(--rt-text-primary)] focus:outline-none focus:border-[#0E9B00] resize-none dark:bg-[var(--rt-bg-card)]"
                      value={contactForm.message} onChange={e => setContactForm({ ...contactForm, message: e.target.value })} />
                  </div>
                  <button type="submit" className="w-full py-3 bg-white border-2 border-[#0E9B00] hover:bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)] text-[#0E9B00] font-bold rounded-[8px] transition-colors mt-2 text-[15px]">Send Message</button>
                </form>
              </div>

              {/* Builder Info */}
              <div className="bg-white rounded-[16px] p-6 border border-[#E9ECEF] shadow-[0_2px_10px_-4px_rgba(0,0,0,0.1)] dark:bg-[var(--rt-bg-card)]">
                <h3 className="text-[16px] font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-4">Builder Information</h3>
                <div className="space-y-4">
                  {[
                    { icon: <FiMapPin size={16} className="text-[#626A78] dark:text-[var(--rt-text-secondary)]" />, label: 'Location:', value: builder.city || 'N/A' },
                    { icon: <FiHome size={16} className="text-[#626A78] dark:text-[var(--rt-text-secondary)]" />, label: 'Company Type:', value: builder.companyType || 'Private Limited' },
                    { icon: <FiCalendar size={16} className="text-[#626A78] dark:text-[var(--rt-text-secondary)]" />, label: 'Founded:', value: builder.establishedYear || 'N/A' },
                    { icon: <FiAward size={16} className="text-[#626A78] dark:text-[var(--rt-text-secondary)]" />, label: 'RERA Number:', value: builder.reraNumber || 'Not provided' },
                    { icon: <FiMapPin size={16} className="text-[#626A78] dark:text-[var(--rt-text-secondary)]" />, label: 'Operating Cities:', value: builder.operatingCities?.join(', ') || builder.city || 'N/A' },
                  ].map(({ icon, label, value }) => (
                    <div key={label} className="flex justify-between items-start">
                      <div className="flex items-center gap-2 text-[#1D293D] dark:text-[var(--rt-text-primary)] font-bold text-[14px] w-[40%] shrink-0">{icon} {label}</div>
                      <div className="text-[14px] font-medium text-[#626A78] dark:text-[var(--rt-text-secondary)] text-right">{value}</div>
                    </div>
                  ))}
                  {builder.contactEmail && (
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2 text-[#1D293D] dark:text-[var(--rt-text-primary)] font-bold text-[14px] w-[40%] shrink-0"><FiMail size={16} className="text-[#626A78] dark:text-[var(--rt-text-secondary)]" /> Email:</div>
                      <div className="text-[14px] font-medium text-[#4491ED] hover:underline text-right break-all"><a href={`mailto:${builder.contactEmail}`}>{builder.contactEmail}</a></div>
                    </div>
                  )}
                  {builder.website && (
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2 text-[#1D293D] dark:text-[var(--rt-text-primary)] font-bold text-[14px] w-[40%] shrink-0"><FiGlobe size={16} className="text-[#626A78] dark:text-[var(--rt-text-secondary)]" /> Website:</div>
                      <div className="text-[14px] font-medium text-[#4491ED] hover:underline text-right break-all"><a href={builder.website} target="_blank" rel="noopener noreferrer">{builder.website.replace(/^https?:\/\//, '')}</a></div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-12">
            <div className="h-px w-full bg-[#D9D9D9] my-8 mb-12" />

            {/* Featured Projects */}
            <div>
              <div className="flex justify-between items-end mb-6">
                <h2 className="text-2xl font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)]">Featured Projects</h2>
                <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline">View All Projects</Link>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {projects.length > 0 ? projects.map((project, idx) => (
                  <Link key={idx} href={`/projects/${project._id}`} className="block border border-[#E9ECEF] rounded-[16px] overflow-hidden hover:shadow-lg transition-shadow group">
                    <div className="h-[200px] bg-[#E2E8F0] dark:bg-[var(--rt-bg-input)] relative overflow-hidden flex items-center justify-center">
                      {project.media?.[0]?.url && <img src={project.media[0].url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onError={e => { e.target.style.display = 'none'; }} />}
                      <span className="absolute top-4 left-4 px-3 py-1 bg-white text-[#1D293D] dark:text-[var(--rt-text-primary)] text-xs font-bold rounded-full shadow-sm capitalize z-10 dark:bg-[var(--rt-bg-card)]">{project.propertyType || 'Residential'}</span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] text-lg mb-2 truncate">{project.name}</h3>
                      <p className="text-sm text-[#626A78] dark:text-[var(--rt-text-secondary)] flex items-center gap-1.5 truncate"><FiMapPin className="text-[#0E9B00]" /> {project.address?.locality || ''}, {project.address?.city || ''}</p>
                    </div>
                  </Link>
                )) : [1,2,3].map(idx => (
                  <div key={idx} className="block border border-[#E9ECEF] rounded-[16px] overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="h-[200px] bg-[#E2E8F0] dark:bg-[var(--rt-bg-input)] relative overflow-hidden flex items-center justify-center">
                      <span className="absolute top-4 left-4 px-3 py-1 bg-white text-[#1D293D] dark:text-[var(--rt-text-primary)] text-xs font-bold rounded-full shadow-sm capitalize z-10 dark:bg-[var(--rt-bg-card)]">Residential</span>
                    </div>
                    <div className="p-5">
                      <h3 className="font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] text-lg mb-2 truncate">Project Name {idx}</h3>
                      <p className="text-sm text-[#626A78] dark:text-[var(--rt-text-secondary)] flex items-center gap-1.5 truncate"><FiMapPin className="text-[#0E9B00]" /> Bengaluru, Karnataka</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="h-px w-full bg-[#D9D9D9]" />

            {/* Customer Reviews */}
            <BuilderReviews reviews={reviews} user={user} onAddReview={() => setShowReviewModal(true)} onEdit={handleEditReview} onDelete={handleDeleteReview} />
            <div className="h-px w-full bg-[#D9D9D9]" />
          </div>
        </div>
      </div>

      {/* Modals */}
      <BuilderReviewModal
        show={showReviewModal}
        onClose={() => { setShowReviewModal(false); setEditingReviewId(null); setReviewForm({ rating: 0, comment: '', project: '', completedMonth: '', completedYear: '' }); }}
        onSubmit={handleSubmitReview}
        reviewForm={reviewForm} setReviewForm={setReviewForm}
        submitting={submittingReview} editingId={editingReviewId} projects={projects}
      />
      <BuilderQAModal
        show={showQAModal} onClose={() => setShowQAModal(false)}
        onSubmit={handleSubmitQuestion} qaForm={qaForm} setQaForm={setQaForm} submitting={submittingQuestion}
      />
    </>
  );
}
