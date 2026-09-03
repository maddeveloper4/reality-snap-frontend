import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { builderAPI, reviewAPI } from '@/services/api';

import { 
  FiStar, FiMapPin, FiCheckCircle, FiPhone, FiMail, FiGlobe, 
  FiChevronLeft, FiChevronRight, FiCheck, FiHome, FiAward, FiCalendar,
  FiTrash2, FiPlus, FiX, FiArrowLeft, FiClock
} from 'react-icons/fi';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';

export default function BuilderDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [builder, setBuilder] = useState(null);
  const [projects, setProjects] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const { user } = useAuth();
  
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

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

      try {
        const reviewRes = await reviewAPI.getAll({ targetType: 'builder', targetId: id });
        setReviews(reviewRes.data.data || []);
      } catch (reviewErr) {
        console.warn('Failed to load reviews:', reviewErr);
        setReviews([]);
      }
    } catch (err) { 
      console.error(err);
      setBuilder(null);
      setProjects([]);
      setReviews([]);
    } finally { setLoading(false); }
  };
  if (loading) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse mb-6"></div>
    </div>
  );

  if (!builder) return <div className="text-center py-20"><p className="text-slate-500 dark:text-slate-400">Builder not found.</p></div>;

  const services = [
    { title: 'Residential Projects', desc: 'Premium homes crafted to elevate your lifestyle.' },
    { title: 'Commercial Projects', desc: 'Business spaces in prime locations designed for success.' },
    { title: 'Luxury Villas', desc: 'Exclusive villas with world-class amenities and privacy.' },
    { title: 'Townships', desc: 'Integrated townships with a complete ecosystem.' },
    { title: 'Apartments', desc: 'Modern apartments in the heart of the city.' },
    { title: 'Mixed-use Developments', desc: 'Live, work, and play in one seamless environment.' },
  ];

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
              <div className="w-5 h-5 bg-[#091638] rounded-full flex items-center justify-center text-white">
                <FiArrowLeft size={12} />
              </div>
              Home
            </Link>
            <span className="text-slate-400">&gt;</span>
            <Link href="/builders" className="text-slate-400 font-medium hover:text-[#0E9B00]">Builders</Link>
            <span className="text-slate-400">&gt;</span>
            <span className="text-slate-400 font-medium">{builder.name}</span>
          </div>

          {/* Hero Banner with Inset Logo */}
          <div className="relative mb-8">
            <div className="w-full h-[400px] rounded-[16px] overflow-hidden bg-slate-900 shadow-sm relative">
              <img src="https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/banners/hero-banner.png" alt="Builder Hero" className="w-full h-full object-cover opacity-80" onError={(e) => e.target.src='https://via.placeholder.com/1200x400'} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            </div>
            
            {/* Inset Logo */}
            <div className="absolute -bottom-8 left-12 w-[150px] h-[150px] bg-white rounded-2xl flex items-center justify-center" style={{ boxShadow: '0px 7px 9px rgba(53, 57, 60, 0.15)' }}>
              {builder.logo ? (
                <img src={builder.logo} alt={builder.name} className="w-full h-full object-contain p-4" onError={(e) => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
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
              <p className="text-[#626A78] flex items-center gap-2">
                <FiMapPin className="text-slate-400" /> {builder.operatingCities?.[0] || 'India'}
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <FiStar className="text-[#F1B105] fill-[#F1B105]" size={24} />
              <span className="text-[24px] font-bold text-[#1D293D]">{builder.rating?.toFixed(1) || '4.4'}</span>
              <span className="text-[#626A78]">({builder.totalReviews || 245} Reviews)</span>
            </div>
          </div>

          {/* Main 2-Column Layout */}
          <div className="flex flex-col lg:flex-row gap-8">
            
            {/* Left Column */}
            <div className="flex-1 space-y-12">
              
              {/* About Section */}
              <div className="bg-[#F8F9FA] rounded-2xl p-8 border border-[#E9ECEF]">
                <h2 className="text-2xl font-bold text-[#1D293D] mb-4">About</h2>
                <p className="text-[#4B566B] leading-relaxed mb-8">
                  {builder.description || 'Prestige Group has firmly established itself as one of the leading and most successful developers of real estate in India by imprinting its indelible mark across all asset classes. Founded in 1986, the group\'s turnover is today in excess of Rs 3518 Cr (for FY 15); a leap that has been inspired by CMD Irfan Razack and marshaled by his brothers Rezwan Razack and Noaman Razack.'}
                </p>
                
                <div className="flex flex-wrap gap-6 border-t border-[#E9ECEF] pt-8">
                  <div className="flex-1 min-w-[150px] flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full border border-[#D9D9D9] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <FiCheckCircle size={24} />
                    </div>
                    <div>
                      <p className="text-[24px] font-bold text-[#1D293D]">{builder.completedProjects?.length || 180}</p>
                      <p className="text-[14px] text-[#626A78]">Projects Completed</p>
                    </div>
                  </div>
                  <div className="flex-1 min-w-[150px] flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full border border-[#D9D9D9] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <FiClock size={24} />
                    </div>
                    <div>
                      <p className="text-[24px] font-bold text-[#1D293D]">{builder.ongoingProjects?.length || 80}</p>
                      <p className="text-[14px] text-[#626A78]">Ongoing Projects</p>
                    </div>
                  </div>
                  <div className="flex-1 min-w-[150px] flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full border border-[#D9D9D9] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <FiCheckCircle size={24} />
                    </div>
                    <div>
                      <p className="text-[24px] font-bold text-[#1D293D]">10K+</p>
                      <p className="text-[14px] text-[#626A78]">Happy Families</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Our Services */}
              <div>
                <h2 className="text-2xl font-bold text-[#1D293D] mb-6">Our Services</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {services.map((service, idx) => (
                    <div key={idx} className="bg-white border border-[#E9ECEF] rounded-[16px] p-8 text-center hover:shadow-lg transition-shadow flex flex-col items-center justify-center min-h-[220px]">
                      <div className="w-[80px] h-[80px] rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center mb-6">
                        <FiCheck size={32} />
                      </div>
                      <h3 className="font-bold text-[#1D293D] text-[18px] mb-2">{service.title}</h3>
                    </div>
                  ))}
                </div>
              </div>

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
                        <h3 className="font-bold text-[#1D293D] text-lg mb-2 truncate">{project.title}</h3>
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

              {/* Customer Reviews */}
              <div>
                <div className="flex justify-between items-end mb-6">
                  <h2 className="text-2xl font-bold text-[#1D293D]">Customer Reviews</h2>
                  <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline">View All Reviews</Link>
                </div>
                
                <div className="flex gap-3 mb-6">
                  <button className="px-5 py-2 bg-[#1D293D] text-white rounded-full text-sm font-semibold">All</button>
                  <button className="px-5 py-2 bg-[#F8F9FA] border border-[#E9ECEF] text-[#626A78] rounded-full text-sm font-semibold hover:bg-slate-100">Buy</button>
                  <button className="px-5 py-2 bg-[#F8F9FA] border border-[#E9ECEF] text-[#626A78] rounded-full text-sm font-semibold hover:bg-slate-100">Rent</button>
                </div>

                <div className="flex gap-6 overflow-hidden relative pb-4">
                  <div className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 hidden md:block">
                    <button className="w-12 h-12 rounded-full bg-[#D9D9D9] flex items-center justify-center text-white hover:bg-slate-400">
                      <FiChevronLeft size={24} />
                    </button>
                  </div>
                  
                  {reviews.length > 0 ? reviews.map((review, i) => (
                    <div key={i} className="flex-1 min-w-[320px] border border-[#E9ECEF] rounded-[16px] p-6 bg-white shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-full bg-[#1D293D] text-white flex items-center justify-center font-bold text-lg">
                            {review.user?.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="font-bold text-[#1D293D] text-lg">{review.user?.name || 'User'}</p>
                            <p className="text-sm text-[#626A78]">{review.date || 'Jan 2024'}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1 text-[#F1B105] mb-4">
                        {[...Array(5)].map((_, idx) => (
                          <FiStar key={idx} className={idx < (review.rating || 5) ? "fill-[#F1B105]" : "text-slate-300"} size={16} />
                        ))}
                      </div>
                      <p className="text-[#4B566B] leading-relaxed mb-6 line-clamp-3">
                        "{review.comment || 'Great experience.'}"
                      </p>
                      <div className="flex flex-col gap-2 text-sm text-[#626A78] pt-4 border-t border-[#E9ECEF]">
                        <span><span className="font-semibold text-[#1D293D]">Project:</span> {review.project || 'General'}</span>
                        <span><span className="font-semibold text-[#1D293D]">Completed:</span> {review.completedDate || 'Recently'}</span>
                      </div>
                    </div>
                  )) : (
                    [1,2,3].map((i) => (
                      <div key={i} className="flex-1 min-w-[320px] border border-[#E9ECEF] rounded-[16px] p-6 bg-white shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-[#1D293D] text-white flex items-center justify-center font-bold text-lg">
                              A
                            </div>
                            <div>
                              <p className="font-bold text-[#1D293D] text-lg">Arun Kumar</p>
                              <p className="text-sm text-[#626A78]">March 2024</p>
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-1 text-[#F1B105] mb-4">
                          {[...Array(5)].map((_, idx) => (
                            <FiStar key={idx} className="fill-[#F1B105]" size={16} />
                          ))}
                        </div>
                        <p className="text-[#4B566B] leading-relaxed mb-6 line-clamp-3">
                          "Prestige Group delivered our dream home exactly as promised. The build quality and attention to detail are exceptional. Highly recommend!"
                        </p>
                        <div className="flex flex-col gap-2 text-sm text-[#626A78] pt-4 border-t border-[#E9ECEF]">
                          <span><span className="font-semibold text-[#1D293D]">Project:</span> Prestige Shantiniketan</span>
                          <span><span className="font-semibold text-[#1D293D]">Completed:</span> February 2024</span>
                        </div>
                      </div>
                    ))
                  )}
                  
                  <div className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 hidden md:block">
                    <button className="w-12 h-12 rounded-full bg-[#0E9B00] flex items-center justify-center text-white shadow-md hover:bg-[#0F7715]">
                      <FiChevronRight size={24} />
                    </button>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column (Sidebar) */}
            <div className="w-full lg:w-[420px] space-y-8">
              
              {/* Contact Widget */}
              <div className="bg-white rounded-2xl p-8 border border-[#E9ECEF] shadow-sm">
                <h3 className="text-[24px] font-bold text-[#1D293D] mb-6">Contact Us</h3>
                
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 rounded-full overflow-hidden border border-[#E9ECEF] flex items-center justify-center bg-white">
                     {builder.logo ? <img src={builder.logo} className="w-full h-full object-contain p-2" alt="" /> : <span className="text-2xl font-bold">{builder.name[0]}</span>}
                  </div>
                  <div>
                    <p className="font-bold text-[#1D293D] text-[18px]">{builder.name}</p>
                    <p className="text-[#626A78] mt-1">{builder.contactInfo?.phone || '+91 98765 43210'}</p>
                  </div>
                </div>

                <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                  <div>
                    <input 
                      type="text" 
                      placeholder="Name" 
                      className="w-full px-4 py-3 bg-white border border-[#888F9F] rounded-[8px] text-[#1D293D] focus:outline-none focus:border-[#0E9B00]"
                      value={contactForm.name}
                      onChange={e => setContactForm({...contactForm, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <input 
                      type="email" 
                      placeholder="Email" 
                      className="w-full px-4 py-3 bg-white border border-[#888F9F] rounded-[8px] text-[#1D293D] focus:outline-none focus:border-[#0E9B00]"
                      value={contactForm.email}
                      onChange={e => setContactForm({...contactForm, email: e.target.value})}
                    />
                  </div>
                  <div>
                    <textarea 
                      placeholder="Message" 
                      rows={4}
                      className="w-full px-4 py-3 bg-white border border-[#888F9F] rounded-[8px] text-[#1D293D] focus:outline-none focus:border-[#0E9B00] resize-none"
                      value={contactForm.message}
                      onChange={e => setContactForm({...contactForm, message: e.target.value})}
                    ></textarea>
                  </div>
                  <button 
                    type="submit" 
                    className="w-full py-4 bg-white border-2 border-[#0E9B00] hover:bg-[#ECFCE6] text-[#0E9B00] font-bold rounded-[8px] transition-colors mt-2 text-lg"
                  >
                    Send Message
                  </button>
                </form>
              </div>

              {/* Builder Information Info Table */}
              <div className="bg-white rounded-2xl p-8 border border-[#E9ECEF] shadow-sm">
                <h3 className="text-[24px] font-bold text-[#1D293D] mb-6">Builder Information</h3>
                <ul className="space-y-5">
                  <li className="flex justify-between items-center text-[#1D293D]">
                    <span className="font-medium text-[#626A78]">Location</span>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-right max-w-[150px] truncate">{builder.operatingCities?.[0] || 'Bengaluru, Karnataka'}</span>
                      <FiChevronRight className="text-[#888F9F]" />
                    </div>
                  </li>
                  <li className="flex justify-between items-center text-[#1D293D]">
                    <span className="font-medium text-[#626A78]">Company Type</span>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-right max-w-[150px] truncate">{builder.companyType || 'Public Limited'}</span>
                      <FiChevronRight className="text-[#888F9F]" />
                    </div>
                  </li>
                  <li className="flex justify-between items-center text-[#1D293D]">
                    <span className="font-medium text-[#626A78]">Founded</span>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-right max-w-[150px] truncate">{builder.establishedYear || '1986'}</span>
                      <FiChevronRight className="text-[#888F9F]" />
                    </div>
                  </li>
                  <li className="flex justify-between items-center text-[#1D293D]">
                    <span className="font-medium text-[#626A78]">RERA Number</span>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-right max-w-[150px] truncate">{builder.reraNumbers?.[0] || 'PRM/KA/RERA/...'}</span>
                      <FiChevronRight className="text-[#888F9F]" />
                    </div>
                  </li>
                  <li className="flex justify-between items-center text-[#1D293D]">
                    <span className="font-medium text-[#626A78]">Operating Cities</span>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-right max-w-[150px] truncate">{builder.operatingCities?.join(', ') || 'Bengaluru, Chennai, ...'}</span>
                      <FiChevronRight className="text-[#888F9F]" />
                    </div>
                  </li>
                  <li className="flex justify-between items-center text-[#1D293D]">
                    <span className="font-medium text-[#626A78]">Email</span>
                    <div className="flex items-center gap-3">
                      <a href={`mailto:${builder.contactInfo?.email}`} className="font-semibold hover:text-[#0E9B00] text-right max-w-[150px] truncate">{builder.contactInfo?.email || 'info@prestige.com'}</a>
                      <FiChevronRight className="text-[#888F9F]" />
                    </div>
                  </li>
                  <li className="flex justify-between items-center text-[#1D293D]">
                    <span className="font-medium text-[#626A78]">Website</span>
                    <div className="flex items-center gap-3">
                      <a href={builder.contactInfo?.website} target="_blank" rel="noopener noreferrer" className="font-semibold hover:text-[#0E9B00] text-right max-w-[150px] truncate">{builder.contactInfo?.website || 'www.prestige.com'}</a>
                      <FiChevronRight className="text-[#888F9F]" />
                    </div>
                  </li>
                </ul>
              </div>

            </div>

          </div>
        </div>
      </div>

    </>
  );
}
