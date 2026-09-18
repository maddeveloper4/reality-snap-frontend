import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { useAuth } from '@/context/AuthContext';
import { agentAPI, reviewAPI, qaAPI } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import QASection from '@/components/profile/QASection';
import PortfolioGallery from '@/components/common/PortfolioGallery';
import toast from 'react-hot-toast';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

import { 
  FiChevronLeft, FiChevronRight, FiMapPin, FiStar, FiCheck, FiCheckCircle, 
  FiSearch, FiTrendingUp, FiHeart, FiBookOpen,
  FiCalendar, FiHome, FiBriefcase, FiMessageSquare, FiShield, FiPhone, FiMail, FiX
} from 'react-icons/fi';

export default function BrokerDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { t } = useLanguage();
  const { user } = useAuth();
  const [agent, setAgent] = useState(null);
  const [listings, setListings] = useState([]);
  const [stats, setStats] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // Contact Form State
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });
  
  // Q&A State
  const [questions, setQuestions] = useState([]);
  const [showQAModal, setShowQAModal] = useState(false);
  const [qaForm, setQaForm] = useState({ question: '' });
  const [submittingQuestion, setSubmittingQuestion] = useState(false);

  // Review State
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 0, title: '', comment: '', project: '', completedDate: null });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [hoverRating, setHoverRating] = useState(0);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const [agentRes, statsRes, reviewsRes, qaRes, propertiesRes] = await Promise.all([
          agentAPI.getOne(id).catch(() => ({ data: { data: null } })),
          agentAPI.getStats(id).catch(() => ({ data: { data: null } })),
          reviewAPI.getAll({ targetId: id, targetType: 'agent', limit: 6 }).catch(() => ({ data: { data: [] } })),
          qaAPI.getQuestions({ targetType: 'agent', targetId: id }).catch(() => ({ data: { data: [] } })),
          agentAPI.getProperties(id).catch(() => ({ data: { data: { properties: [] } } }))
        ]);

        // agentAPI.getOne returns { data: { data: agentObject } }
        // some backends wrap in { data: { data: { agent, listings } } }
        const agentData = agentRes.data?.data;
        if (!agentData) {
          setNotFound(true);
          return;
        }

        const agentListings = propertiesRes.data?.data?.properties || propertiesRes.data?.data || [];

        // Handle both response shapes: { agent, listings } or flat agent object
        if (agentData.agent) {
          setAgent(agentData.agent);
          setListings(agentData.listings?.length ? agentData.listings : agentListings);
        } else {
          setAgent(agentData);
          setListings(agentListings);
        }

        if (statsRes.data?.data) setStats(statsRes.data.data);

        const reviewList = reviewsRes.data?.data;
        setReviews(Array.isArray(reviewList) ? reviewList : (reviewList?.reviews || []));

        const qaList = qaRes.data?.data;
        setQuestions(Array.isArray(qaList) ? qaList : (qaList?.questions || []));

      } catch (err) {
        console.error(err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    if (!reviewForm.rating || !reviewForm.comment.trim()) return;
    setSubmittingReview(true);
    try {
      await reviewAPI.create({ targetId: id, targetType: 'agent', rating: reviewForm.rating, title: reviewForm.title, comment: reviewForm.comment, project: reviewForm.project, completedDate: reviewForm.completedDate });
      const refreshed = await reviewAPI.getAll({ targetId: id, targetType: 'agent', limit: 6 });
      const list = refreshed.data?.data;
      setReviews(Array.isArray(list) ? list : (list?.reviews || []));
      setShowReviewModal(false);
      setReviewForm({ rating: 0, title: '', comment: '', project: '', completedDate: null });
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!contactForm.phone || contactForm.phone.trim().length < 5) {
      toast.error('Please enter a valid phone number (min 5 digits)');
      return;
    }
    try {
      await agentAPI.inquire(id, contactForm);
      toast.success('Your message has been sent to the agent!');
      setContactForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    }
  };

  if (loading) {
    return <div className="max-w-6xl mx-auto px-4 py-10"><div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-2xl animate-pulse mb-6" /></div>;
  }

  if (notFound || !agent) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center">
        <p className="text-slate-500 dark:text-[#B4BFBA] mb-4">{t('brokers.empty')}</p>
        <Link href="/brokers" className="text-brand-600 hover:underline">&larr; {t('brokers.title')}</Link>
      </div>
    );
  }

  const joined = agent.createdAt ? new Date(agent.createdAt).getFullYear() : '';
  const agentName = agent.user?.name || agent.name || 'Agent';
  const firstName = agentName.split(' ')[0];
  const agentAvatar = agent.user?.avatar || agent.avatar;
  const agentPhone = agent.user?.phone || agent.phone;
  const agentEmail = agent.user?.email || agent.email;

  const galleryImages = [];
  const galleryVideos = [];
  if (listings?.length > 0) {
    listings.forEach(listing => {
      if (listing.media && Array.isArray(listing.media)) {
        listing.media.forEach(m => {
          if (m.url && !m.url.match(/\.(mp4|webm|mkv|avi)$/i)) galleryImages.push(m.url);
          else if (m.url) galleryVideos.push(m.url);
        });
      }
      if (listing.videoUrl) galleryVideos.push(listing.videoUrl);
      if (listing.videoUrls) listing.videoUrls.forEach(v => galleryVideos.push(v));
      if (listing.virtualTourUrl) galleryVideos.push(listing.virtualTourUrl);
    });
  }

  return (
    <>
      <Head>
        <title>{agentName} · Realto</title>
        <meta name="description" content={`${agentName} — verified real estate ${agent.role || 'Agent'} on Realto.`} />
      </Head>

      <div className="bg-[#F4F6F9] min-h-screen pb-16 flex relative dark:bg-[var(--rt-bg-page)]">
        <div className="w-full lg:pl-[32px] lg:pr-[80px] px-4 pt-6 pb-12">

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-[17px] font-semibold text-[#091638] dark:text-[#B4BFBA] mb-6">
            <Link href="/brokers" className="hover:text-[#0E9B00]">
              &larr;
            </Link>
            <Link href="/" className="hover:text-[#0E9B00] ml-1">Home</Link>
            <span className="text-sm">&gt;</span>
            <Link href="/brokers" className="hover:text-[#0E9B00]">Agents</Link>
            <span className="text-sm">&gt;</span>
            <span>{agentName}</span>
          </div>

          {/* Hero Banner */}
          <div className="rounded-2xl overflow-hidden relative mb-8 shadow-md" style={{ background: 'linear-gradient(90deg, #2A3632 0%, #212C28 40%, rgba(33, 44, 40, 0.8) 100%), url("https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/agent-detail-bg.png")', backgroundSize: 'cover', backgroundPosition: 'right' }}>

            <div className="p-6 md:p-8 relative z-10 flex flex-col md:flex-row items-center md:items-stretch gap-8">

              {/* Agent Photo */}
              <div className="w-48 h-48 md:w-[220px] md:h-[260px] rounded-2xl overflow-hidden shrink-0 bg-slate-200 dark:bg-slate-700">
                {agentAvatar ? (
                  <img src={agentAvatar} alt={agentName} className="w-full h-full object-cover" onError={(e) => { e.target.onerror = null; e.target.src = 'https://via.placeholder.com/200'; }} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#0E9B00] text-white text-5xl font-bold">
                    {agentName[0]?.toUpperCase()}
                  </div>
                )}
              </div>

              {/* Agent Info */}
              <div className="flex-1 flex flex-col justify-between py-2 text-center md:text-left text-white">
                <div>
                  <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-4">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)] rounded-full text-[13px] font-semibold text-[#0E9B00] border border-transparent dark:border-white/5 dark:text-[var(--rt-text-primary)] mb-4">
                        <FiCheckCircle className="text-[#0E9B00] fill-[#ECFCE6] dark:fill-[var(--rt-green-surface)]" size={16} /> Verified
                      </div>
                      <h1 className="text-3xl md:text-[32px] font-bold text-white mb-1.5">{agentName}</h1>
                      <p className="text-white/80 text-[15px] mb-4">{agent.role || 'Residential Sales Consultant'}</p>
   
                      <div className="flex flex-col items-center md:items-start gap-2 text-[13px] text-white">
                        <span className="flex items-center gap-1.5 font-medium"><FiMapPin size={14} className="text-white" /> {agent.city || 'Hyderabad'}, {agent.state || 'Telangana'}</span>
                        <span className="flex items-center gap-1.5 font-bold"><FiStar size={14} className="text-[#FEB823] fill-[#FEB823]" /> 0.0 <span className="text-white/80 font-medium ml-1">(0 Reviews)</span></span>
                      </div>
                    </div>

                    <button className="px-6 py-2.5 bg-white text-[#0E9B00] text-[14px] font-bold rounded-full hover:bg-gray-100 transition shadow-sm hidden md:block self-start">
                      Call Now
                    </button>
                  </div>
                </div>

                {/* Stats Row */}
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-y-4 mt-8 md:mt-0 pt-6 border-t border-white/10 md:border-t-0 md:pt-0">
                  <div className="pr-6 md:pr-10 border-r border-white/20">
                    <p className="text-[20px] md:text-[22px] font-bold leading-tight text-white">{stats?.dealsClosed > 0 ? `${stats.dealsClosed}+` : (agent.dealsClosed > 0 ? `${agent.dealsClosed}+` : '0')}</p>
                    <p className="text-[12px] md:text-[13px] text-white/80 font-medium mt-1">Deals Closed</p>
                  </div>
                  <div className="px-6 md:px-10 border-r border-white/20">
                    <p className="text-[20px] md:text-[22px] font-bold leading-tight text-white">{stats?.experienceYears > 0 ? `${stats.experienceYears}+` : (agent.experienceYears > 0 ? `${agent.experienceYears}+` : '0')}</p>
                    <p className="text-[12px] md:text-[13px] text-white/80 font-medium mt-1">Years Experience</p>
                  </div>
                  <div className="px-6 md:px-10 border-r border-white/20">
                    <p className="text-[20px] md:text-[22px] font-bold leading-tight text-white">30+</p>
                    <p className="text-[12px] md:text-[13px] text-white/80 font-medium mt-1">Expert Designers</p>
                  </div>
                  <div className="pl-6 md:pl-10">
                    <p className="text-[20px] md:text-[22px] font-bold leading-tight text-white">₹150 Cr+</p>
                    <p className="text-[12px] md:text-[13px] text-white/80 font-medium mt-1">Total Sales</p>
                  </div>
                </div>

              </div>
            </div>
          </div>

          {/* Main 2-Column Layout */}
          <div className="flex flex-col lg:flex-row gap-8">

            {/* Left Column */}
            <div className="flex-1 space-y-8">

              {/* About Section */}
              <div className="bg-white dark:bg-[#14223A] rounded-[16px] shadow-[0px_8px_24px_rgba(149,157,165,0.2)] p-6 md:p-8">
                <h2 className="text-xl font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-4">About {firstName}</h2>
                <p className="text-sm text-[#4B566B] leading-relaxed mb-8">
                  {firstName} has over 11 years of extensive real estate experience, specializing in premium residential properties across Hyderabad. With a deep understanding of local market trends and property valuations, {firstName} is committed to providing transparent, end-to-end real estate solutions for buyers, sellers, and investors.
                </p>

                <div className="flex flex-col gap-y-3 text-[13px] md:text-[14px] mt-6">
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-[#0E9B00] bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)] rounded-full" size={20} />
                    <div><span className="text-[#091638] dark:text-[var(--rt-text-primary)] font-bold">Specialization:</span> <span className="text-[#626A78] dark:text-[var(--rt-text-secondary)] ml-2 font-medium">Residential Sales</span></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-[#0E9B00] bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)] rounded-full" size={20} />
                    <div><span className="text-[#091638] dark:text-[var(--rt-text-primary)] font-bold">Property Types:</span> <span className="text-[#626A78] dark:text-[var(--rt-text-secondary)] ml-2 font-medium">Apartment, Villa, Plot</span></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-[#0E9B00] bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)] rounded-full" size={20} />
                    <div><span className="text-[#091638] dark:text-[var(--rt-text-primary)] font-bold">Languages:</span> <span className="text-[#626A78] dark:text-[var(--rt-text-secondary)] ml-2 font-medium">English, Hindi, Telugu</span></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-[#0E9B00] bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)] rounded-full" size={20} />
                    <div><span className="text-[#091638] dark:text-[var(--rt-text-primary)] font-bold">RERA ID:</span> <span className="text-[#626A78] dark:text-[var(--rt-text-secondary)] ml-2 font-medium">TS/AG/2021/1258</span></div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FiCheckCircle className="text-[#0E9B00] bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)] rounded-full" size={20} />
                    <div><span className="text-[#091638] dark:text-[var(--rt-text-primary)] font-bold">Member Since:</span> <span className="text-[#626A78] dark:text-[var(--rt-text-secondary)] ml-2 font-medium">Jan 2021</span></div>
                  </div>
                </div>
              </div>

              {/* Gallery Section */}
              <PortfolioGallery images={galleryImages} videos={galleryVideos} title="Agent Portfolio" />

              {/* Areas of Expertise */}
              <div className="bg-white dark:bg-[#14223A] rounded-[16px] shadow-[0px_8px_24px_rgba(149,157,165,0.2)] p-6 md:p-8">
                <h2 className="text-xl font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-4">Areas of Expertise</h2>
                <div className="flex flex-wrap gap-2 mb-8 mt-2">
                  {(agent.operatingLocalities && agent.operatingLocalities.length > 0 ? agent.operatingLocalities : ['Gachibowli', 'Kokapet', 'Madhapur', 'Financial District', 'Nallagandla', 'Manikonda']).map(skill => (
                    <span key={skill} className="px-4 py-1 bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)] border border-[#BDE8B3] text-[#222222] dark:text-[var(--rt-text-secondary)] text-[13px] font-medium rounded-full">
                      {skill}
                    </span>
                  ))}
                </div>

                <h3 className="text-base font-bold text-[#000000] dark:text-[var(--rt-text-primary)] mb-4">Why Clients Choose {firstName}?</h3>
                <ul className="space-y-2.5">
                  {[
                    'In-depth local market knowledge',
                    'Honest advice & transparent deals',
                    'Quick response & personalized service',
                    'Best price negotiation',
                    'Complete support till property registration'
                  ].map(reason => (
                    <li key={reason} className="flex items-center gap-2 text-[13px] md:text-[14px] font-medium text-[#222222] dark:text-[var(--rt-text-secondary)]">
                      <FiCheckCircle className="text-[#0E9B00]" size={20} />
                      {reason}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Q&A Section */}
              <div className="bg-white dark:bg-[#14223A] rounded-[16px] shadow-[0px_8px_24px_rgba(149,157,165,0.2)]">
                <QASection targetId={agent._id} targetType="agent" />
              </div>

            </div>

            {/* Right Column (Sidebar) */}
            <div className="w-full lg:w-[350px]">
              <div className="sticky top-24">

                {/* Contact Widget */}
                <div className="bg-white dark:bg-[#14223A] rounded-[20px] shadow-[0px_8px_24px_rgba(149,157,165,0.2)] p-6 md:p-8">
                  <h3 className="text-xl font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-4">Contact us</h3>

                  <div className="mb-6">
                    <p className="font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] text-sm mb-1.5">{agentName}</p>
                    <div className="space-y-1.5">
                      <a href={`tel:${agentPhone}`} className="flex items-center gap-2 text-sm text-[#4B566B] dark:text-[var(--rt-text-secondary)] hover:text-[#0E9B00] transition-colors">
                        <FiPhone size={14} className="text-[#626A78] dark:text-[var(--rt-text-secondary)]" /> {agentPhone}
                      </a>
                      <a href={`mailto:${agentEmail}`} className="flex items-center gap-2 text-sm text-[#4B566B] dark:text-[var(--rt-text-secondary)] hover:text-[#0E9B00] transition-colors">
                        <FiMail size={14} className="text-[#626A78] dark:text-[var(--rt-text-secondary)]" /> <span className="line-clamp-1">{agentEmail}</span>
                      </a>
                    </div>
                  </div>

                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div>
                      <label className="block text-[14px] font-bold text-[#091638] dark:text-[#F5F7F6] mb-1.5">Name</label>
                      <input
                        type="text"
                        required
                        placeholder="Your full name"
                        className="w-full h-[48px] px-4 bg-white dark:bg-[#14223A] border border-[#E6E9ED] rounded-[8px] text-[14px] text-[#091638] dark:text-slate-100 placeholder-[#999999] focus:outline-none focus:border-[#0E9B00]"
                        value={contactForm.name}
                        onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[14px] font-bold text-[#091638] dark:text-[#F5F7F6] mb-1.5">Email</label>
                      <input
                        type="email"
                        required
                        placeholder="Your email"
                        className="w-full h-[48px] px-4 bg-white dark:bg-[#14223A] border border-[#E6E9ED] rounded-[8px] text-[14px] text-[#091638] dark:text-slate-100 placeholder-[#999999] focus:outline-none focus:border-[#0E9B00]"
                        value={contactForm.email}
                        onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[14px] font-bold text-[#091638] dark:text-[#F5F7F6] mb-1.5">Phone Number</label>
                      <input
                        type="tel"
                        required
                        placeholder="Your phone number"
                        className="w-full h-[48px] px-4 bg-white dark:bg-[#14223A] border border-[#E6E9ED] rounded-[8px] text-[14px] text-[#091638] dark:text-slate-100 placeholder-[#999999] focus:outline-none focus:border-[#0E9B00]"
                        value={contactForm.phone}
                        onChange={e => setContactForm({ ...contactForm, phone: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-[14px] font-bold text-[#091638] dark:text-[#F5F7F6] mb-1.5">Message</label>
                      <textarea
                        required
                        placeholder="Your message"
                        rows={4}
                        className="w-full px-4 py-3 bg-white dark:bg-[#14223A] border border-[#E6E9ED] rounded-[8px] text-[14px] text-[#091638] dark:text-slate-100 placeholder-[#999999] focus:outline-none focus:border-[#0E9B00] resize-none min-h-[110px]"
                        value={contactForm.message}
                        onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                      ></textarea>
                    </div>
                    <button
                      type="submit"
                      className="w-full h-[48px] mt-2 bg-white dark:bg-[#14223A] border-[2px] border-[#0E9B00] text-[#0E9B00] font-bold text-[15px] rounded-[8px] hover:bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)] transition-colors"
                    >
                      Send Message
                    </button>
                  </form>

                </div>
              </div>
            </div>

          </div>

          {/* Full Width Sections Below */}
          <div className="mt-8 space-y-8">
            {/* Properties Listed */}
            < div className="bg-transparent" >
              <div className="flex justify-between items-end mb-6 border-b border-slate-200 dark:border-white/5 pb-2">
                <h2 className="text-xl font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)]">Properties Listed By {firstName}{listings.length > 0 ? ` (${listings.length})` : ''}</h2>
                <Link href={`/properties?agentId=${id}`} className="text-sm font-bold text-[#0E9B00] hover:underline mb-1">View All Properties</Link>
              </div>

              {listings.length === 0 ? (
                <p className="text-sm text-slate-400">No listings found for this agent.</p>
              ) : (
                <div className="grid md:grid-cols-3 gap-6">
                  {listings.slice(0, 3).map((property, idx) => (
                    <Link key={property._id || idx} href={`/properties/${property._id}`} className="block bg-white dark:bg-[#14223A] border border-[#E6E9ED] rounded-[20px] p-5 shadow-[0px_1px_2px_rgba(11,32,71,0.04),_0px_6px_20px_rgba(11,32,71,0.06)] hover:shadow-lg transition-shadow group">
                      <div className="h-[275px] bg-slate-200 dark:bg-slate-700 rounded-[12px] relative overflow-hidden mb-4">
                        {property.media?.[0]?.url ? (
                          <img src={property.media[0].url} alt={property.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">No image</div>
                        )}
                        <span className="absolute top-4 left-4 px-[14px] py-[6px] bg-[#ECFCE6] dark:bg-[var(--rt-green-surface)] text-[#222222] dark:text-[var(--rt-text-secondary)] text-[14px] font-semibold rounded-[28px] shadow-sm capitalize">
                          {property.status || 'Residential'}
                        </span>
                      </div>
                      <div className="px-1">
                        <h3 className="font-semibold text-[#000000] dark:text-[var(--rt-text-primary)] text-[20px] mb-2 truncate">{property.title}</h3>
                        <p className="text-[16px] font-semibold text-[#222222] dark:text-[var(--rt-text-secondary)] flex items-center gap-1.5 truncate">
                          <span className="w-6 h-6 rounded-full bg-[#0E9B00] flex items-center justify-center text-white shrink-0"><FiMapPin size={12} /></span>
                          {property.address?.locality ? `${property.address.locality}, ${property.address.city || ''}` : property.address?.city}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div >

            {/* Customer Reviews */}
            < div className="bg-transparent pt-4" >
              <div className="flex justify-between items-end mb-6 border-b border-slate-200 dark:border-white/5 pb-2">
                <h2 className="text-xl font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)]">Customer Reviews{reviews.length > 0 ? ` (${reviews.length})` : ''}</h2>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setShowReviewModal(true)}
                    className="px-4 py-2 bg-[#0E9B00] text-white text-sm font-bold rounded-full hover:bg-[#0F7715] transition-colors"
                  >
                    + Add Review
                  </button>
                  <Link href={`/brokers/${id}/reviews`} className="text-sm font-bold text-[#0E9B00] hover:underline mb-1">View All Reviews</Link>
                </div>
              </div>

              {reviews.length === 0 ? (
                <p className="text-sm text-slate-400 py-4">No reviews yet.</p>
              ) : (
                <div className="flex items-center relative">
                  <button className="absolute -left-4 md:-left-6 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 shadow-sm flex items-center justify-center text-slate-500 hover:text-white hover:bg-[#0E9B00] z-10 transition-colors">
                    <FiChevronLeft />
                  </button>
                  <div className="flex gap-[12px] overflow-x-auto scrollbar-hide py-4 w-full snap-x snap-mandatory px-1 md:px-0">
                    {reviews.map((review, i) => (
                      <div key={review._id || i} className="shrink-0 border border-[#E6E9ED] rounded-[20px] p-[20px] bg-white snap-center flex flex-col justify-between" style={{ width: '394px', maxWidth: '394px', minWidth: '394px', height: '296px' }}>
                        <div>
                          {/* Header: avatar + name/location */}
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-full bg-[#1D293D] text-white flex items-center justify-center font-bold text-lg shrink-0">
                                {(review.userName || review.user?.name || 'U').charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] text-[16px] leading-tight mb-1">{review.userName || review.user?.name}</p>
                                <p className="text-[14px] text-[#626A78] dark:text-[var(--rt-text-secondary)] leading-tight">{review.user?.city || 'Hyderabad'}</p>
                              </div>
                            </div>
                          </div>
                          {/* Rating number + stars */}
                          <div className="flex items-center gap-2 mb-3">
                            <span className="font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] text-[14px]">{review.rating?.toFixed(1) || '5.0'}</span>
                            <div className="flex gap-0.5">
                              {[...Array(5)].map((_, idx) => (
                                <FiStar key={idx} className={idx < (review.rating || 5) ? "fill-[#F1B105] text-[#F1B105]" : "text-slate-300"} size={16} />
                              ))}
                            </div>
                          </div>
                          {/* Review text */}
                          <p className="text-[#4B566B] leading-relaxed mb-4 line-clamp-4 text-[14px]">
                            {review.comment}
                          </p>
                        </div>
                        {/* Project + Completed */}
                        <div className="flex flex-col gap-1 text-[13px]">
                          {review.createdAt ? (
                            <span><span className="font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)]">Date:</span> <span className="text-[#626A78] dark:text-[var(--rt-text-secondary)]">{new Date(review.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span></span>
                          ) : (
                            <span><span className="font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)]">Date:</span> <span className="text-[#626A78] dark:text-[var(--rt-text-secondary)]">N/A</span></span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <button className="absolute -right-4 md:-right-6 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#0E9B00] text-white shadow-sm flex items-center justify-center hover:bg-[#0F7715] z-10 transition-colors">
                    <FiChevronRight />
                  </button>
                </div>
              )}
            </div >

            {/* Q&A */}
            <div className="bg-white dark:bg-[#14223A] rounded-[20px] shadow-[0px_1px_2px_rgba(11,32,71,0.04),_0px_6px_20px_rgba(11,32,71,0.06)] p-6 md:p-8 mb-12">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-[20px] md:text-[22px] font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)]">
                  Questions & Answers {questions.length > 0 ? `(${String(questions.length).padStart(2, '0')})` : ''}
                </h2>
                <button onClick={() => setShowQAModal(true)} className="text-sm font-bold bg-[#0E9B00] text-white px-4 py-2 rounded-full hover:bg-[#0c8500] transition-colors shrink-0">
                  Ask a Question
                </button>
              </div>

              {questions.length > 0 ? (
                <div className="space-y-6 w-full">
                  {questions.map((q, i) => (
                    <div key={q._id} className="pb-6 border-b border-slate-200 dark:border-white/5 last:border-0 last:pb-0">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] text-[15px] md:text-[16px]">Q{i+1}. {q.content || q.title}</h4>
                        {q.isPinned && <span className="bg-blue-50 text-blue-600 text-[10px] uppercase font-bold px-2 py-1 rounded-md shrink-0 border border-blue-100 ml-4">Pinned</span>}
                      </div>

                      {q.answers && q.answers.length > 0 ? (
                        <div className="text-[13px] md:text-[14px] text-[#4B566B]">
                          {q.answers.map((a) => (
                            <p key={a._id} className="mb-2 last:mb-0">
                              {a.content}
                            </p>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[13px] md:text-[14px] text-slate-400 italic">No answers yet.</p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center">
                  <p className="text-[#626A78] dark:text-[var(--rt-text-secondary)] mb-4">No questions have been asked yet.</p>
                  <button onClick={() => setShowQAModal(true)} className="text-sm font-bold bg-[#1D293D] text-white px-6 py-2 rounded-full hover:bg-slate-800 transition-colors">Be the first to ask</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Q/A Modal */}
      {showQAModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-[24px] w-full max-w-md p-8 relative shadow-2xl">
            <button onClick={() => setShowQAModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-[#1D293D] dark:text-[var(--rt-text-primary)]">
              <FiX size={24} />
            </button>
            
            <h3 className="text-2xl font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-2">Ask a Question</h3>
            <p className="text-slate-500 mb-6 text-sm">Have a question about this agent's services? Ask below and they'll respond.</p>
            
            <form onSubmit={async (e) => {
              e.preventDefault();
              if (!qaForm.question.trim()) return;
              try {
                setSubmittingQuestion(true);
                await qaAPI.askQuestion({ 
                  targetType: 'agent', 
                  targetId: id, 
                  title: qaForm.question,
                  content: qaForm.question 
                });
                const qaRes = await qaAPI.getQuestions({ targetType: 'agent', targetId: id });
                setQuestions(qaRes.data?.data || []);
                setShowQAModal(false);
                setQaForm({ question: '' });
              } catch (err) {
                console.error(err);
              } finally {
                setSubmittingQuestion(false);
              }
            }}>
              <div className="mb-4">
                <label className="block text-sm font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-2">Your Question *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="e.g., Do you help with loan assistance?"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00] outline-none resize-none"
                  value={qaForm.question}
                  onChange={(e) => setQaForm({...qaForm, question: e.target.value})}
                ></textarea>
              </div>
              <button
                type="submit"
                disabled={submittingQuestion}
                className="w-full bg-[#0E9B00] text-white font-bold py-3 px-4 rounded-xl hover:bg-[#0c8500] transition-colors disabled:opacity-50"
              >
                {submittingQuestion ? 'Submitting...' : 'Post Question'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setShowReviewModal(false)}>
          <div className="bg-white dark:bg-[#14223A] rounded-2xl shadow-2xl w-full max-w-md p-6 relative" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setShowReviewModal(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 dark:hover:text-white"><FiX size={20} /></button>
            <h3 className="text-xl font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-1">Write a Review</h3>
            <p className="text-sm text-slate-500 mb-6">Share your experience working with {agent?.name}</p>

            <form onSubmit={submitReview} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-2">Your Rating *</label>
                <div className="flex gap-1">
                  {[1,2,3,4,5].map((star) => (
                    <button key={star} type="button" onMouseEnter={() => setHoverRating(star)} onMouseLeave={() => setHoverRating(0)} onClick={() => setReviewForm({ ...reviewForm, rating: star })}>
                      <FiStar size={28} className={`transition-colors ${star <= (hoverRating || reviewForm.rating) ? 'fill-[#FEB823] text-[#FEB823]' : 'text-slate-300'}`} />
                    </button>
                  ))}
                </div>
              </div>
              {/* Title */}
              <div>
                <label className="block text-sm font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-1">Review Title</label>
                <input type="text" placeholder="e.g. Excellent Experience" value={reviewForm.title} onChange={(e) => setReviewForm({ ...reviewForm, title: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] text-sm focus:outline-none focus:border-[#0E9B00]" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Project */}
                <div>
                  <label className="block text-sm font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-1">Project/Service</label>
                  <select value={reviewForm.project} onChange={(e) => setReviewForm({ ...reviewForm, project: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] text-sm focus:outline-none focus:border-[#0E9B00]">
                    <option value="">Select a property/project...</option>
                    {listings.map((listing) => (
                      <option key={listing._id} value={listing._id}>
                        {listing.title}
                      </option>
                    ))}
                    <option value="other">Other Service</option>
                  </select>
                </div>
                {/* Date */}
                <div className="relative">
                  <label className="block text-sm font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-1">Completion Date</label>
                  <DatePicker
                    selected={reviewForm.completedDate}
                    onChange={(date) => setReviewForm({ ...reviewForm, completedDate: date })}
                    dateFormat="MM/yyyy"
                    showMonthYearPicker
                    placeholderText="mm/yyyy"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] text-sm focus:outline-none focus:border-[#0E9B00]"
                    wrapperClassName="w-full"
                  />
                  <FiCalendar className="absolute right-4 top-[38px] text-slate-400 pointer-events-none" size={16} />
                </div>
              </div>

              {/* Comment */}
              <div>
                <label className="block text-sm font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-1">Your Review *</label>
                <textarea required rows={4} placeholder="Tell others about your experience..." value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A] text-sm focus:outline-none focus:border-[#0E9B00] resize-none" />
              </div>
              <button type="submit" disabled={submittingReview || !reviewForm.rating} className="w-full py-3 bg-[#0E9B00] text-white font-bold rounded-xl hover:bg-[#0F7715] transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
