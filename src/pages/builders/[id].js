import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { builderAPI, reviewAPI, qaAPI } from '@/services/api';

import { 
  FiStar, FiMapPin, FiCheckCircle, FiPhone, FiMail, FiGlobe, 
  FiChevronLeft, FiChevronRight, FiCheck, FiHome, FiAward, FiCalendar,
  FiTrash2, FiPlus, FiX, FiArrowLeft, FiClock, FiPlay, FiEdit2
} from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { MdLocationOn } from 'react-icons/md';

export default function BuilderDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [builder, setBuilder] = useState(null);
  const [projects, setProjects] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const { user } = useAuth();
  
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [showQAModal, setShowQAModal] = useState(false);
  const [qaForm, setQaForm] = useState({ question: '' });
  const [questions, setQuestions] = useState([]);
  const [qaStats, setQaStats] = useState(null);
  const [submittingQuestion, setSubmittingQuestion] = useState(false);
  const [replyForm, setReplyForm] = useState({ questionId: null, content: '' });

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 0, comment: '', project: '', completedMonth: '', completedYear: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);

  const [showServiceModal, setShowServiceModal] = useState(false);
  const [serviceForm, setServiceForm] = useState({ name: '', description: '' });
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [services, setServices] = useState([]);

  const defaultServices = [
    { _id: '1', name: 'Residential Projects', description: 'Modern homes for family living. Built with quality and comfort.' },
    { _id: '2', name: 'Commercial Projects', description: 'Business spaces in prime locations. Designed for growth and success.' },
    { _id: '3', name: 'Luxury Villas', description: 'Exclusive villas with premium living. Designed for comfort and privacy.' },
    { _id: '4', name: 'Townships', description: 'Integrated communities with amenities. Everything you need in one place.' },
    { _id: '5', name: 'Apartments', description: 'Modern apartments for urban lifestyles. Smart layouts and convenience.' },
    { _id: '6', name: 'Mixed-use Developments', description: 'Live, work, and connect seamlessly. A blend of homes and businesses.' },
  ];

  const handleEditClick = (review) => {
    setEditingReviewId(review._id);
    setReviewForm({
      rating: review.rating || 0,
      comment: review.comment || '',
      project: review.project || '',
      completedMonth: review.completedDate ? review.completedDate.split(' ')[0] : '',
      completedYear: review.completedDate ? review.completedDate.split(' ')[1] : ''
    });
    setShowReviewModal(true);
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Are you sure you want to delete this review?')) return;
    try {
      await reviewAPI.delete(reviewId);
      toast.success('Review deleted successfully');
      const revRes = await reviewAPI.getAll({ targetType: 'builder', targetId: id });
      setReviews(revRes.data?.data || []);
    } catch (err) {
      toast.error('Failed to delete review');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to submit a review');
      return;
    }
    if (reviewForm.rating === 0) {
      toast.error('Please select a rating');
      return;
    }
    try {
      setSubmittingReview(true);
      const payload = {
        targetType: 'builder',
        targetId: id,
        rating: reviewForm.rating,
        comment: reviewForm.comment,
        project: reviewForm.project,
        completedDate: reviewForm.completedMonth && reviewForm.completedYear 
          ? `${reviewForm.completedMonth} ${reviewForm.completedYear}` 
          : ''
      };
      
      if (editingReviewId) {
        await reviewAPI.update(editingReviewId, payload);
        toast.success('Review updated successfully!');
      } else {
        await reviewAPI.create(payload);
        toast.success('Review submitted successfully!');
      }
      
      setShowReviewModal(false);
      setEditingReviewId(null);
      setReviewForm({ rating: 0, comment: '', project: '', completedMonth: '', completedYear: '' });
      // Reload reviews
      if (id) {
        const revRes = await reviewAPI.getAll({ targetType: 'builder', targetId: id });
        setReviews(revRes.data?.data || []);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleSubmitContact = (e) => {
    e.preventDefault();
    toast.success('Your message has been sent to the builder.');
    setContactForm({ name: '', email: '', message: '' });
  };

  const handleVerifyAward = async (awardId) => {
    try {
      await builderAPI.verifyAward(id, awardId, { isVerified: true });
      toast.success('Award verified successfully');
      fetchBuilder();
    } catch (err) {
      toast.error('Failed to verify award');
    }
  };

  const handleRejectAward = async (awardId) => {
    if (!window.confirm('Are you sure you want to reject and delete this award?')) return;
    try {
      await builderAPI.removeAward(id, awardId);
      toast.success('Award rejected and removed');
      fetchBuilder();
    } catch (err) {
      toast.error('Failed to reject award');
    }
  };

  const handleVerifyAccreditation = async (accreditationId) => {
    try {
      await builderAPI.verifyAccreditation(id, accreditationId, { isVerified: true });
      toast.success('Accreditation verified successfully');
      fetchBuilder();
    } catch (err) {
      toast.error('Failed to verify accreditation');
    }
  };

  const handleRejectAccreditation = async (accreditationId) => {
    if (!window.confirm('Are you sure you want to reject and delete this accreditation?')) return;
    try {
      await builderAPI.removeAccreditation(id, accreditationId);
      toast.success('Accreditation rejected and removed');
      fetchBuilder();
    } catch (err) {
      toast.error('Failed to reject accreditation');
    }
  };

  useEffect(() => { if (id) fetchBuilder(); }, [id]);

  const fetchBuilder = async () => {
    try {
      const [builderRes, projectRes] = await Promise.all([
        builderAPI.getById(id),
        builderAPI.getProjects(id)
      ]);
      setBuilder(builderRes.data.data);
      setProjects(projectRes.data.data || []);
      setServices(builderRes.data.data.services || defaultServices);

      try {
        const [reviewRes, qaRes, qaStatsRes] = await Promise.allSettled([
          reviewAPI.getAll({ targetType: 'builder', targetId: id }),
          qaAPI.getQuestions({ targetType: 'builder', targetId: id }),
          qaAPI.getStats('builder', id)
        ]);
        if (reviewRes.status === 'fulfilled') setReviews(reviewRes.value.data.data || []);
        if (qaRes.status === 'fulfilled') setQuestions(qaRes.value.data.data || []);
        if (qaStatsRes.status === 'fulfilled') setQaStats(qaStatsRes.value.data.data || null);
      } catch (err) {
        console.warn('Failed to load secondary data:', err);
      }
    } catch (err) { 
      console.error(err);
      setBuilder(null);
      setProjects([]);
      setReviews([]);
      setQuestions([]);
    } finally { setLoading(false); }
  };

  const handleSubmitQuestion = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to ask a question');
      return;
    }
    try {
      setSubmittingQuestion(true);
      await qaAPI.askQuestion({
        targetType: 'builder',
        targetId: id,
        title: qaForm.question,
        content: qaForm.question,
      });
      toast.success("Question submitted!");
      setShowQAModal(false);
      setQaForm({ question: '' });
      const qaRes = await qaAPI.getQuestions({ targetType: 'builder', targetId: id });
      setQuestions(qaRes.data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit question');
    } finally {
      setSubmittingQuestion(false);
    }
  };

  const handleSubmitReply = async (e) => {
    e.preventDefault();
    if (!user) return;
    try {
      await qaAPI.postAnswer(replyForm.questionId, { content: replyForm.content });
      toast.success("Answer posted!");
      setReplyForm({ questionId: null, content: '' });
      const qaRes = await qaAPI.getQuestions({ targetType: 'builder', targetId: id });
      setQuestions(qaRes.data.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post answer');
    }
  };

  if (loading) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse mb-6"></div>
    </div>
  );

  if (!builder) return <div className="text-center py-20"><p className="text-slate-500 dark:text-slate-400">Builder not found.</p></div>;



  return (
    <>
      <Head>
        <title>{builder.name} · Reality Snap</title>
        <meta name="description" content={`View projects and reviews for ${builder.name} on Reality Snap.`} />
      </Head>
      
      <div className="bg-[#FFFFFF] min-h-screen pb-16">
        <div className="w-full mx-auto px-4 lg:pl-[32px] lg:pr-[80px] pt-6">
          
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm font-semibold text-[#091638] mb-6">
            <Link href="/" className="flex items-center gap-2 hover:opacity-80">
              <FiArrowLeft size={16} />
              Home
            </Link>
            <span className="text-[#091638]">&gt;</span>
            <Link href="/builders" className="text-[#091638] hover:text-[#0E9B00]">Builders</Link>
            <span className="text-[#091638]">&gt;</span>
            <span className="text-[#091638]">{builder.name}</span>
          </div>

          {/* Hero Banner with Inset Logo */}
          <div className="relative mb-8">
            <div className="w-full h-[400px] rounded-[16px] overflow-hidden bg-slate-900 shadow-sm relative">
              <img src={builder.coverImage || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=1600&h=400&fit=crop"} alt="Builder Hero" className="w-full h-full object-cover opacity-80" onError={(e) => e.target.src='https://via.placeholder.com/1200x400'} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            </div>
            
            {/* Inset Logo */}
            <div className="absolute -bottom-1 left-8 w-[140px] h-[140px] bg-white rounded-[24px] border-4 border-white shadow-lg z-10 translate-y-1/2 flex items-center justify-center overflow-hidden">
              {builder.logo ? (
                <img src={builder.logo} alt={builder.name} className="w-full h-full object-cover" onError={(e) => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
              ) : null}
              <div className="w-full h-full hidden items-center justify-center text-5xl font-bold text-slate-300" style={{ display: builder.logo ? 'none' : 'flex' }}>
                {builder.name?.[0]?.toUpperCase()}
              </div>
            </div>
          </div>

          {/* Builder Header Info */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8 pt-10 pl-2">
            <div>
              <div className="flex items-center gap-4 mb-2">
                <h1 className="text-[32px] font-bold text-[#1D293D]">{builder.name}</h1>
                {builder.isVerified && (
                  <span className="flex items-center gap-1.5 px-3 py-1 bg-[#ECFCE6] text-[#0E9B00] rounded-full text-xs font-bold">
                    <FiCheckCircle size={14} /> Verified
                  </span>
                )}
              </div>
              <p className="text-[15px] font-bold text-[#1D293D] flex items-center gap-1.5 mt-2">
                <MdLocationOn className="text-[#0E9B00]" size={20} /> {builder.city || 'Location not specified'}
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <FiStar className="text-[#F1B105] fill-[#F1B105]" size={24} />
              <span className="text-[24px] font-bold text-[#1D293D]">
                {builder.rating?.toFixed(1) || (reviews.length > 0 ? (reviews.reduce((acc, curr) => acc + (curr.rating || 0), 0) / reviews.length).toFixed(1) : '0.0')}
              </span>
              <span className="text-[#626A78]">
                ({builder.reviewCount || reviews.length} Reviews)
              </span>
            </div>
          </div>

          {/* Main 2-Column Layout */}
          <div className="flex flex-col lg:flex-row gap-8 mb-12">
            
            {/* Left Column */}
            <div className="flex-1 space-y-12">
              
              {/* About Section */}
              <div className="bg-white rounded-[16px] p-8 border border-[#E9ECEF] shadow-[0_2px_10px_-4px_rgba(0,0,0,0.1)]">
                <h2 className="text-[20px] font-bold text-[#1D293D] mb-4">About</h2>
                <p className="text-[14px] text-[#626A78] leading-relaxed mb-6">
                  {builder.description || 'No description available for this builder.'}
                </p>
                
                <div className="flex items-center justify-between border-t border-[#D9D9D9] pt-6">
                  <div className="flex items-center gap-3 w-[30%]">
                    <div className="w-10 h-10 rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <FiCheckCircle size={20} />
                    </div>
                    <div>
                      <p className="text-[15px] font-bold text-[#1D293D]">{builder.completedProjects || 0}</p>
                      <p className="text-[12px] text-[#626A78]">Projects Completed</p>
                    </div>
                  </div>
                  <div className="h-10 w-px bg-[#D9D9D9]"></div>
                  <div className="flex items-center gap-3 w-[30%] justify-center">
                    <div className="w-10 h-10 rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <FiClock size={20} />
                    </div>
                    <div>
                      <p className="text-[15px] font-bold text-[#1D293D]">{builder.ongoingProjects || 0}</p>
                      <p className="text-[12px] text-[#626A78]">Ongoing Projects</p>
                    </div>
                  </div>
                  <div className="h-10 w-px bg-[#D9D9D9]"></div>
                  <div className="flex items-center gap-3 w-[30%] justify-end">
                    <div className="w-10 h-10 rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <FiCheckCircle size={20} />
                    </div>
                    <div>
                      <p className="text-[15px] font-bold text-[#1D293D]">{builder.totalProjects || 0}</p>
                      <p className="text-[12px] text-[#626A78]">Total Projects</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Our Services Section */}
              <div className="mt-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-[20px] font-bold text-[#1D293D]">Our Services</h2>
                  {user?._id === builder?.owner?._id && (
                     <button onClick={() => { setServiceForm({name: '', description: ''}); setEditingServiceId(null); setShowServiceModal(true); }} className="text-sm text-[#0E9B00] font-bold flex items-center gap-1 hover:underline">
                        <FiPlus /> Add Service
                     </button>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {services.map((service, idx) => (
                    <div key={service._id || idx} className="bg-white rounded-[16px] p-6 border border-[#E9ECEF] flex flex-col items-center text-center shadow-sm relative group">
                       {user?._id === builder?.owner?._id && (
                          <div className="absolute top-3 right-3 hidden group-hover:flex gap-2 bg-white/90 p-1 rounded-md shadow-sm">
                             <button onClick={() => { setServiceForm({name: service.name, description: service.description}); setEditingServiceId(service._id); setShowServiceModal(true); }} className="text-slate-400 hover:text-blue-500"><FiEdit2 size={14}/></button>
                             <button onClick={() => { if(window.confirm('Delete service?')) setServices(prev => prev.filter(s => s._id !== service._id)); }} className="text-slate-400 hover:text-red-500"><FiTrash2 size={14}/></button>
                          </div>
                       )}
                       <div className="w-14 h-14 rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center mb-4">
                          <FiCheck size={24} />
                       </div>
                       <h3 className="text-[15px] font-bold text-[#1D293D] mb-2">{service.name}</h3>
                       <p className="text-[13px] text-[#626A78] leading-relaxed">{service.description}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            <div className="w-full lg:w-[420px] space-y-8">
              
              {/* Contact Widget */}
              <div className="bg-white rounded-[16px] p-6 border border-[#E9ECEF] shadow-[0_2px_10px_-4px_rgba(0,0,0,0.1)]">
                <h3 className="text-[20px] font-bold text-[#1D293D] mb-6">Contact us</h3>
                
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-[#E9ECEF] flex items-center justify-center bg-white shadow-sm shrink-0">
                     {builder.logo ? <img src={builder.logo} className="w-full h-full object-cover" alt="" /> : <span className="text-xl font-bold">{builder.name[0]}</span>}
                  </div>
                  <div>
                    <p className="font-bold text-[#091638] text-[15px]">{builder.name}</p>
                    {builder.contactPhone && (
                      <a href={`tel:${builder.contactPhone}`} className="text-[#091638] text-[13px] mt-0.5 flex items-center gap-1.5 font-semibold hover:underline">
                        <FiPhone className="text-[#091638]" size={12} /> <u>{builder.contactPhone}</u>
                      </a>
                    )}
                  </div>
                </div>

                <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                  <div>
                    <label className="block text-[13px] font-bold text-[#091638] mb-1.5">Name</label>
                    <input 
                      type="text" 
                      placeholder="Your full name" 
                      className="w-full px-4 py-2.5 bg-white border border-[#D9D9D9] rounded-[8px] text-[14px] text-[#1D293D] focus:outline-none focus:border-[#0E9B00]"
                      value={contactForm.name}
                      onChange={e => setContactForm({...contactForm, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-[#091638] mb-1.5">Email</label>
                    <input 
                      type="email" 
                      placeholder="Your email" 
                      className="w-full px-4 py-2.5 bg-white border border-[#D9D9D9] rounded-[8px] text-[14px] text-[#1D293D] focus:outline-none focus:border-[#0E9B00]"
                      value={contactForm.email}
                      onChange={e => setContactForm({...contactForm, email: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-bold text-[#091638] mb-1.5">Message</label>
                    <textarea 
                      placeholder="Your message" 
                      rows={4}
                      className="w-full px-4 py-2.5 bg-white border border-[#D9D9D9] rounded-[8px] text-[14px] text-[#1D293D] focus:outline-none focus:border-[#0E9B00] resize-none"
                      value={contactForm.message}
                      onChange={e => setContactForm({...contactForm, message: e.target.value})}
                    ></textarea>
                  </div>
                  <button 
                    type="submit" 
                    className="w-full py-3 bg-white border-2 border-[#0E9B00] hover:bg-[#ECFCE6] text-[#0E9B00] font-bold rounded-[8px] transition-colors mt-2 text-[15px]"
                  >
                    Send Message
                  </button>
                </form>
              </div>

              {/* Builder Info */}
              <div className="bg-white rounded-[16px] p-6 border border-[#E9ECEF] shadow-[0_2px_10px_-4px_rgba(0,0,0,0.1)]">
                <h3 className="text-[16px] font-bold text-[#1D293D] mb-4">Builder Information</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 text-[#1D293D] font-bold text-[14px] w-[40%] shrink-0">
                      <FiMapPin size={16} className="text-[#626A78]" />
                      Location:
                    </div>
                    <div className="text-[14px] font-medium text-[#626A78] text-right">
                      {builder.city || 'N/A'}
                    </div>
                  </div>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 text-[#1D293D] font-bold text-[14px] w-[40%] shrink-0">
                      <FiHome size={16} className="text-[#626A78]" />
                      Company Type:
                    </div>
                    <div className="text-[14px] font-medium text-[#626A78] text-right">
                      {builder.companyType || 'Private Limited'}
                    </div>
                  </div>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 text-[#1D293D] font-bold text-[14px] w-[40%] shrink-0">
                      <FiCalendar size={16} className="text-[#626A78]" />
                      Founded:
                    </div>
                    <div className="text-[14px] font-medium text-[#626A78] text-right">
                      {builder.establishedYear || 'N/A'}
                    </div>
                  </div>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 text-[#1D293D] font-bold text-[14px] w-[40%] shrink-0">
                      <FiAward size={16} className="text-[#626A78]" />
                      RERA Number:
                    </div>
                    <div className="text-[14px] font-medium text-[#626A78] text-right">
                      {builder.reraNumber || 'Not provided'}
                    </div>
                  </div>
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 text-[#1D293D] font-bold text-[14px] w-[40%] shrink-0">
                      <FiMapPin size={16} className="text-[#626A78]" />
                      Operating Cities:
                    </div>
                    <div className="text-[14px] font-medium text-[#626A78] text-right">
                      {builder.operatingCities?.join(', ') || builder.city || 'N/A'}
                    </div>
                  </div>
                  {builder.contactEmail && (
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2 text-[#1D293D] font-bold text-[14px] w-[40%] shrink-0">
                        <FiMail size={16} className="text-[#626A78]" />
                        Email:
                      </div>
                      <div className="text-[14px] font-medium text-[#4491ED] hover:underline text-right break-all">
                        <a href={`mailto:${builder.contactEmail}`}>{builder.contactEmail}</a>
                      </div>
                    </div>
                  )}
                  {builder.website && (
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-2 text-[#1D293D] font-bold text-[14px] w-[40%] shrink-0">
                        <FiGlobe size={16} className="text-[#626A78]" />
                        Website:
                      </div>
                      <div className="text-[14px] font-medium text-[#4491ED] hover:underline text-right break-all">
                        <a href={builder.website} target="_blank" rel="noopener noreferrer">{builder.website.replace(/^https?:\/\//, '')}</a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-12">
              <div className="h-px w-full bg-[#D9D9D9] my-8 mb-12"></div>

              {/* Featured Projects */}
              <div>
                <div className="flex justify-between items-end mb-6">
                  <h2 className="text-2xl font-bold text-[#1D293D]">Featured Projects</h2>
                  <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline">View All Projects</Link>
                </div>
                
                <div className="grid md:grid-cols-3 gap-6">
                  {projects.length > 0 ? projects.map((project, idx) => (
                    <Link key={idx} href={`/projects/${project._id}`} className="block border border-[#E9ECEF] rounded-[16px] overflow-hidden hover:shadow-lg transition-shadow group">
                      <div className="h-[200px] bg-slate-200 relative overflow-hidden">
                        <img src={project.media?.[0]?.url || `https://via.placeholder.com/400x300?text=Project+${idx+1}`} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <span className="absolute top-4 left-4 px-3 py-1 bg-white text-[#1D293D] text-xs font-bold rounded-full shadow-sm capitalize">
                          {project.propertyType || 'Residential'}
                        </span>
                      </div>
                      <div className="p-5">
                        <h3 className="font-bold text-[#1D293D] text-lg mb-2 truncate">{project.name}</h3>
                        <p className="text-sm text-[#626A78] flex items-center gap-1.5 truncate"><FiMapPin className="text-[#0E9B00]" /> {project.address?.locality}, {project.address?.city}</p>
                      </div>
                    </Link>
                  )) : (
                    [1,2,3].map((idx) => (
                      <div key={idx} className="block border border-[#E9ECEF] rounded-[16px] overflow-hidden hover:shadow-lg transition-shadow group cursor-pointer">
                        <div className="h-[200px] bg-slate-200 relative overflow-hidden">
                          <img src={`https://via.placeholder.com/400x300?text=Project+${idx}`} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          <span className="absolute top-4 left-4 px-3 py-1 bg-white text-[#1D293D] text-xs font-bold rounded-full shadow-sm capitalize">
                            Residential
                          </span>
                        </div>
                        <div className="p-5">
                          <h3 className="font-bold text-[#1D293D] text-lg mb-2 truncate">Project Name {idx}</h3>
                          <p className="text-sm text-[#626A78] flex items-center gap-1.5 truncate"><FiMapPin className="text-[#0E9B00]" /> Bengaluru, Karnataka</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
              <div className="h-px w-full bg-[#D9D9D9]"></div>

              {/* Customer Reviews */}
              <div>
                <div className="flex justify-between items-end mb-6">
                  <h2 className="text-2xl font-bold text-[#1D293D]">Customer Reviews</h2>
                  <div className="flex items-center gap-4">
                    <button onClick={() => setShowReviewModal(true)} className="text-sm font-bold bg-[#0E9B00] text-white px-4 py-2 rounded-full hover:bg-[#0c8500] transition-colors">Add Review</button>
                    <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline">View All Reviews</Link>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-3 gap-6">
                  {reviews.length > 0 ? reviews.map((review, i) => (
                    <div key={i} className="border border-[#E9ECEF] rounded-[16px] p-6 bg-white shadow-sm">
                      {/* Header: avatar + name/location + edit/delete */}
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-[#1D293D] text-white flex items-center justify-center font-bold text-lg shrink-0">
                            {review.user?.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="font-bold text-[#1D293D] text-base leading-tight">{review.user?.name || 'User'}</p>
                            <p className="text-sm text-[#626A78]">{review.user?.city || review.user?.locality || ''}</p>
                          </div>
                        </div>
                        {user && user._id === review.user?._id && (
                          <div className="flex gap-2 text-slate-400">
                            <button onClick={() => handleEditClick(review)} className="hover:text-[#0E9B00] transition-colors" title="Edit Review">
                              <FiEdit2 size={15} />
                            </button>
                            <button onClick={() => handleDeleteReview(review._id)} className="hover:text-red-500 transition-colors" title="Delete Review">
                              <FiTrash2 size={15} />
                            </button>
                          </div>
                        )}
                      </div>
                      {/* Rating number + stars */}
                      <div className="flex items-center gap-2 mb-3">
                        <span className="font-bold text-[#1D293D] text-lg">{review.rating?.toFixed(1) || '5.0'}</span>
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, idx) => (
                            <FiStar key={idx} className={idx < (review.rating || 5) ? "fill-[#F1B105] text-[#F1B105]" : "text-slate-300"} size={18} />
                          ))}
                        </div>
                      </div>
                      {/* Review text */}
                      <p className="text-[#4B566B] leading-relaxed mb-4 line-clamp-4 italic text-sm">
                        {review.comment || 'Great experience.'}
                      </p>
                      {/* Project + Completed */}
                      <div className="flex flex-col gap-1 text-sm pt-4 border-t border-[#E9ECEF]">
                        {review.project && <span><span className="font-bold text-[#1D293D]">Project:</span> <span className="text-[#626A78]">{review.project}</span></span>}
                        {review.completedDate && <span><span className="font-bold text-[#1D293D]">Completed:</span> <span className="text-[#626A78]">{review.completedDate}</span></span>}
                      </div>
                    </div>
                  )) : (
                    <div className="col-span-3 text-center py-12 bg-slate-50 rounded-[16px] border border-dashed border-slate-300">
                      <p className="text-[#626A78] mb-4">No reviews yet for this builder.</p>
                      <button onClick={() => setShowReviewModal(true)} className="text-sm font-bold bg-[#1D293D] text-white px-6 py-2 rounded-full hover:bg-slate-800 transition-colors">Be the first to review</button>
                    </div>
                  )}
                </div>

              </div>

              <div className="h-px w-full bg-[#D9D9D9]"></div>

              {/* Questions & Answers */}
              <div>
                <div className="flex justify-between items-end mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-[#1D293D]">Questions & Answers</h2>
                    {qaStats && <p className="text-sm text-[#626A78] mt-1">{qaStats.answeredQuestions || 0} of {qaStats.totalQuestions || 0} questions answered</p>}
                  </div>
                  <button onClick={() => setShowQAModal(true)} className="text-sm font-bold bg-[#0E9B00] text-white px-4 py-2 rounded-full hover:bg-[#0c8500] transition-colors">Ask a Question</button>
                </div>
                
                <div className="bg-white border border-[#E9ECEF] rounded-[16px] shadow-sm divide-y divide-[#E9ECEF]">
                  {questions.length > 0 ? questions.map((q) => (
                    <div key={q._id} className="p-6">
                      <div className="flex items-start justify-between">
                        <div>
                           <h3 className="font-bold text-[#1D293D] text-base mb-1">{q.title}</h3>
                           <p className="text-[#626A78] text-sm mb-4">{q.content}</p>
                        </div>
                        {q.isPinned && <span className="bg-blue-50 text-blue-600 text-[10px] uppercase font-bold px-2 py-1 rounded-md shrink-0 border border-blue-100">Pinned</span>}
                      </div>

                      {q.answers && q.answers.length > 0 ? (
                        <div className="space-y-4 pl-4 border-l-2 border-[#E9ECEF] mt-2">
                          {q.answers.map(a => (
                            <div key={a._id} className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-bold text-[#1D293D] text-sm">{a.author?.name || 'User'}</span>
                                {a.isOfficial && <span className="bg-[#1D293D] text-white text-[10px] uppercase font-bold px-1.5 py-0.5 rounded">Official Response</span>}
                                {a.isAccepted && <span className="bg-[#ECFCE6] text-[#0E9B00] text-[10px] uppercase font-bold px-1.5 py-0.5 rounded border border-[#0E9B00]/20">Accepted</span>}
                              </div>
                              <p className="text-[#4B566B] text-sm leading-relaxed">{a.content}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-400 italic pl-4 border-l-2 border-slate-100 mt-2">No answers yet.</p>
                      )}

                      {user && user._id !== q.author?._id && (
                        <div className="mt-4 flex flex-col items-start">
                          {replyForm.questionId === q._id ? (
                            <form className="w-full mt-2" onSubmit={handleSubmitReply}>
                              <textarea className="w-full text-sm border p-3 rounded-xl focus:border-[#0E9B00] focus:outline-none mb-3 resize-none bg-slate-50" rows={3} placeholder="Type your answer..." value={replyForm.content} onChange={e => setReplyForm({...replyForm, content: e.target.value})} required></textarea>
                              <div className="flex gap-2">
                                <button type="submit" className="text-sm bg-[#0E9B00] text-white px-5 py-2 rounded-full font-bold hover:bg-[#0c8500] transition-colors">Post Answer</button>
                                <button type="button" onClick={() => setReplyForm({questionId: null, content: ''})} className="text-sm text-[#626A78] font-bold px-5 py-2 hover:bg-slate-100 rounded-full transition-colors">Cancel</button>
                              </div>
                            </form>
                          ) : (
                            <button onClick={() => setReplyForm({ questionId: q._id, content: '' })} className="text-sm text-[#0E9B00] font-bold hover:underline flex items-center gap-1 mt-2">
                              <FiEdit2 size={12}/> Reply
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )) : (
                    <div className="p-12 text-center">
                      <p className="text-[#626A78] mb-4">No questions have been asked yet.</p>
                      <button onClick={() => setShowQAModal(true)} className="text-sm font-bold bg-[#1D293D] text-white px-6 py-2 rounded-full hover:bg-slate-800 transition-colors">Be the first to ask</button>
                    </div>
                  )}
                </div>
              </div>

          </div>
        </div>
      </div>

      {/* Q/A Modal */}
      {showQAModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-[24px] w-full max-w-md p-8 relative shadow-2xl">
            <button onClick={() => setShowQAModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-[#1D293D]">
              <FiX size={24} />
            </button>
            <h3 className="text-2xl font-bold text-[#1D293D] mb-2">Ask a Question</h3>
            <p className="text-[#626A78] text-sm mb-6">The builder or an authorized agent will reply to your question publicly.</p>
            
            <form onSubmit={handleSubmitQuestion}>
              <div className="mb-6">
                <label className="block text-sm font-bold text-[#1D293D] mb-2">Your Question</label>
                <textarea 
                  className="w-full border border-slate-200 rounded-[12px] p-4 text-sm focus:outline-none focus:border-[#0E9B00] min-h-[120px]"
                  placeholder="e.g. Do you offer customization options for the interiors?"
                  value={qaForm.question}
                  onChange={(e) => setQaForm({ ...qaForm, question: e.target.value })}
                  required
                ></textarea>
              </div>
              <button type="submit" disabled={submittingQuestion} className="w-full bg-[#0E9B00] text-white font-bold py-3 rounded-full hover:bg-[#0c8500] transition-colors disabled:opacity-50">
                {submittingQuestion ? 'Submitting...' : 'Submit Question'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-[24px] w-full max-w-md p-8 relative shadow-2xl">
            <button onClick={() => setShowReviewModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-[#1D293D]" disabled={submittingReview}>
              <FiX size={24} />
            </button>
            <h3 className="text-2xl font-bold text-[#1D293D] mb-2">Add a Review</h3>
            <p className="text-[#626A78] text-sm mb-6">Share your experience with this builder to help others.</p>
            
            <form onSubmit={handleSubmitReview}>
              <div className="mb-4">
                <label className="block text-sm font-bold text-[#1D293D] mb-2">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <FiStar 
                      key={star} 
                      size={24} 
                      className={`cursor-pointer transition-colors ${reviewForm.rating >= star ? 'text-[#F1B105] fill-[#F1B105]' : 'text-slate-300 hover:text-[#F1B105]'}`}
                      onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                    />
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-bold text-[#1D293D] mb-2">Project Name <span className="text-red-500">*</span></label>
                <select 
                  className="w-full border border-slate-200 rounded-[12px] p-3 text-sm focus:outline-none focus:border-[#0E9B00] appearance-none bg-white"
                  value={reviewForm.project}
                  onChange={(e) => setReviewForm({ ...reviewForm, project: e.target.value })}
                  required
                >
                  <option value="" disabled>Select a project</option>
                  {projects?.map(p => (
                    <option key={p._id || p.id} value={p.name}>{p.name}</option>
                  ))}
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-bold text-[#1D293D] mb-2">Completed Date <span className="text-red-500">*</span></label>
                <div className="flex gap-3">
                  <select
                    className="flex-1 border border-slate-200 rounded-[12px] p-3 text-sm focus:outline-none focus:border-[#0E9B00] appearance-none bg-white"
                    value={reviewForm.completedMonth}
                    onChange={(e) => setReviewForm({ ...reviewForm, completedMonth: e.target.value })}
                    required
                  >
                    <option value="" disabled>Month</option>
                    {['January','February','March','April','May','June','July','August','September','October','November','December'].map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                  <select
                    className="w-[120px] border border-slate-200 rounded-[12px] p-3 text-sm focus:outline-none focus:border-[#0E9B00] appearance-none bg-white"
                    value={reviewForm.completedYear}
                    onChange={(e) => setReviewForm({ ...reviewForm, completedYear: e.target.value })}
                    required
                  >
                    <option value="" disabled>Year</option>
                    {Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i).map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-bold text-[#1D293D] mb-2">Your Review <span className="text-red-500">*</span></label>
                <textarea 
                  className="w-full border border-slate-200 rounded-[12px] p-4 text-sm focus:outline-none focus:border-[#0E9B00] min-h-[120px]"
                  placeholder="e.g. Great experience buying a home..."
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  required
                ></textarea>
              </div>
              <button type="submit" disabled={submittingReview} className="w-full bg-[#0E9B00] text-white font-bold py-3 rounded-full hover:bg-[#0c8500] transition-colors disabled:opacity-50">
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Service Modal */}
      {showServiceModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-[24px] w-full max-w-md p-8 relative shadow-2xl">
            <button onClick={() => setShowServiceModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-[#1D293D]">
              <FiX size={24} />
            </button>
            <h3 className="text-2xl font-bold text-[#1D293D] mb-2">{editingServiceId ? 'Edit Service' : 'Add Service'}</h3>
            <p className="text-[#626A78] text-sm mb-6">Describe a service your company offers.</p>
            
            <form onSubmit={(e) => { 
              e.preventDefault(); 
              if (editingServiceId) {
                setServices(prev => prev.map(s => s._id === editingServiceId ? { ...s, ...serviceForm } : s));
              } else {
                setServices(prev => [...prev, { _id: Date.now().toString(), ...serviceForm }]);
              }
              toast.success(`Service ${editingServiceId ? 'updated' : 'added'} successfully!`); 
              setShowServiceModal(false); 
            }}>
              <div className="mb-4">
                <label className="block text-sm font-bold text-[#1D293D] mb-2">Service Name</label>
                <input 
                  type="text"
                  className="w-full border border-slate-200 rounded-[12px] p-3 text-sm focus:outline-none focus:border-[#0E9B00]"
                  placeholder="e.g. Residential Projects"
                  value={serviceForm.name}
                  onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="mb-6">
                <label className="block text-sm font-bold text-[#1D293D] mb-2">Description</label>
                <textarea 
                  className="w-full border border-slate-200 rounded-[12px] p-4 text-sm focus:outline-none focus:border-[#0E9B00] min-h-[120px]"
                  placeholder="e.g. Modern homes for family living..."
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                  required
                ></textarea>
              </div>
              <button type="submit" className="w-full bg-[#0E9B00] text-white font-bold py-3 rounded-full hover:bg-[#0c8500] transition-colors">
                {editingServiceId ? 'Update Service' : 'Add Service'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
