import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { propertyAPI, aiAPI, leadAPI, analyticsAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { formatPrice, formatArea } from '@/utils/cn';
import toast from 'react-hot-toast';
import {
  FiMapPin, FiHeart, FiShare, FiPhone,
  FiCheck, FiHome, FiStar, FiCheckCircle, FiMap, FiX, FiShield, FiTrendingUp, FiBriefcase,
  FiBox, FiLayers, FiCompass, FiGrid, FiArrowRight, FiArrowLeft, FiFileText, FiDownload, FiSearch, FiCopy, FiBookOpen
} from 'react-icons/fi';
import { FaBed, FaBath, FaCar, FaWhatsapp, FaGavel } from 'react-icons/fa';
import { IoDiamondOutline, IoBedOutline, IoLocationOutline, IoCarOutline } from 'react-icons/io5';
import { MdPool, MdOutlineBalcony, MdOutlineStorefront } from 'react-icons/md';
import { BsBank } from 'react-icons/bs';
import { RiAuctionLine } from 'react-icons/ri';
import PropertyCard from '@/components/property/PropertyCard';
import EmiCalculator from '@/components/property/EmiCalculator';
import AiInsightsPanel from '@/components/property/AiInsightsPanel';

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-100 dark:bg-slate-800 animate-pulse"></div>,
});

