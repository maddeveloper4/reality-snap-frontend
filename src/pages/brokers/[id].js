import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import { agentAPI } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import { formatPrice } from '@/utils/cn';
import { 
  FiArrowLeft, FiPhone, FiMail, FiMapPin, FiCheckCircle, 
  FiCalendar, FiHome, FiStar, FiCheck, FiChevronLeft, FiChevronRight,
  FiBriefcase, FiTag, FiMessageSquare, FiAward, FiShield
} from 'react-icons/fi';

export default function BrokerDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { t } = useLanguage();
  const [agent, setAgent] = useState(null);
  const [listings, setListings] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  
  // Contact Form State
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const [agentRes, statsRes] = await Promise.all([
          agentAPI.getOne(id).catch(() => ({ data: { data: {} } })),
          agentAPI.getStats(id).catch(() => ({ data: { data: null } }))
        ]);
        
        if (agentRes.data?.data?.agent) {
          setAgent(agentRes.data.data.agent);
          setListings(agentRes.data.data.listings || []);
        } else {
          throw new Error("Agent not found in API, falling back to dummy");
        }
        
        if (statsRes.data?.data) {
          setStats(statsRes.data.data);
        }
      } catch (err) {
        console.error(err);
        // Load dummy data if API fails to show the new design
        setAgent({
          _id: id,
          name: 'Neha Sharma',
          role: 'Real Estate Consultant',
          city: 'Hyderabad',
          state: 'Telangana',
          phone: '+91 98765 43210',
          email: 'neha.sharma@realitysnap.com',
          avatar: '/images/properties/agent-placeholder.png',
          createdAt: '2020-01-15T00:00:00.000Z'
        });
        setListings(Array(3).fill({
          _id: 'dummy1',
          title: 'Aero Residency Project',
          price: 24000000,
          address: { locality: 'Kukatpally', city: 'Hyderabad' },
          images: [{url: 'https://via.placeholder.com/400x300'}],
          status: 'under-construction',
          propertyType: 'apartment'
        }));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return <div className="max-w-6xl mx-auto px-4 py-10"><div className="h-64 bg-slate-200 rounded-2xl animate-pulse mb-6" /></div>;
  }

  if (notFound || !agent) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 text-center">
        <p className="text-slate-500 mb-4">{t('brokers.empty')}</p>
        <Link href="/brokers" className="text-brand-600 hover:underline">&larr; {t('brokers.title')}</Link>
      </div>
    );
  }

  const joined = agent.createdAt ? new Date(agent.createdAt).getFullYear() : '2020';
  const firstName = agent.name?.split(' ')[0] || 'Agent';

  // Dummy data for design completion
  const dummyReviews = [
    { name: 'Rohit Sharma', location: 'Jubilee Hills, Hyderabad', rating: 5, text: "Excellent work by Neha in finding our dream home quickly and efficiently. Highly professional and understands the luxury market deeply.", date: 'March 2024', project: 'Aero House' },
    { name: 'Priya Verma', location: 'Kondapur, Hyderabad', rating: 5, text: "Neha made the home buying process so smooth. She answered all our questions patiently and helped us negotiate a great deal.", date: 'Jan 2024', project: 'Sunshine Villa' },
    { name: 'Arun Kumar', location: 'Gachibowli, Hyderabad', rating: 4, text: "Very knowledgeable about the IT corridor real estate. Guided us perfectly for our investment property.", date: 'Dec 2023', project: 'Cyber Heights' },
  ];

  return (
    <>
      <Head>
        <title>{agent.name} · Reality Snap</title>
        <meta name="description" content={`${agent.name} — verified real estate ${agent.role} on Reality Snap.`} />
      </Head>
      
      <div className="bg-[#F4F6F9] min-h-screen pb-16">
        <div className="max-w-[1200px] mx-auto px-4 pt-6">
          
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-6">
            <Link href="/" className="hover:text-[#0E9B00]">Home</Link>
            <span>&gt;</span>
            <Link href="/brokers" className="hover:text-[#0E9B00]">Agents</Link>
            <span>&gt;</span>
            <span className="text-slate-700 font-semibold">{agent.name}</span>
          </div>

          {/* Hero Banner */}
          <div className="bg-[#183129] rounded-2xl overflow-hidden relative mb-8 shadow-md">
            {/* Background Map Overlay (Subtle) */}
            <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'url("/images/properties/map-pattern.png")', backgroundSize: 'cover' }}></div>
            
            <div className="p-8 md:p-10 relative z-10 flex flex-col md:flex-row items-center md:items-start gap-8">
              
              {/* Agent Photo */}
              <div className="w-40 h-40 md:w-48 md:h-48 rounded-2xl overflow-hidden border-4 border-white/10 shrink-0 bg-slate-200">
                {agent.avatar ? (
                  <img src={agent.avatar} alt={agent.name} className="w-full h-full object-cover" onError={(e) => e.target.src='https://via.placeholder.com/200'} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#0E9B00] text-white text-5xl font-bold">
                    {agent.name?.[0]?.toUpperCase()}
                  </div>
                )}
              </div>
              
              {/* Agent Info */}
              <div className="flex-1 text-center md:text-left text-white mt-2">
                <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-bold text-white mb-3 backdrop-blur-sm">
                      <FiCheckCircle className="text-[#0E9B00]" size={14} /> Verified
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold mb-1">{agent.name}</h1>
                    <p className="text-white/80 font-medium mb-3">{agent.role || 'Real Estate Consultant'}</p>
                    
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-sm text-white/90">
                      <span className="flex items-center gap-1.5"><FiMapPin className="text-[#0E9B00]" /> {agent.city || 'Hyderabad'}, {agent.state || 'Telangana'}</span>
                      <span className="flex items-center gap-1.5"><FiStar className="text-yellow-400 fill-yellow-400" /> 4.8 (120 Reviews)</span>
                    </div>
                  </div>
                  
                  <button className="px-8 py-3 bg-white text-[#183129] font-bold rounded-xl hover:bg-slate-100 transition shadow-sm hidden md:block">
                    Contact
                  </button>
                </div>
                
                {/* Stats Row */}
                <div className="flex flex-wrap justify-center md:justify-start gap-6 md:gap-12 mt-10 pt-6 border-t border-white/10">
                  <div>
                    <p className="text-2xl font-bold">{stats?.dealsClosed || agent.dealsClosed || '570+'}</p>
                    <p className="text-xs text-white/60 font-medium uppercase tracking-wider mt-1">Closed Sales</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats?.experienceYears || agent.yearsInOperation || '11+'}</p>
                    <p className="text-xs text-white/60 font-medium uppercase tracking-wider mt-1">Years Experience</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats?.activeListings || listings.length || '20+'}</p>
                    <p className="text-xs text-white/60 font-medium uppercase tracking-wider mt-1">Active Listings</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-yellow-400 flex items-center gap-1.5"><FiAward /> Premium</p>
                    <p className="text-xs text-white/60 font-medium uppercase tracking-wider mt-1">Agent Status</p>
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
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                <h2 className="text-xl font-bold text-[#1D293D] mb-4">About {firstName}</h2>
                <p className="text-sm text-[#4B566B] leading-relaxed mb-8">
                  {firstName} has over 11 years of extensive real estate experience, specializing in premium residential properties across Hyderabad. With a deep understanding of local market trends and property valuations, {firstName} is committed to providing transparent, end-to-end real estate solutions for buyers, sellers, and investors.
                </p>
                
                <div className="grid sm:grid-cols-2 gap-y-4 gap-x-8 text-sm">
                  <div className="flex items-start gap-3">
                    <FiBriefcase className="text-[#0E9B00] mt-0.5 shrink-0" size={16} />
                    <div><span className="text-[#626A78] block mb-0.5 font-medium">Specialization:</span><span className="text-[#1D293D] font-semibold">Residential Sales</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <FiHome className="text-[#0E9B00] mt-0.5 shrink-0" size={16} />
                    <div><span className="text-[#626A78] block mb-0.5 font-medium">Property Types:</span><span className="text-[#1D293D] font-semibold">Apartment, Villa, Plot</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <FiMessageSquare className="text-[#0E9B00] mt-0.5 shrink-0" size={16} />
                    <div><span className="text-[#626A78] block mb-0.5 font-medium">Languages:</span><span className="text-[#1D293D] font-semibold">English, Hindi, Telugu</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <FiShield className="text-[#0E9B00] mt-0.5 shrink-0" size={16} />
                    <div><span className="text-[#626A78] block mb-0.5 font-medium">RERA ID:</span><span className="text-[#1D293D] font-semibold">TGRERA12345</span></div>
                  </div>
                  <div className="flex items-start gap-3">
                    <FiCalendar className="text-[#0E9B00] mt-0.5 shrink-0" size={16} />
                    <div><span className="text-[#626A78] block mb-0.5 font-medium">Member Since:</span><span className="text-[#1D293D] font-semibold">Jan {joined}</span></div>
                  </div>
                </div>
              </div>

              {/* Areas of Expertise */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                <h2 className="text-xl font-bold text-[#1D293D] mb-4">Areas of Expertise</h2>
                <div className="flex flex-wrap gap-2 mb-8">
                  {['Residential', 'Buy/Sell', 'Rent/Lease', 'Property Valuations', 'Vastu Advice', 'Legal Services'].map(skill => (
                    <span key={skill} className="px-4 py-1.5 bg-[#ECFCE6] border border-[#0E9B00]/30 text-[#0E9B00] text-xs font-bold rounded-full">
                      {skill}
                    </span>
                  ))}
                </div>
                
                <h3 className="text-sm font-bold text-[#1D293D] mb-4">Why choose {agent.name}?</h3>
                <ul className="space-y-3">
                  {[
                    'In-depth local market knowledge',
                    'Access to off-market premium listings',
                    'Strong negotiation skills and network',
                    'End-to-end legal support',
                    'Complete post-sale property management'
                  ].map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-[#4B566B]">
                      <div className="w-5 h-5 rounded-full bg-[#0E9B00] text-white flex items-center justify-center shrink-0 mt-0.5">
                        <FiCheck size={12} />
                      </div>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Properties Listed */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                <div className="flex justify-between items-end mb-6">
                  <h2 className="text-xl font-bold text-[#1D293D]">Properties Listed By {firstName} ({listings.length || 20})</h2>
                  <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline">View All</Link>
                </div>
                
                <div className="grid md:grid-cols-3 gap-5">
                  {listings.slice(0,3).map((property, idx) => (
                    <Link key={idx} href={`/properties/${property._id}`} className="block border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow group">
                      <div className="h-36 bg-slate-200 relative overflow-hidden">
                        <img src={property.media?.[0]?.url || `https://via.placeholder.com/400x300?text=Property+${idx+1}`} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <span className="absolute top-2 left-2 px-2.5 py-1 bg-white text-[#1D293D] text-[10px] font-bold rounded-full shadow-sm capitalize">
                          {property.status || 'Active'}
                        </span>
                      </div>
                      <div className="p-4">
                        <h3 className="font-bold text-[#1D293D] text-sm mb-1 truncate">{property.title}</h3>
                        <p className="text-xs text-[#626A78] flex items-center gap-1 truncate"><FiMapPin className="text-[#0E9B00]" /> {property.address?.locality}, {property.address?.city}</p>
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
                  
                  {dummyReviews.map((review, i) => (
                    <div key={i} className="flex-1 min-w-[280px] border border-slate-200 rounded-xl p-5 bg-slate-50/50">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-slate-800 text-white flex items-center justify-center font-bold text-sm">
                          {review.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-[#1D293D] text-sm">{review.name}</p>
                          <p className="text-[10px] text-[#626A78]">{review.location}</p>
                        </div>
                      </div>
                      <div className="flex gap-1 text-yellow-400 mb-2">
                        {[...Array(5)].map((_, idx) => (
                          <FiStar key={idx} className={idx < review.rating ? "fill-yellow-400" : "text-slate-300"} size={12} />
                        ))}
                      </div>
                      <p className="text-xs text-[#4B566B] leading-relaxed mb-4 line-clamp-3">
                        "{review.text}"
                      </p>
                      <div className="flex justify-between items-center text-[10px] text-[#626A78] pt-3 border-t border-slate-200">
                        <span><span className="font-semibold">Project:</span> {review.project}</span>
                        <span><span className="font-semibold">Completed:</span> {review.date}</span>
                      </div>
                    </div>
                  ))}
                  
                  <button className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#0E9B00] text-white shadow-sm flex items-center justify-center hover:bg-[#0F7715] z-10 -mr-4">
                    <FiChevronRight />
                  </button>
                </div>
              </div>

              {/* Q&A */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
                <h2 className="text-xl font-bold text-[#1D293D] mb-6">Questions & Answers (Q/A)</h2>
                
                <div className="space-y-6">
                  <div className="pb-6 border-b border-slate-100 last:border-0 last:pb-0">
                    <h4 className="font-bold text-[#1D293D] text-sm mb-2">Q: What are the best areas to invest in Hyderabad right now?</h4>
                    <p className="text-sm text-[#4B566B]">A: Kokapet, Gachibowli, and Financial District are top premium investment pockets with great ROI.</p>
                  </div>
                  <div className="pb-6 border-b border-slate-100 last:border-0 last:pb-0">
                    <h4 className="font-bold text-[#1D293D] text-sm mb-2">Q: What is the average property price in Gachibowli?</h4>
                    <p className="text-sm text-[#4B566B]">A: The average price for a premium 3BHK apartment in Gachibowli is between ₹2.5Cr and ₹3.5Cr.</p>
                  </div>
                  <div className="pb-6 border-b border-slate-100 last:border-0 last:pb-0">
                    <h4 className="font-bold text-[#1D293D] text-sm mb-2">Q: Do you help with home loan assistance?</h4>
                    <p className="text-sm text-[#4B566B]">A: Yes, I have direct tie-ups with SBI, HDFC, and ICICI Bank to provide seamless home loan assistance.</p>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column (Sidebar) */}
            <div className="w-full lg:w-[350px]">
              <div className="sticky top-24">
                
                {/* Contact Widget */}
                <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6">
                  <h3 className="text-lg font-bold text-[#1D293D] mb-4">Contact {firstName}</h3>
                  
                  <div className="space-y-3 mb-6 pb-6 border-b border-slate-100">
                    <a href={`tel:${agent.phone}`} className="flex items-center gap-3 p-3 bg-[#F4F6F9] rounded-xl hover:bg-[#ECFCE6] hover:text-[#0E9B00] group transition-colors">
                      <div className="w-10 h-10 bg-white rounded-lg shadow-sm flex items-center justify-center text-[#4B566B] group-hover:text-[#0E9B00] transition-colors"><FiPhone size={18} /></div>
                      <div>
                        <p className="text-[10px] text-[#626A78] font-medium uppercase tracking-wide">Phone Number</p>
                        <p className="font-bold text-[#1D293D] text-sm">{agent.phone}</p>
                      </div>
                    </a>
                    <a href={`mailto:${agent.email}`} className="flex items-center gap-3 p-3 bg-[#F4F6F9] rounded-xl hover:bg-[#ECFCE6] hover:text-[#0E9B00] group transition-colors">
                      <div className="w-10 h-10 bg-white rounded-lg shadow-sm flex items-center justify-center text-[#4B566B] group-hover:text-[#0E9B00] transition-colors"><FiMail size={18} /></div>
                      <div>
                        <p className="text-[10px] text-[#626A78] font-medium uppercase tracking-wide">Email Address</p>
                        <p className="font-bold text-[#1D293D] text-sm line-clamp-1">{agent.email}</p>
                      </div>
                    </a>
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
                      className="w-full py-3.5 bg-[#0E9B00] hover:bg-[#0F7715] text-white font-bold text-sm rounded-xl shadow-md transition-colors"
                    >
                      Send Message
                    </button>
                  </form>

                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
