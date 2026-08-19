import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { builderAPI, reviewAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { 
  FiStar, FiMapPin, FiCheckCircle, FiPhone, FiMail, FiGlobe, 
  FiChevronLeft, FiChevronRight, FiCheck, FiHome, FiAward, FiCalendar,
  FiTrash2, FiPlus, FiX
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
  const isAdmin = user?.role === 'admin';
  
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  // Awards state
  const [showAwardModal, setShowAwardModal] = useState(false);
  const [newAward, setNewAward] = useState({ title: '', issuedBy: '', year: new Date().getFullYear(), category: 'architecture', certificateUrl: '' });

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
  const handleVerifyAward = async (awardId) => {
    try {
      await builderAPI.verifyAward(id, awardId, { isVerified: true });
      toast.success('Award verified');
      fetchBuilder();
    } catch (err) {
      toast.error('Failed to verify award');
    }
  };

  const handleRemoveAward = async (awardId) => {
    if (!window.confirm('Are you sure you want to remove this award?')) return;
    try {
      await builderAPI.removeAward(id, awardId);
      toast.success('Award removed');
      fetchBuilder();
    } catch (err) {
      toast.error('Failed to remove award');
    }
  };

  const handleAddAward = async (e) => {
    e.preventDefault();
    try {
      await builderAPI.addAward(id, {
        ...newAward,
        year: Number(newAward.year)
      });
      toast.success('Award added successfully');
      setShowAwardModal(false);
      setNewAward({ title: '', issuedBy: '', year: new Date().getFullYear(), category: 'architecture', certificateUrl: '' });
      fetchBuilder();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add award');
    }
  };
  if (loading) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="h-64 bg-slate-200 rounded-xl animate-pulse mb-6"></div>
    </div>
  );

  if (!builder) return <div className="text-center py-20"><p className="text-slate-500">Builder not found.</p></div>;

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
      
      <div className="bg-[#F4F6F9] min-h-screen pb-16">
        <div className="max-w-[1200px] mx-auto px-4 pt-6">
          
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-6">
            <Link href="/" className="hover:text-[#0E9B00]">Home</Link>
            <span>&gt;</span>
            <Link href="/builders" className="hover:text-[#0E9B00]">Builders</Link>
            <span>&gt;</span>
            <span className="text-slate-700 font-semibold">{builder.name}</span>
          </div>

          {/* Hero Banner with Inset Logo */}
          <div className="relative mb-16">
            <div className="w-full h-64 md:h-80 rounded-2xl overflow-hidden bg-slate-900 shadow-sm relative">
              <img src="/images/banners/hero-banner.png" alt="Builder Hero" className="w-full h-full object-cover opacity-80" onError={(e) => e.target.src='https://via.placeholder.com/1200x400'} />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
            </div>
            
            {/* Inset Logo */}
            <div className="absolute -bottom-10 left-8 md:left-12 w-32 h-32 bg-white rounded-2xl shadow-lg border-4 border-white overflow-hidden flex items-center justify-center">
              {builder.logo ? (
                <img src={builder.logo} alt={builder.name} className="w-full h-full object-contain p-2" onError={(e) => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
              ) : null}
              <div className="w-full h-full hidden items-center justify-center text-5xl font-bold text-slate-300" style={{ display: builder.logo ? 'none' : 'flex' }}>
                {builder.name?.[0]?.toUpperCase()}
              </div>
            </div>
          </div>

          {/* Builder Header Info */}
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8 px-2 md:px-12">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-3xl font-bold text-[#1D293D]">{builder.name}</h1>
                {builder.isVerified && (
                  <span className="flex items-center gap-1.5 px-3 py-1 bg-[#ECFCE6] text-[#0E9B00] rounded-full text-xs font-bold">
                    <FiCheckCircle size={14} /> Verified
                  </span>
                )}
              </div>
              <p className="text-sm text-[#626A78] flex items-center gap-1.5">
                <FiMapPin className="text-[#0E9B00]" /> {builder.operatingCities?.[0] || 'India'}
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <FiStar className="text-yellow-400 fill-yellow-400" size={20} />
              <span className="text-lg font-bold text-[#1D293D]">{builder.rating?.toFixed(1) || '4.8'}</span>
              <span className="text-sm text-[#626A78]">({builder.totalReviews || 0} Reviews)</span>
            </div>
          </div>

          {/* Main 2-Column Layout */}
          <div className="flex flex-col lg:flex-row gap-8">
            
            {/* Left Column */}
            <div className="flex-1 space-y-8">
              
              {/* About Section */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                <h2 className="text-xl font-bold text-[#1D293D] mb-4">About</h2>
                <p className="text-sm text-[#4B566B] leading-relaxed mb-8">
                  {builder.description}
                </p>
                
                <div className="flex flex-wrap gap-4">
                  <div className="flex-1 min-w-[150px] flex items-center gap-4 bg-[#ECFCE6]/40 border border-[#0E9B00]/10 rounded-xl p-4">
                    <div className="w-10 h-10 rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <FiHome size={18} />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-[#1D293D]">{builder.completedProjects?.length || 134}</p>
                      <p className="text-[10px] text-[#626A78] uppercase tracking-wide">Projects Completed</p>
                    </div>
                  </div>
                  <div className="flex-1 min-w-[150px] flex items-center gap-4 bg-[#ECFCE6]/40 border border-[#0E9B00]/10 rounded-xl p-4">
                    <div className="w-10 h-10 rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <FiAward size={18} />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-[#1D293D]">{builder.ongoingProjects?.length || 27}</p>
                      <p className="text-[10px] text-[#626A78] uppercase tracking-wide">Ongoing Projects</p>
                    </div>
                  </div>
                  <div className="flex-1 min-w-[150px] flex items-center gap-4 bg-[#ECFCE6]/40 border border-[#0E9B00]/10 rounded-xl p-4">
                    <div className="w-10 h-10 rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <FiCalendar size={18} />
                    </div>
                    <div>
                      <p className="text-lg font-bold text-[#1D293D]">{builder.establishedYear || '1986'}</p>
                      <p className="text-[10px] text-[#626A78] uppercase tracking-wide">Year of Est.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Our Services */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                <h2 className="text-xl font-bold text-[#1D293D] mb-6">Our Services</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {services.map((service, idx) => (
                    <div key={idx} className="border border-slate-200 rounded-xl p-6 text-center hover:shadow-md transition-shadow">
                      <div className="w-12 h-12 mx-auto rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center mb-4">
                        <FiCheck size={24} />
                      </div>
                      <h3 className="font-bold text-[#1D293D] text-sm mb-2">{service.title}</h3>
                      <p className="text-xs text-[#626A78] leading-relaxed">{service.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Awards & Accreditations */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                <div className="flex justify-between items-end mb-6">
                  <h2 className="text-xl font-bold text-[#1D293D]">Awards & Accreditations</h2>
                  {(isAdmin || user?.role === 'builder') && (
                    <button onClick={() => setShowAwardModal(true)} className="text-sm font-bold text-[#0E9B00] flex items-center gap-1 hover:underline">
                      <FiPlus /> Add Award
                    </button>
                  )}
                </div>
                
                {builder.awards?.length > 0 ? (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {builder.awards.map((award) => (
                      <div key={award._id} className="border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="font-bold text-[#1D293D] text-sm pr-4 leading-tight">{award.title}</h3>
                            {award.isVerified ? (
                              <span className="flex items-center text-[10px] font-bold text-[#0E9B00] bg-[#ECFCE6] px-2 py-0.5 rounded shrink-0"><FiCheckCircle className="mr-1 size-3" /> Verified</span>
                            ) : (
                              <span className="text-[10px] font-bold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded shrink-0">Pending</span>
                            )}
                          </div>
                          <p className="text-xs text-[#626A78] mb-1">Issued by: <span className="font-medium text-[#1D293D]">{award.issuedBy}</span></p>
                          <p className="text-xs text-[#626A78]">Year: {award.year} • Category: <span className="capitalize">{award.category?.replace('_', ' ')}</span></p>
                        </div>
                        
                        {(isAdmin || user?.role === 'builder') && (
                          <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2 justify-end">
                            {isAdmin && !award.isVerified && (
                              <button onClick={() => handleVerifyAward(award._id)} className="px-3 py-1.5 bg-[#ECFCE6] text-[#0E9B00] rounded text-xs font-bold hover:bg-[#d8f5ce]">
                                Verify
                              </button>
                            )}
                            <button onClick={() => handleRemoveAward(award._id)} className="px-3 py-1.5 bg-red-50 text-red-600 rounded text-xs font-bold hover:bg-red-100 flex items-center gap-1">
                              <FiTrash2 size={12} /> Remove
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[#626A78]">No awards listed yet.</p>
                )}
              </div>

              {/* Featured Projects */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                <div className="flex justify-between items-end mb-6">
                  <h2 className="text-xl font-bold text-[#1D293D]">Featured Projects</h2>
                  <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline">View All Projects</Link>
                </div>
                
                <div className="grid md:grid-cols-3 gap-5">
                  {projects.map((project, idx) => (
                    <Link key={idx} href={`/projects/${project._id}`} className="block border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow group">
                      <div className="h-36 bg-slate-200 relative overflow-hidden">
                        <img src={project.media?.[0]?.url || `https://via.placeholder.com/400x300?text=Project+${idx+1}`} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <span className="absolute top-2 left-2 px-2.5 py-1 bg-white text-[#1D293D] text-[10px] font-bold rounded-full shadow-sm capitalize">
                          {project.status || 'Ongoing'}
                        </span>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-[#1D293D] text-sm mb-1 truncate">{project.title}</h3>
                        <p className="text-xs text-[#626A78] flex items-center gap-1 truncate"><FiMapPin className="text-[#0E9B00]" /> {project.address?.locality}, {project.address?.city}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Customer Reviews */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 relative">
                <div className="flex justify-between items-end mb-6">
                  <h2 className="text-xl font-bold text-[#1D293D]">Customer Reviews</h2>
                  <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline">View All Reviews</Link>
                </div>
                
                <div className="flex gap-4 overflow-hidden relative pb-2">
                  <button className="absolute left-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white border border-slate-200 shadow-sm flex items-center justify-center text-slate-400 hover:text-[#0E9B00] hover:border-[#0E9B00] z-10 -ml-4">
                    <FiChevronLeft />
                  </button>
                  
                  {reviews.map((review, i) => (
                    <div key={i} className="flex-1 min-w-[280px] border border-slate-200 rounded-xl p-5 bg-slate-50/50">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-sm">
                          {review.user?.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-[#1D293D] text-sm">{review.user?.name}</p>
                          <p className="text-[10px] text-[#626A78]">{review.date}</p>
                        </div>
                      </div>
                      <div className="flex gap-1 text-yellow-400 mb-2">
                        {[...Array(5)].map((_, idx) => (
                          <FiStar key={idx} className={idx < review.rating ? "fill-yellow-400" : "text-slate-300"} size={12} />
                        ))}
                      </div>
                      <p className="text-xs text-[#4B566B] leading-relaxed mb-4 line-clamp-3">
                        "{review.comment}"
                      </p>
                      <div className="flex justify-between items-center text-[10px] text-[#626A78] pt-3 border-t border-slate-200">
                        <span><span className="font-semibold">Project:</span> {review.project || 'General'}</span>
                      </div>
                    </div>
                  ))}
                  
                  <button className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#0E9B00] text-white shadow-sm flex items-center justify-center hover:bg-[#0F7715] z-10 -mr-4">
                    <FiChevronRight />
                  </button>
                </div>
              </div>

            </div>

            {/* Right Column (Sidebar) */}
            <div className="w-full lg:w-[350px] space-y-6">
              
              {/* Contact Widget */}
              <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6 sticky top-24">
                <h3 className="text-lg font-bold text-[#1D293D] mb-4">Contact Us</h3>
                
                <div className="flex items-center gap-4 p-4 bg-[#F4F6F9] rounded-xl mb-6">
                  <div className="w-12 h-12 bg-white rounded-lg shadow-sm border border-slate-100 flex items-center justify-center text-[#1D293D] font-bold text-xl overflow-hidden">
                     {builder.logo ? <img src={builder.logo} className="w-full h-full object-contain p-1" alt="" /> : builder.name[0]}
                  </div>
                  <div>
                    <p className="font-bold text-[#1D293D] text-sm">{builder.name}</p>
                    <p className="text-xs text-[#626A78] flex items-center gap-1 mt-0.5"><FiPhone size={10} /> {builder.contactInfo?.phone}</p>
                  </div>
                </div>

                <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Name</label>
                    <input 
                      type="text" 
                      placeholder="Your full name" 
                      className="w-full px-4 py-2.5 bg-[#F4F6F9] border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00]"
                      value={contactForm.name}
                      onChange={e => setContactForm({...contactForm, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Email</label>
                    <input 
                      type="email" 
                      placeholder="Your email address" 
                      className="w-full px-4 py-2.5 bg-[#F4F6F9] border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00]"
                      value={contactForm.email}
                      onChange={e => setContactForm({...contactForm, email: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Message</label>
                    <textarea 
                      placeholder="I'm interested in..." 
                      rows={4}
                      className="w-full px-4 py-3 bg-[#F4F6F9] border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00] resize-none"
                      value={contactForm.message}
                      onChange={e => setContactForm({...contactForm, message: e.target.value})}
                    ></textarea>
                  </div>
                  <button 
                    type="submit" 
                    className="w-full py-3.5 bg-white border border-[#0E9B00] hover:bg-[#ECFCE6] text-[#0E9B00] font-bold text-sm rounded-xl transition-colors"
                  >
                    Send Message
                  </button>
                </form>

              </div>

              {/* Builder Information Info Table */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                <h3 className="text-lg font-bold text-[#1D293D] mb-4">Builder Information</h3>
                <ul className="space-y-4">
                  <li className="flex justify-between items-start text-sm">
                    <span className="text-[#626A78] flex items-center gap-1.5 w-2/5"><FiMapPin size={14} /> Location</span>
                    <span className="text-[#1D293D] font-medium w-3/5 text-right">{builder.operatingCities?.[0] || 'Bengaluru, Karnataka'}</span>
                  </li>
                  <li className="flex justify-between items-start text-sm">
                    <span className="text-[#626A78] flex items-center gap-1.5 w-2/5"><FiCalendar size={14} /> Established Year</span>
                    <span className="text-[#1D293D] font-medium w-3/5 text-right">{builder.establishedYear || '1986'}</span>
                  </li>
                  <li className="flex justify-between items-start text-sm">
                    <span className="text-[#626A78] flex items-center gap-1.5 w-2/5"><FiStar size={14} /> Founder</span>
                    <span className="text-[#1D293D] font-medium w-3/5 text-right">{builder.founder || 'Irfan Razack'}</span>
                  </li>
                  <li className="flex justify-between items-start text-sm">
                    <span className="text-[#626A78] flex items-center gap-1.5 w-2/5"><FiCheckCircle size={14} /> RERA Reg No.</span>
                    <span className="text-[#1D293D] font-medium w-3/5 text-right break-words">{builder.reraNumbers?.[0] || 'PRM/KA/RERA/...'}</span>
                  </li>
                  <li className="flex justify-between items-start text-sm">
                    <span className="text-[#626A78] flex items-center gap-1.5 w-2/5"><FiGlobe size={14} /> Operating Cities</span>
                    <span className="text-[#1D293D] font-medium w-3/5 text-right">{builder.operatingCities?.join(', ') || 'Bengaluru, Chennai, Hyderabad'}</span>
                  </li>
                  <li className="flex justify-between items-start text-sm">
                    <span className="text-[#626A78] flex items-center gap-1.5 w-2/5"><FiMail size={14} /> Email</span>
                    <a href={`mailto:${builder.contactInfo?.email}`} className="text-[#007BFF] font-medium w-3/5 text-right truncate hover:underline">{builder.contactInfo?.email}</a>
                  </li>
                  <li className="flex justify-between items-start text-sm">
                    <span className="text-[#626A78] flex items-center gap-1.5 w-2/5"><FiGlobe size={14} /> Website</span>
                    <a href={builder.contactInfo?.website} target="_blank" rel="noopener noreferrer" className="text-[#007BFF] font-medium w-3/5 text-right truncate hover:underline">{builder.contactInfo?.website}</a>
                  </li>
                </ul>
              </div>

            </div>

          </div>
        </div>
      </div>

      {/* Add Award Modal */}
      {showAwardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
              <h3 className="font-bold text-[#1D293D] text-lg">Add New Award</h3>
              <button onClick={() => setShowAwardModal(false)} className="text-slate-400 hover:text-slate-600">
                <FiX size={20} />
              </button>
            </div>
            
            <form onSubmit={handleAddAward} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Award Title</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-4 py-2.5 bg-[#F4F6F9] border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00]"
                  value={newAward.title}
                  onChange={e => setNewAward({...newAward, title: e.target.value})}
                  placeholder="e.g. CREDAI Excellence Award"
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Issued By</label>
                <input 
                  type="text" 
                  required
                  className="w-full px-4 py-2.5 bg-[#F4F6F9] border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00]"
                  value={newAward.issuedBy}
                  onChange={e => setNewAward({...newAward, issuedBy: e.target.value})}
                  placeholder="e.g. CREDAI National Conclave"
                />
              </div>

              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Year</label>
                  <input 
                    type="number" 
                    required
                    min="1900"
                    max={new Date().getFullYear()}
                    className="w-full px-4 py-2.5 bg-[#F4F6F9] border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00]"
                    value={newAward.year}
                    onChange={e => setNewAward({...newAward, year: e.target.value})}
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Category</label>
                  <select 
                    className="w-full px-4 py-2.5 bg-[#F4F6F9] border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00]"
                    value={newAward.category}
                    onChange={e => setNewAward({...newAward, category: e.target.value})}
                  >
                    <option value="architecture">Architecture</option>
                    <option value="sustainability">Sustainability</option>
                    <option value="innovation">Innovation</option>
                    <option value="safety">Safety</option>
                    <option value="luxury">Luxury</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1D293D] mb-1.5">Certificate URL (Optional)</label>
                <input 
                  type="url" 
                  className="w-full px-4 py-2.5 bg-[#F4F6F9] border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0E9B00]"
                  value={newAward.certificateUrl}
                  onChange={e => setNewAward({...newAward, certificateUrl: e.target.value})}
                  placeholder="https://example.com/certificate.pdf"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setShowAwardModal(false)} className="flex-1 py-3 text-[#626A78] font-bold text-sm bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors">
                  Cancel
                </button>
                <button type="submit" className="flex-1 py-3 bg-[#0E9B00] text-white font-bold text-sm hover:bg-[#0F7715] rounded-xl transition-colors">
                  Add Award
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