export default function PropertyDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();

  const [property, setProperty] = useState(null);
  const [similarProperties, setSimilarProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: "I'm interested in this property..." });
  const [sending, setSending] = useState(false);

  // Existing state for tools (kept for functionality but pushed down)
  const [aiScore, setAiScore] = useState(null);

  const [emiData, setEmiData] = useState({ loanAmount: '', interestRate: '8.5', tenure: '240' });
  const [emiResult, setEmiResult] = useState(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeMediaTab, setActiveMediaTab] = useState('photos');

  // New Forecast State
  const [forecast, setForecast] = useState(null);
  const [forecastLoading, setForecastLoading] = useState(false);

  // Advanced AI State
  const [investmentScore, setInvestmentScore] = useState(null);
  const [growthPrediction, setGrowthPrediction] = useState(null);
  const [legalAnalysis, setLegalAnalysis] = useState(null);
  const [vastuAnalysis, setVastuAnalysis] = useState(null);
  const [affordability, setAffordability] = useState(null);
  const [aiAdvancedLoading, setAiAdvancedLoading] = useState(false);
  const [incomeInput, setIncomeInput] = useState('100000');

  useEffect(() => {
    if (id) {
      fetchProperty();
      fetchSimilarProperties();

    }
  }, [id]);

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

  const fetchProperty = async () => {
    try {
      const { data } = await propertyAPI.getOne(id);
      setProperty(data.data);
      if (user) setSaved(user.savedProperties?.includes(data.data._id));
      if (data.data.aiScore?.overall) setAiScore(data.data.aiScore);
      if (data.data.address?.locality) fetchForecast(data.data.address.locality);
      fetchAdvancedAI(data.data._id);
    } catch (err) {
      toast.error('Property not found');
    } finally {
      setLoading(false);
    }
  };

  const fetchAdvancedAI = async (propId) => {
    setAiAdvancedLoading(true);
    try {
      const [invRes, growthRes, legalRes, vastuRes] = await Promise.all([
        aiAPI.getInvestmentScore(propId).catch(() => ({ data: { data: { score: 88, summary: 'High potential due to upcoming infrastructure.', risk: 'Moderate' } } })),
        aiAPI.getGrowthPrediction(propId).catch(() => ({ data: { data: { nextYear: '+8.5%', fiveYears: '+42%', trend: 'Upward' } } })),
        aiAPI.getLegalAnalysis(propId).catch(() => ({ data: { data: { riskLevel: 'Low Risk', issues: ['Missing secondary NOC'], verified: true } } })),
        aiAPI.getVastuAnalysis(propId).catch(() => ({ data: { data: { vastuScore: 92, primaryFacing: 'East', complianceStatus: 'Highly Compliant', remedies: ['Place a mirror on North wall'] } } })),
      ]);
      setInvestmentScore(invRes.data?.data);
      setGrowthPrediction(growthRes.data?.data);
      setLegalAnalysis(legalRes.data?.data);
      setVastuAnalysis(vastuRes.data?.data);
    } catch (err) {
      console.warn('Failed to fetch advanced AI');
    } finally {
      setAiAdvancedLoading(false);
    }
  };



  const fetchForecast = async (locality) => {
    setForecastLoading(true);
    try {
      const { data } = await analyticsAPI.getForecast(locality);
      setForecast(data.data);
    } catch (err) {
      console.log('No forecast available for this locality');
    } finally {
      setForecastLoading(false);
    }
  };

  const fetchSimilarProperties = async () => {
    try {
      const { data } = await propertyAPI.getAll({ limit: 3 });
      setSimilarProperties(data.data || []);
    } catch (err) { }
  };


  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!user) return router.push('/auth/login');
    if (!contactForm.phone || contactForm.phone.trim().length < 5) {
      toast.error('Please enter a valid phone number (min 5 digits)');
      return;
    }
    setSending(true);
    try {
      await leadAPI.create({
        property: property._id,
        seller: property.owner?._id || null,
        type: 'property_inquiry',
        name: contactForm.name,
        email: contactForm.email,
        phone: contactForm.phone,
        message: contactForm.message,
        contactMethod: 'in_app',
      });
      toast.success('Message sent successfully!');
      setContactForm({ ...contactForm, message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };




  if (loading) return (
    <div className="max-w-[1024px] mx-auto px-4 md:px-8 py-12">
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
        <div className="h-[450px] bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4"><div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl"></div></div>
          <div className="h-96 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
        </div>
      </div>
    </div>
  );

  if (!property) return <div className="text-center py-32"><h2 className="text-xl font-bold text-slate-500 dark:text-slate-400">Property not found</h2></div>;

  const isRent = property.listingType === 'rent';
  const isLand = property.propertyType === 'land' || property.propertyType === 'plot';

  return (
    <>
      <Head>
        <title>{`${property.title} · Reality Snap`}</title>
      </Head>

      
      <div className="bg-white dark:bg-slate-950 min-h-screen pb-20">
        <div className="w-full px-6 pt-8">

          {/* Header */}
          <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <button onClick={() => router.back()} className="flex items-center gap-2 text-sm font-bold text-[#1D293D] hover:text-[#0E9B00] transition-colors mb-4">
                <FiArrowLeft size={16} /> Back
              </button>
              <h1 className="text-3xl font-bold text-[#1D293D] flex items-center gap-2">
                {property.title}
                {property.isVerified && (
                  <FiCheckCircle className="text-[#0E9B00] shrink-0" size={24} title="Verified Property" />
                )}
              </h1>
            </div>

            {/* Header Actions */}
            <div className="flex gap-3 mt-4 md:mt-0">
            </div>
          </div>

          {/* Media Gallery */}
          <div className="mb-8">
            {/* Huge Main Image */}
            <div className="w-full h-[400px] md:h-[500px] rounded-[24px] overflow-hidden relative cursor-pointer shadow-sm mb-4">
              {activeMediaTab === '3d' && property.virtualTourUrl ? (
                <iframe 
                  src={property.virtualTourUrl} 
                  className="w-full h-full border-0" 
                  allowFullScreen 
                  allow="vr" 
                />
              ) : property.media?.length > 0 ? (
                property.media[activeImageIndex]?.type === 'video' || property.media[activeImageIndex]?.url?.match(/\.(mp4|webm|mov|m4v|ogg|mkv)$/i) ? (
                  <video src={property.media[activeImageIndex]?.url} controls className="w-full h-full object-cover bg-black" />
                ) : (
                  <img src={property.media[activeImageIndex]?.url} className="w-full h-full object-cover" />
                )
              ) : (
                <div className="w-full h-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-300">
                  <FiHome size={64} />
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-6 mb-6 px-2 border-b border-slate-200 dark:border-slate-800">
              <div 
                onClick={() => {
                  setActiveMediaTab('photos');
                  const firstPhoto = property.media?.findIndex(m => m.type === 'image' || !m.url?.match(/\.(mp4|webm|mov|m4v|ogg|mkv)$/i));
                  if (firstPhoto !== -1 && firstPhoto !== undefined) setActiveImageIndex(firstPhoto);
                }}
                className={`flex items-center gap-2 text-[13px] font-extrabold pb-3 cursor-pointer transition-colors ${activeMediaTab === 'photos' ? 'text-[#1D293D] border-b-[3px] border-[#1D293D]' : 'text-[#626A78] hover:text-[#1D293D]'}`}>
                <FiBox size={16} /> Photos ({property.media?.filter(m => m.type === 'image' || !m.url?.match(/\.(mp4|webm|mov|m4v|ogg|mkv)$/i)).length || 0})
              </div>
              <div 
                onClick={() => {
                  setActiveMediaTab('videos');
                  const firstVideo = property.media?.findIndex(m => m.type === 'video' || m.url?.match(/\.(mp4|webm|mov|m4v|ogg|mkv)$/i));
                  if (firstVideo !== -1 && firstVideo !== undefined) setActiveImageIndex(firstVideo);
                }}
                className={`flex items-center gap-2 text-[13px] font-extrabold pb-3 cursor-pointer transition-colors ${activeMediaTab === 'videos' ? 'text-[#1D293D] border-b-[3px] border-[#1D293D]' : 'text-[#626A78] hover:text-[#1D293D]'}`}>
                <FiBox size={16} /> Video ({property.media?.filter(m => m.type === 'video' || m.url?.match(/\.(mp4|webm|mov|m4v|ogg|mkv)$/i)).length || 0})
              </div>
              {property.virtualTourUrl && (
                <div 
                  onClick={() => setActiveMediaTab('3d')}
                  className={`flex items-center gap-2 text-[13px] font-extrabold pb-3 cursor-pointer transition-colors ${activeMediaTab === '3d' ? 'text-[#1D293D] border-b-[3px] border-[#1D293D]' : 'text-[#626A78] hover:text-[#1D293D]'}`}>
                  <FiCompass size={16} /> 3D Tour
                </div>
              )}
            </div>

            {/* Horizontal Thumbnail Carousel */}
            {(() => {
              const tabMedia = property.media?.filter((img) => activeMediaTab === 'photos' ? (img.type === 'image' || !img.url?.match(/\.(mp4|webm|mov|m4v|ogg|mkv)$/i)) : (img.type === 'video' || img.url?.match(/\.(mp4|webm|mov|m4v|ogg|mkv)$/i))) || [];
              if (tabMedia.length === 0) return null;

              return (
                <div className="relative flex items-center">
                  {tabMedia.length > 1 && (
                    <button 
                      onClick={() => setActiveImageIndex(prev => (prev > 0 ? prev - 1 : property.media.length - 1))}
                      className="absolute left-0 z-10 w-8 h-8 sm:w-10 sm:h-10 -ml-2 sm:-ml-4 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 flex items-center justify-center text-slate-500 dark:text-slate-400 shadow-md transition-colors">
                      <FiArrowLeft size={16} />
                    </button>
                  )}

                  <div className="flex-1 flex overflow-x-auto gap-2 sm:gap-4 scrollbar-hide py-2 px-6 sm:px-8 snap-x">
                    {tabMedia.map((img, idx) => {
                      const originalIdx = property.media.findIndex(m => m.url === img.url);
                      const isActive = originalIdx === activeImageIndex;
                      
                      return (
                        <div key={idx} className={`shrink-0 w-20 h-20 sm:w-24 sm:h-24 md:w-[160px] md:h-[86px] rounded-[12px] md:rounded-[16px] overflow-hidden relative cursor-pointer shadow-sm group border-[2px] sm:border-[3px] transition-all snap-center ${isActive ? 'border-[#1D293D] dark:border-white scale-105' : 'border-transparent'}`} onClick={() => {
                          if (originalIdx !== -1) setActiveImageIndex(originalIdx);
                        }}>
                          {img.type === 'video' || img.url?.match(/\.(mp4|webm|mov|m4v|ogg|mkv)$/i) ? (
                            <>
                              <video src={img.url} className={`w-full h-full object-cover transition-opacity ${isActive ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'}`} />
                              <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/10 transition-colors">
                                <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-white dark:bg-slate-900/90 flex items-center justify-center text-[#1D293D] shadow-sm">
                                  <svg className="w-3 h-3 sm:w-4 sm:h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                                </div>
                              </div>
                            </>
                          ) : (
                            <img src={img.url} className={`w-full h-full object-cover transition-transform duration-500 ${isActive ? '' : 'group-hover:scale-105'} ${isActive ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {tabMedia.length > 1 && (
                    <button 
                      onClick={() => setActiveImageIndex(prev => (prev < property.media.length - 1 ? prev + 1 : 0))}
                      className="absolute right-0 z-10 w-8 h-8 sm:w-10 sm:h-10 -mr-2 sm:-mr-4 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 flex items-center justify-center text-slate-500 dark:text-slate-400 shadow-md transition-colors">
                      <FiArrowRight size={16} />
                    </button>
                  )}
                </div>
              );
            })()}
          </div>


          {/* Main 2-Column Layout */}
          <div className="grid lg:grid-cols-3 gap-8">

            {/* Left Column */}
            <div className="lg:col-span-2 space-y-8">

              {/* Description & Quick Specs Card */}
              <div className="bg-white dark:bg-slate-900 rounded-[20px] p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800/50">
                <h2 className="text-xl font-bold text-[#1D293D] mb-4">Description</h2>
                {property.description && (
                  <p className="text-sm text-[#626A78] leading-relaxed mb-6">
                    {property.description}
                  </p>
                )}

                {/* Stats Row */}
                {(property.features?.bedrooms || property.features?.bathrooms || property.features?.areaSqFt || property.features?.facing) && (
                  <div className="flex items-stretch overflow-x-auto scrollbar-hide border-t border-slate-200 dark:border-slate-700 pt-5 pb-2 -mb-2 divide-x divide-slate-200 dark:divide-slate-700">
                    {property.features?.bedrooms && (
                      <div className="flex-1 flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 shrink-0 first:pl-0">
                        <FaBed size={18} className="text-[#1D293D] dark:text-slate-300 shrink-0" />
                        <span className="font-extrabold text-[#1D293D] dark:text-white text-[14px] sm:text-[15px] whitespace-nowrap">{property.features.bedrooms}</span>
                      </div>
                    )}
                    {property.features?.bathrooms && (
                      <div className="flex-1 flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 shrink-0">
                        <FaBath size={18} className="text-[#1D293D] dark:text-slate-300 shrink-0" />
                        <span className="font-extrabold text-[#1D293D] dark:text-white text-[14px] sm:text-[15px] whitespace-nowrap">{property.features.bathrooms}</span>
                      </div>
                    )}
                    {property.features?.areaSqFt && (
                      <div className="flex-1 flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 shrink-0">
                        <FiBox size={18} className="text-[#1D293D] dark:text-slate-300 shrink-0" />
                        <span className="font-extrabold text-[#1D293D] dark:text-white text-[14px] sm:text-[15px] whitespace-nowrap">{formatArea(property.features.areaSqFt, property.sizeUnit || 'Sq.ft')}</span>
                      </div>
                    )}
                    {property.features?.facing && (
                      <div className="flex-1 flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 shrink-0 last:pr-0">
                        <FiCompass size={18} className="text-[#1D293D] dark:text-slate-300 shrink-0" />
                        <span className="font-extrabold text-[#1D293D] dark:text-white text-[14px] sm:text-[15px] capitalize whitespace-nowrap">{property.features.facing.replace(/_/g, ' ')}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Price & Call CTA */}
              <div className="bg-[#F6FCF6] dark:bg-[#0E9B00]/10 rounded-[20px] px-6 py-5 flex items-center justify-between shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-none border border-[#0E9B00]/10 dark:border-[#0E9B00]/20">
                <div>
                  <p className="text-[11px] font-bold text-[#626A78] dark:text-slate-400 mb-0.5">Price:</p>
                  <p className="text-[22px] font-extrabold text-[#1D293D] dark:text-white leading-tight">{formatPrice(property.price)}</p>
                </div>
                {user?.role !== 'vendor' && user?.role !== 'admin' && (
                  property.owner?.phone ? (
                    <a href={`tel:${property.owner.phone}`} className="px-8 py-3.5 bg-[#0E9B00] text-white font-bold text-sm rounded-full shadow-[0_4px_14px_rgba(14,155,0,0.25)] hover:bg-[#0c8a00] transition-colors inline-block">
                      Call Owner
                    </a>
                  ) : (
                    <button disabled className="px-8 py-3.5 bg-[#0E9B00] opacity-50 text-white font-bold text-sm rounded-full shadow-[0_4px_14px_rgba(14,155,0,0.25)] cursor-not-allowed">
                      Call Owner
                    </button>
                  )
                )}
              </div>

              {/* Admin Actions */}
              {user?.role === 'admin' && (
                <div className="bg-white dark:bg-slate-900 rounded-[20px] p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800/50/50 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-[#1D293D]">Admin Actions</h3>
                  <div className="flex gap-4">
                    <button className="px-6 py-2.5 bg-[#0E9B00] text-white text-sm font-bold rounded-xl hover:bg-[#0F7715]">
                      Verify Listing
                    </button>
                    <button className="px-6 py-2.5 bg-red-600 text-white text-sm font-bold rounded-xl hover:bg-red-700">
                      Suspend Listing
                    </button>
                  </div>
                </div>
              )}

              {/* Highlights */}
              <div className="space-y-8 py-4">
                {property.address && (
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-[#344186] flex items-center justify-center text-white shrink-0 mt-1 shadow-md">
                      <IoLocationOutline size={22} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#1D293D] mb-2">Prime Location</h3>
                      <p className="text-[#626A78] text-sm leading-relaxed">
                        {[property.address.locality, property.address.city, property.address.state].filter(Boolean).join(', ')}
                      </p>
                    </div>
                  </div>
                )}

                {(property.features?.bedrooms || property.features?.bathrooms) && (
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-[#344186] flex items-center justify-center text-white shrink-0 mt-1 shadow-md">
                      <IoBedOutline size={22} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#1D293D] mb-2">
                        {property.features?.bedrooms ? `Spacious ${property.features.bedrooms}-Room Layout` : 'Spacious Room Layout'}
                      </h3>
                      <p className="text-[#626A78] text-sm leading-relaxed">
                        Thoughtfully designed living spaces with {[property.features?.bedrooms && `${property.features.bedrooms} bedrooms`, property.features?.bathrooms && `${property.features.bathrooms} bathrooms`].filter(Boolean).join(' and ')}.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#344186] flex items-center justify-center text-white shrink-0 mt-1 shadow-md">
                    <IoDiamondOutline size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-[#1D293D] mb-2">Luxury Interior Finish</h3>
                    <p className="text-[#626A78] text-sm leading-relaxed">
                      Premium materials including wood, stone and designer furnishings from world-renowned brands.
                    </p>
                  </div>
                </div>
              </div>

              
               {(property.address || property.features?.bedrooms || property.features?.bathrooms) && <div className="h-px bg-slate-200 dark:bg-slate-700 my-4"></div>}


              {/* Full Description */}
              {property.description && (
                <div>
                  <p className="text-sm text-[#626A78] leading-relaxed whitespace-pre-line mb-4">
                    {property.description}
                  </p>
                </div>
              )}

              {/* AI Insights Panel */}
              {/* <AiInsightsPanel 
                investmentScore={investmentScore}
                growthPrediction={growthPrediction}
                legalAnalysis={legalAnalysis}
                vastuAnalysis={vastuAnalysis}
              /> */}

              {/* Specifications Table */}
              <div className="py-2">
                <h3 className="text-[22px] font-bold text-[#1D293D] dark:text-white mb-4">Specifications</h3>
                <div>
                  {property.features?.bedrooms && (
                    <div className="flex items-center py-4 border-b border-slate-200 dark:border-slate-700">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">Bedrooms</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white">{property.features.bedrooms} BHK</span>
                    </div>
                  )}
                  {property.features?.bathrooms && (
                    <div className="flex items-center py-4 border-b border-slate-200 dark:border-slate-700">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">Bathrooms</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white">{property.features.bathrooms}</span>
                    </div>
                  )}
                  {property.features?.balconies != null && (
                    <div className="flex items-center py-4 border-b border-slate-200 dark:border-slate-700">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">Balconies</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white">{property.features.balconies}</span>
                    </div>
                  )}
                  {property.features?.areaSqFt && (
                    <div className="flex items-center py-4 border-b border-slate-200 dark:border-slate-700">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">Built-up Area</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white">{property.features.areaSqFt?.toLocaleString('en-IN')} Sq.ft</span>
                    </div>
                  )}
                  {property.features?.floor != null && (
                    <div className="flex items-center py-4 border-b border-slate-200 dark:border-slate-700">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">Floor</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white">{property.features.floor}</span>
                    </div>
                  )}
                  {property.features?.totalFloors && (
                    <div className="flex items-center py-4 border-b border-slate-200 dark:border-slate-700">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">Total Floors</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white">{property.features.totalFloors}</span>
                    </div>
                  )}
                  {property.features?.facing && (
                    <div className="flex items-center py-4 border-b border-slate-200 dark:border-slate-700">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">Facing</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white capitalize">{property.features.facing.replace(/_/g, ' ')}</span>
                    </div>
                  )}
                  {property.features?.parking != null && (
                    <div className="flex items-center py-4 border-b border-slate-200 dark:border-slate-700">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">Car Parking</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white">{property.features.parking} Covered</span>
                    </div>
                  )}
                  {property.features?.furnishing && (
                    <div className="flex items-center py-4 border-b border-slate-200 dark:border-slate-700">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">Furnishing</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white capitalize">{property.features.furnishing.replace(/_/g, ' ')}</span>
                    </div>
                  )}
                  {property.features?.age && (
                    <div className="flex items-center py-4 border-b border-slate-200 dark:border-slate-700">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">Property Age</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white capitalize">{property.features.age.replace(/_/g, ' ')}</span>
                    </div>
                  )}
                  {property.features?.possessionStatus && (
                    <div className="flex items-center py-4 border-b border-slate-200 dark:border-slate-700">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">Possession Status</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white capitalize">{property.features.possessionStatus.replace(/_/g, ' ')}</span>
                    </div>
                  )}
                  {property.propertyType && (
                    <div className="flex items-center py-4 border-b border-slate-200 dark:border-slate-700">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">Property Type</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white capitalize">{property.propertyType}</span>
                    </div>
                  )}
                  {property.owner?.role && (
                    <div className="flex items-center py-4 border-b border-slate-200 dark:border-slate-700">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">Listed By</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white capitalize">{property.owner.role}</span>
                    </div>
                  )}
                  {property.reraNumber && (
                    <div className="flex items-center py-4">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">RERA ID</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white">{property.reraNumber}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Location Section */}
              <div className="pt-4">
                <h3 className="text-[15px] font-extrabold text-[#1D293D] mb-4">Location:</h3>
                {property.address && (
                  <p className="text-sm text-[#626A78] leading-relaxed mb-6">
                    {[property.address.street, property.address.locality, property.address.city, property.address.state, property.address.pincode].filter(Boolean).join(', ')}
                  </p>
                )}

                <div className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800/50 p-2 relative">
                  <div className="h-64 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 relative z-0 pointer-events-none">
                    <PropertyMap
                      properties={[{ ...property, coords: property.location?.coordinates ? { lng: property.location.coordinates[0], lat: property.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 } }]}
                      center={property.location?.coordinates ? { lng: property.location.coordinates[0], lat: property.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 }}
                      zoom={16}
                      interactive={false}
                    />
                  </div>

                  <div className="mt-4">
                    <button onClick={() => setShowMapModal(true)} className="w-full py-3.5 bg-[#0E9B00] text-white font-bold text-sm rounded-xl shadow-[0_4px_14px_rgba(14,155,0,0.25)] hover:bg-[#0c8a00] transition-colors flex items-center justify-center gap-2">
                      <FiMap /> Open full map
                    </button>
                  </div>
                </div>
              </div>

              {/* EMI Calculator */}
              {/* {property.listingType !== 'rent' && property.status !== 'in-auction' && (
                <div className="pt-8">
                  <EmiCalculator defaultPropertyPrice={property.price} />
                </div>
              )} */}

              {/* Conditional Bank Details */}
              {property.status === 'in-auction' && property.auctionDetails?.bankName && (
                <div className="bg-white dark:bg-slate-900 rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800/50/50 p-6 md:p-8 mt-8">
                  <h2 className="text-lg font-extrabold text-[#1D293D] mb-6">Bank & Auction Details</h2>
                  <div className="flex flex-col md:flex-row gap-8 items-start justify-between">
                    <div className="flex items-center gap-4 w-full md:w-1/2">
                      <div className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center font-bold text-white text-2xl shadow-sm shrink-0">
                        <BsBank size={24} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-extrabold text-[#1D293D] text-[15px]">{property.auctionDetails.bankName}</h3>
                        {property.auctionDetails.bankBranch && <p className="text-[13px] text-[#626A78] mt-0.5">{property.auctionDetails.bankBranch}</p>}
                        {property.auctionDetails.bankLocation && <p className="text-[13px] text-[#626A78]">{property.auctionDetails.bankLocation}</p>}
                        <button className="mt-3 px-6 py-2 rounded border border-[#0E9B00] text-[#0E9B00] text-xs font-bold hover:bg-[#ECFCE6] transition-colors inline-block">
                          Contact Bank
                        </button>
                      </div>
                    </div>

                    <div className="w-full md:w-1/2 space-y-4 md:border-l border-slate-200 dark:border-slate-800 md:pl-8">
                      {property.auctionDetails.authorizedOfficer && (
                        <div>
                          <p className="text-[11px] font-bold text-[#1D293D] mb-1">Authorized Officer</p>
                          <p className="text-[13px] text-[#626A78]">{property.auctionDetails.authorizedOfficer}</p>
                        </div>
                      )}
                      {(property.auctionDetails.bankPhone || property.auctionDetails.bankEmail) && (
                        <div>
                          <p className="text-[11px] font-bold text-[#1D293D] mb-1">Contact</p>
                          {property.auctionDetails.bankPhone && <p className="text-[13px] text-[#626A78]">{property.auctionDetails.bankPhone}</p>}
                          {property.auctionDetails.bankEmail && <p className="text-[13px] text-[#626A78] mt-0.5">{property.auctionDetails.bankEmail}</p>}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Right Column (Sidebar) */}
            <div className="space-y-6 sticky top-24 self-start">
              {property.status === 'in-auction' ? (
                <>
                  {/* Auction Highlights Card */}
                  <div className="bg-white dark:bg-slate-900 rounded-[20px] shadow-lg border border-slate-100 dark:border-slate-800/50 overflow-hidden">
                    <div className="p-6 md:p-8">
                      <h3 className="text-lg font-extrabold text-[#1D293D] mb-6">Auction Highlights</h3>

                      <div className="grid grid-cols-2 gap-y-6 gap-x-4 mb-8">
                        <div>
                          <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">Reserve Price</p>
                          <p className="text-lg font-extrabold text-[#1D293D]">{formatPrice(property.price)}</p>
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">EMD Amount</p>
                          <p className="text-lg font-extrabold text-[#1D293D]">{formatPrice(property.price * 0.1)}</p>
                        </div>
                        {property.auctionDetails?.auctionDate && (
                          <div>
                            <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">Auction Date</p>
                            <p className="text-sm font-extrabold text-[#1D293D]">
                              {new Date(property.auctionDetails.auctionDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                            </p>
                          </div>
                        )}
                        {property.auctionDetails?.auctionTime && (
                          <div>
                            <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">Auction Time</p>
                            <p className="text-sm font-extrabold text-[#1D293D]">{property.auctionDetails.auctionTime}</p>
                          </div>
                        )}
                      </div>

                      <div className="mt-8 space-y-3">
                        <button className="w-full bg-white dark:bg-slate-900 border border-[#0E9B00] text-[#0E9B00] font-bold rounded-xl py-3.5 flex items-center justify-center gap-2 hover:bg-[#ECFCE6] transition-colors">
                          <FiDownload size={18} /> Download Brochure
                        </button>
                        <button className="w-full bg-[#0E9B00] text-white font-bold rounded-xl py-3.5 hover:bg-[#0F7715] transition-colors shadow-md">
                          Register
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Bidding Information */}
                  {property.auctionDetails && (
                    <div className="bg-white dark:bg-slate-900 rounded-[20px] shadow-sm border border-slate-100 dark:border-slate-800/50/50 p-6 md:p-8 mt-6">
                      <h3 className="text-lg font-extrabold text-[#1D293D] mb-6">Bidding Information</h3>
                      <div className="space-y-4">
                        {property.auctionDetails.bidIncrement && (
                          <div className="flex justify-between items-start">
                            <span className="text-sm font-bold text-[#1D293D]">Bid Increment</span>
                            <span className="text-sm text-[#4B566B]">{formatPrice(property.auctionDetails.bidIncrement)}</span>
                          </div>
                        )}
                        {property.auctionDetails.emdLastDate && (
                          <div className="flex justify-between items-start">
                            <span className="text-sm font-bold text-[#1D293D]">Last Date for EMD</span>
                            <span className="text-sm text-[#4B566B] text-right">
                              {new Date(property.auctionDetails.emdLastDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                              {property.auctionDetails.emdLastTime && <><br />{property.auctionDetails.emdLastTime}</>}
                            </span>
                          </div>
                        )}
                        {property.auctionDetails.inspectionDate && (
                          <div className="flex justify-between items-start">
                            <span className="text-sm font-bold text-[#1D293D]">Inspection Date</span>
                            <span className="text-sm text-[#4B566B] text-right">
                              {new Date(property.auctionDetails.inspectionDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                              {property.auctionDetails.inspectionTime && <><br />{property.auctionDetails.inspectionTime}</>}
                            </span>
                          </div>
                        )}
                        {property.auctionDetails.emdPaymentMode && (
                          <div className="flex justify-between items-start">
                            <span className="text-sm font-bold text-[#1D293D]">EMD Payment Mode</span>
                            <span className="text-sm text-[#4B566B]">{property.auctionDetails.emdPaymentMode}</span>
                          </div>
                        )}
                        {property.auctionDetails.auctionType && (
                          <div className="flex justify-between items-start">
                            <span className="text-sm font-bold text-[#1D293D]">Auction Type</span>
                            <span className="text-sm text-[#4B566B]">{property.auctionDetails.auctionType}</span>
                          </div>
                        )}
                        {property.auctionDetails.bankName && (
                          <div className="flex justify-between items-start">
                            <span className="text-sm font-bold text-[#1D293D]">Authority</span>
                            <span className="text-sm text-[#4B566B]">{property.auctionDetails.bankName}</span>
                          </div>
                        )}
                        {property.auctionDetails.platform && (
                          <div className="flex justify-between items-start">
                            <span className="text-sm font-bold text-[#1D293D]">Auction Platform</span>
                            <span className="text-sm text-[#4B566B]">{property.auctionDetails.platform}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Legal Documents */}
                  {property.auctionDetails?.documents?.length > 0 && (
                    <div className="bg-white dark:bg-slate-900 rounded-[20px] shadow-sm border border-slate-100 dark:border-slate-800/50/50 p-6 md:p-8 mt-6">
                      <h3 className="text-lg font-extrabold text-[#1D293D] mb-6">Legal Documents</h3>
                      <div className="space-y-3">
                        {property.auctionDetails.documents.map((doc, idx) => (
                          <a key={idx} href={doc.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800/50 hover:border-[#ECFCE6] hover:bg-slate-50 dark:bg-slate-800/50 transition-colors cursor-pointer group">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00]">
                                <FiFileText size={18} />
                              </div>
                              <div>
                                <p className="font-bold text-[13px] text-[#1D293D]">{doc.name}</p>
                                {doc.size && <p className="text-[11px] text-[#626A78]">PDF - {doc.size}</p>}
                              </div>
                            </div>
                            <div className="text-[#0E9B00] opacity-70 group-hover:opacity-100 p-2">
                              <FiDownload size={16} />
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* Contact Card */}
                  {user?.role !== 'vendor' && user?.role !== 'admin' && (
                  <div className="bg-white dark:bg-slate-900 rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800/50/50 p-6 md:p-8">
                    <h3 className="text-lg font-extrabold text-[#1D293D] mb-6">Contact us</h3>

                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-14 h-14 bg-slate-800 rounded-full text-white flex items-center justify-center font-bold text-xl overflow-hidden shadow-sm">
                        {property.owner?.profilePicture ? (
                          <img src={property.owner.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                          property.owner?.name?.[0]?.toUpperCase() || 'H'
                        )}
                      </div>
                      <div>
                        {property.owner?.name && <p className="font-bold text-[#1D293D] text-[15px]">{property.owner.name}</p>}
                        {property.owner?.phone && (
                          <div className="flex items-center gap-2 mt-0.5">
                            <p className="text-[13px] text-[#344186] font-bold flex items-center gap-1.5"><FiPhone size={14} className="text-[#344186]" /> {property.owner.phone}</p>
                            <button onClick={() => { navigator.clipboard.writeText(property.owner.phone); toast.success('Phone number copied!'); }} className="text-slate-400 hover:text-[#344186] transition-colors p-1" title="Copy phone number">
                              <FiCopy size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Quick Contact Links */}
                    <div className="mb-4"></div>

                    <form onSubmit={handleContactSubmit} className="space-y-4">
                      <div>
                        <label className="block text-[11px] font-bold text-[#344186] mb-1.5">Name</label>
                        <input
                          type="text"
                          required
                          disabled={property.status !== 'available'}
                          placeholder="Your full name"
                          className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-[#344186] disabled:opacity-60 disabled:bg-slate-50 dark:bg-slate-800/50 shadow-sm"
                          value={contactForm.name}
                          onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#344186] mb-1.5">Email</label>
                        <input
                          type="email"
                          required
                          disabled={property.status !== 'available'}
                          placeholder="Your email"
                          className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-[#344186] disabled:opacity-60 disabled:bg-slate-50 dark:bg-slate-800/50 shadow-sm"
                          value={contactForm.email}
                          onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#344186] mb-1.5">Phone Number</label>
                        <input
                          type="tel"
                          required
                          disabled={property.status !== 'available'}
                          placeholder="Your phone number"
                          className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-[#344186] disabled:opacity-60 disabled:bg-slate-50 dark:bg-slate-800/50 shadow-sm"
                          value={contactForm.phone}
                          onChange={e => setContactForm({ ...contactForm, phone: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-[#344186] mb-1.5">Message</label>
                        <textarea
                          required
                          disabled={property.status !== 'available'}
                          rows={4}
                          placeholder="Your message"
                          className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none focus:border-[#344186] resize-none disabled:opacity-60 disabled:bg-slate-50 dark:bg-slate-800/50 shadow-sm"
                          value={contactForm.message}
                          onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                        ></textarea>
                      </div>
                      <button
                        type="submit"
                        disabled={sending || property.status !== 'available'}
                        className="w-full py-4 bg-white border border-[#0E9B00] text-[#0E9B00] hover:bg-[#ECFCE6] font-bold text-sm rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                      >
                        {property.status === 'sold' || property.status === 'rented' ? 'Not Available' : sending ? 'Sending...' : 'Send Message'}
                      </button>
                    </form>
                  </div>
                  )}

                  {/* Key Amenities Card */}
                  {(!isLand && property.amenities?.length > 0) && (
                    <div className="bg-white dark:bg-slate-900 rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800/50/50 p-6 md:p-8 mt-6">
                      <h3 className="text-lg font-extrabold text-[#1D293D] mb-6">Key Amenities</h3>
                      <ul className="space-y-5">
                        {property.amenities.slice(0, 6).map((amenity, i) => {
                          let Icon = FiCheck;
                          const lower = amenity.toLowerCase();
                          if (lower.includes('car') || lower.includes('parking')) Icon = IoCarOutline;
                          else if (lower.includes('pool')) Icon = MdPool;
                          else if (lower.includes('balcony')) Icon = MdOutlineBalcony;
                          else if (lower.includes('terrace')) Icon = MdOutlineStorefront;

                          return (
                            <li key={i} className="flex items-center gap-4 text-[15px] font-bold text-[#1D293D]">
                              <div className="w-10 h-10 rounded-full bg-[#344186] text-white flex items-center justify-center shadow-sm shrink-0">
                                <Icon size={20} />
                              </div>
                              <span className="capitalize">{amenity}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
        </div>

      {/* Full Screen Map Modal */}
      {showMapModal && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-slate-900/80 p-4 sm:p-8 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 w-full h-full max-w-6xl rounded-2xl overflow-hidden shadow-2xl relative flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-slate-800/50">
              <h3 className="font-bold text-lg">Location Map</h3>
              <button onClick={() => setShowMapModal(false)} className="p-2 hover:bg-slate-100 dark:bg-slate-800 rounded-full transition-colors"><FiX size={24} /></button>
            </div>
            <div className="flex-1 relative z-0">
              <PropertyMap
                properties={[{ ...property, coords: property.location?.coordinates ? { lng: property.location.coordinates[0], lat: property.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 } }]}
                center={property.location?.coordinates ? { lng: property.location.coordinates[0], lat: property.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 }}
                zoom={16}
                interactive={true}
              />
            </div>
          </div>
        </div>
      )}

      {/* You might be interested in */}
      {similarProperties.length > 0 && (
        <section className="bg-white dark:bg-slate-900 py-20 border-t border-slate-100 dark:border-slate-800/50">
          <div className="pl-6 pr-6">
            <h2 className="text-3xl font-bold text-[#344186] text-center mb-12">You might be interested in</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {similarProperties.map((prop) => (
                <PropertyCard key={prop._id} property={{ ...prop, area: prop.area ?? prop.size, approvalLabel: prop.isVerified ? 'RERA' : undefined }} cta="View Property Details" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
