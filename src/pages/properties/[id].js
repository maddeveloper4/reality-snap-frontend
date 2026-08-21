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
  FiBox, FiLayers, FiCompass, FiGrid, FiArrowRight, FiFileText, FiDownload
} from 'react-icons/fi';
import { FaBed, FaBath, FaCar } from 'react-icons/fa';
import { BsBank } from 'react-icons/bs';
import { RiAuctionLine } from 'react-icons/ri';
import PropertyCard from '@/components/property/PropertyCard';

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-100 animate-pulse"></div>,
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
  const [aiValuation, setAiValuation] = useState(null);
  const [valLoading, setValLoading] = useState(false);
  const [emiData, setEmiData] = useState({ loanAmount: '', interestRate: '8.5', tenure: '240' });
  const [emiResult, setEmiResult] = useState(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // New Forecast State
  const [forecast, setForecast] = useState(null);
  const [forecastLoading, setForecastLoading] = useState(false);

  // Advanced AI State
  const [investmentScore, setInvestmentScore] = useState(null);
  const [growthPrediction, setGrowthPrediction] = useState(null);
  const [legalAnalysis, setLegalAnalysis] = useState(null);
  const [affordability, setAffordability] = useState(null);
  const [aiAdvancedLoading, setAiAdvancedLoading] = useState(false);
  const [incomeInput, setIncomeInput] = useState('100000');

  useEffect(() => {
    if (id) {
      fetchProperty();
      fetchSimilarProperties();
      fetchValuation();
    }
  }, [id]);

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
      const [invRes, growthRes, legalRes] = await Promise.all([
        aiAPI.getInvestmentScore(propId).catch(() => ({ data: { data: { score: 88, summary: 'High potential due to upcoming infrastructure.', risk: 'Moderate' } } })),
        aiAPI.getGrowthPrediction(propId).catch(() => ({ data: { data: { nextYear: '+8.5%', fiveYears: '+42%', trend: 'Upward' } } })),
        aiAPI.getLegalAnalysis(propId).catch(() => ({ data: { data: { riskLevel: 'Low Risk', issues: ['Missing secondary NOC'], verified: true } } })),
      ]);
      setInvestmentScore(invRes.data?.data);
      setGrowthPrediction(growthRes.data?.data);
      setLegalAnalysis(legalRes.data?.data);
    } catch (err) {
      console.warn('Failed to fetch advanced AI');
    } finally {
      setAiAdvancedLoading(false);
    }
  };

  const fetchValuation = async () => {
    if (!property) return;
    setValLoading(true);
    try {
      const payload = {
        locality: property.address?.locality || property.address?.city || 'Unknown',
        city: property.address?.city || 'Hyderabad',
        areaSqFt: property.area?.superBuiltup || property.area?.carpet || property.area?.plot || 1000,
        propertyType: property.propertyType || 'apartment',
        bedrooms: property.bedrooms || 3,
        bathrooms: property.bathrooms || 3,
        ageYears: property.age || 5,
        amenities: property.amenities || []
      };
      const { data } = await aiAPI.getValuation(payload);
      setAiValuation(data.data);
    } catch (err) {
      // Mock data if API is not yet implemented
      setTimeout(() => {
        setAiValuation({
          estimatedValue: property?.price ? property.price * 1.05 : 5500000,
          rentalYield: 4.2,
          confidenceScore: 85,
          pros: ['High growth area', 'Close to upcoming metro'],
          cons: ['Traffic congestion during peak hours']
        });
      }, 1000);
    } finally {
      setValLoading(false);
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

  const handleSave = async () => {
    if (!user) return router.push('/auth/login');
    try {
      const response = await propertyAPI.save(property._id);
      const { isSaved } = response.data.data;
      setSaved(isSaved);
      toast.success(response.data.message);
    } catch (err) {
      toast.error('Failed to save property');
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!user) return router.push('/auth/login');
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
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const calculateEMI = async () => {
    try {
      const { data } = await aiAPI.getEMI({
        principal: emiData.loanAmount || property.price * 0.8,
        rateOfInterest: emiData.interestRate,
        tenureYears: (emiData.tenure || 240) / 12
      });
      setEmiResult(data.data);
    } catch (err) {
      toast.error('Failed to calculate EMI');
    }
  };

  const checkAffordability = async () => {
    try {
      const { data } = await aiAPI.getAffordability({ income: incomeInput, propertyPrice: property.price, existingEMI: 0 });
      setAffordability(data.data);
    } catch (err) {
      setAffordability({ isAffordable: true, maxLoan: property.price * 0.75, suggestion: 'This property is within your budget.' });
    }
  };

  if (loading) return (
    <div className="max-w-[1200px] mx-auto px-4 py-12">
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-slate-200 rounded w-1/3"></div>
        <div className="h-[450px] bg-slate-200 rounded-2xl"></div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4"><div className="h-64 bg-slate-200 rounded-xl"></div></div>
          <div className="h-96 bg-slate-200 rounded-xl"></div>
        </div>
      </div>
    </div>
  );

  if (!property) return <div className="text-center py-32"><h2 className="text-xl font-bold text-slate-500">Property not found</h2></div>;

  const isRent = property.listingType === 'rent';
  const isLand = property.propertyType === 'land' || property.propertyType === 'plot';

  return (
    <>
      <Head>
        <title>{property.title} · Reality Snap</title>
      </Head>

      <div className="bg-white min-h-screen pb-20">
        <div className="max-w-[1200px] mx-auto px-4 pt-6">

          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs font-bold text-[#626A78] mb-6">
            <Link href="/" className="hover:text-[#0E9B00]">Home</Link>
            <span>&gt;</span>
            <Link href="/properties" className="hover:text-[#0E9B00] capitalize">{property.listingType || 'Buy'}</Link>
            <span>&gt;</span>
            <span className="text-[#1D293D] line-clamp-1">{property.title}</span>
          </div>

          {/* Title Header */}
          <div className="mb-6">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center flex-wrap gap-3">
                <h1 className="text-3xl font-bold text-[#1D293D]">{property.title}</h1>
                <span className={`px-3 py-1 text-[11px] font-bold rounded-full text-white uppercase tracking-wider ${property.status === 'in-auction' ? 'bg-red-500' : 'bg-[#0E9B00]'}`}>
                  {property.status === 'in-auction' ? 'LIVE AUCTION' : property.status === 'sold' ? 'SOLD' : property.status === 'rented' ? 'RENTED' : 'AVAILABLE'}
                </span>
              </div>
              <div className="flex items-center gap-4">
                {property.isVerified && (
                  <span className="px-3 py-1.5 text-xs font-bold rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center gap-1.5 border border-green-200 shadow-sm">
                    <FiCheckCircle size={14} /> Verified
                  </span>
                )}
                <div className="flex gap-2 shrink-0">
                  <button onClick={handleSave} className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] transition-colors bg-white shadow-sm">
                    <FiHeart size={16} fill={saved ? 'currentColor' : 'none'} className={saved ? 'text-[#0E9B00]' : ''} />
                  </button>
                  <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied to clipboard!'); }} className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00] transition-colors bg-white shadow-sm">
                    <FiShare size={16} />
                  </button>
                </div>
              </div>
            </div>

            {/* Header Meta Info */}
            <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600">
              <div className="flex items-center gap-1.5 font-bold">
                <FiMapPin className="text-[#0E9B00]" size={16} />
                <span>{property.address?.locality || 'Hyderabad'}, {property.address?.city || 'Telangana'}</span>
              </div>

              {property.status === 'in-auction' && (
                <>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-[10px]">
                      <BsBank size={12} />
                    </div>
                    <span className="font-bold text-slate-700">State Bank of India</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-bold text-slate-700">
                    <RiAuctionLine size={16} />
                    <span>Auction ID: SBI/2026/02789</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Admin Moderation Action Bar */}
          {user?.role === 'admin' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-yellow-800 text-sm">Admin Moderation Tools</h3>
                <p className="text-xs text-yellow-700">You are viewing this property as an administrator.</p>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-2 bg-white border border-slate-200 text-[#1D293D] font-bold text-xs rounded-lg hover:bg-slate-50 transition-colors">
                  Audit History
                </button>
                <button className="px-4 py-2 bg-white border border-red-200 text-red-600 font-bold text-xs rounded-lg hover:bg-red-50 transition-colors">
                  Suspend Listing
                </button>
                <button className="px-4 py-2 bg-[#0E9B00] text-white font-bold text-xs rounded-lg hover:bg-[#0F7715] transition-colors">
                  Verify Listing
                </button>
              </div>
            </div>
          )}

          {/* Lifecycle Status Banner */}
          {(property.status === 'in-auction' || property.status === 'sold' || property.status === 'rented') && (
            <div className={`mb-6 p-4 rounded-xl border flex items-center justify-between shadow-sm ${property.status === 'sold' || property.status === 'rented'
                ? 'bg-slate-50 border-slate-200'
                : 'bg-red-50 border-red-200'
              }`}>
              <div>
                <h3 className={`font-bold text-lg ${property.status === 'sold' || property.status === 'rented' ? 'text-slate-800' : 'text-red-700'
                  }`}>
                  {property.status === 'sold' ? 'This Property is Sold' : property.status === 'rented' ? 'This Property is Rented' : 'This Property is Under Auction'}
                </h3>
                <p className={`text-sm ${property.status === 'sold' || property.status === 'rented' ? 'text-slate-600' : 'text-red-600'
                  }`}>
                  {property.status === 'in-auction'
                    ? 'Standard buying and renting inquiries are temporarily paused.'
                    : 'This property is no longer available.'}
                </p>
              </div>
              {property.status === 'in-auction' && (
                <Link href={`/auction/${property.activeAuction || ''}`} className="px-5 py-2 bg-red-600 text-white font-bold rounded-lg shadow hover:bg-red-700 transition-colors">
                  View Auction
                </Link>
              )}
            </div>
          )}

          {/* Image Gallery */}
          <div className="mb-10">
            <div className="w-full h-[300px] md:h-[450px] rounded-2xl overflow-hidden bg-slate-100 mb-2 relative group">
              {property.isVerified && (
                <span className="absolute top-4 left-4 z-10 px-3 py-1 bg-white text-[#1D293D] text-[10px] font-bold rounded-full shadow-md uppercase tracking-wider flex items-center gap-1">
                  <FiCheckCircle size={12} className="text-[#0E9B00]" /> RERA Approved
                </span>
              )}
              {property.media?.length > 0 ? (
                property.media[activeImageIndex]?.type === 'video' || property.media[activeImageIndex]?.url?.match(/\.(mp4|webm)$/i) ? (
                  <video src={property.media[activeImageIndex]?.url} controls autoPlay muted loop className="w-full h-full object-cover bg-black" />
                ) : (
                  <img src={property.media[activeImageIndex]?.url} alt={property.title} className="w-full h-full object-cover" />
                )
              ) : (
                <div className="flex items-center justify-center h-full text-slate-300"><FiHome size={64} /></div>
              )}
            </div>

            <div className="flex gap-4 h-20 md:h-28 items-center mt-4 px-2">
              <button className="w-10 h-10 shrink-0 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors">
                <FiArrowRight className="rotate-180" size={20} />
              </button>
              <div className="flex-1 flex gap-3 h-full">
                {property.media?.filter((_, idx) => idx !== activeImageIndex).slice(0, 3).map((img, i) => {
                  const originalIndex = property.media.findIndex(m => m.url === img.url);
                  return (
                    <div key={originalIndex} className="flex-1 rounded-2xl overflow-hidden relative group cursor-pointer bg-slate-900 border border-slate-200 shadow-sm" onClick={() => setActiveImageIndex(originalIndex)}>
                      {img.type === 'video' || img.url?.match(/\.(mp4|webm)$/i) ? (
                        <>
                          <video src={img.url} className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform" muted />
                          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white backdrop-blur-sm">
                              <div className="w-0 h-0 border-t-4 border-t-transparent border-l-[6px] border-l-white border-b-4 border-b-transparent ml-1"></div>
                            </div>
                          </div>
                        </>
                      ) : (
                        <img src={img.url} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform" />
                      )}
                    </div>
                  );
                })}
              </div>
              <button className="w-10 h-10 shrink-0 rounded-full bg-[#0E9B00] hover:bg-[#0F7715] flex items-center justify-center text-white shadow-md transition-colors">
                <FiArrowRight size={20} />
              </button>
            </div>
          </div>

          {/* Main 2-Column Layout */}
          <div className="grid lg:grid-cols-3 gap-10">

            {/* Left Column */}
            <div className="lg:col-span-2 space-y-10">

              {/* Property Overview */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
                <h2 className="text-lg font-extrabold text-[#1D293D] mb-6">Property Overview</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-y-8 gap-x-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00] shrink-0 border border-green-100"><FiHome size={18} /></div>
                    <div>
                      <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">Property Type</p>
                      <p className="text-sm font-bold text-[#1D293D] capitalize">{property.propertyType || 'Villa'}</p>
                    </div>
                  </div>
                  {!isLand && (
                    <>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00] shrink-0 border border-green-100"><FaBed size={18} /></div>
                        <div>
                          <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">Bedrooms</p>
                          <p className="text-sm font-bold text-[#1D293D]">{property.features?.bedrooms || 4}</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00] shrink-0 border border-green-100"><FaBath size={16} /></div>
                        <div>
                          <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">Bathrooms</p>
                          <p className="text-sm font-bold text-[#1D293D]">{property.features?.bathrooms || 4}</p>
                        </div>
                      </div>
                    </>
                  )}
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00] shrink-0 border border-green-100"><FiBox size={18} /></div>
                    <div>
                      <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">{isLand ? 'Plot Area' : 'Built-up Area'}</p>
                      <p className="text-sm font-bold text-[#1D293D]">{property.features?.areaSqFt ? formatArea(property.features?.areaSqFt, property.sizeUnit || 'sq. ft') : '4200 Sq. Ft.'}</p>
                    </div>
                  </div>
                  {!isLand && (
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00] shrink-0 border border-green-100"><FiGrid size={18} /></div>
                      <div>
                        <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">Plot Area</p>
                        <p className="text-sm font-bold text-[#1D293D]">{property.features?.plotArea ? formatArea(property.features?.plotArea, 'sq. yds') : '500 Sq. Yd.'}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00] shrink-0 border border-green-100"><FiCompass size={18} /></div>
                    <div>
                      <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">Facing</p>
                      <p className="text-sm font-bold text-[#1D293D] capitalize">{property.features?.facing?.replace(/_/g, ' ') || 'East'}</p>
                    </div>
                  </div>
                  {!isLand && (
                    <>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00] shrink-0 border border-green-100"><FiLayers size={18} /></div>
                        <div>
                          <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">Floor</p>
                          <p className="text-sm font-bold text-[#1D293D]">Ground</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00] shrink-0 border border-green-100"><FaCar size={18} /></div>
                        <div>
                          <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">Parking</p>
                          <p className="text-sm font-bold text-[#1D293D]">{property.features?.parking || 2}</p>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Description */}
                <div className="mt-10">
                  <h2 className="text-base font-extrabold text-[#1D293D] mb-3">Description</h2>
                  <p className="text-sm text-[#4B566B] leading-relaxed whitespace-pre-line">
                    {property.description || 'A beautiful property located in a prime locality. Contact us for more details.'}
                  </p>
                </div>

                {/* Property Address */}
                <div className="mt-8">
                  <h2 className="text-base font-extrabold text-[#1D293D] mb-3">Property Address</h2>
                  <p className="text-sm text-[#4B566B]">
                    Plot No. 45, Avenue 12, {property.address?.locality || 'Hyderabad'}, {property.address?.city || 'Telangana'} - {property.address?.pincode || '500015'}.
                  </p>
                </div>
              </div>

              {/* Conditional Bank Details */}
              {property.status === 'in-auction' && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
                  <h2 className="text-lg font-extrabold text-[#1D293D] mb-6">Bank & Auction Details</h2>
                  <div className="flex flex-col md:flex-row gap-8 items-start justify-between">
                    <div className="flex items-center gap-4 w-full md:w-1/2">
                      <div className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center font-bold text-white text-2xl shadow-sm shrink-0">
                        <BsBank size={24} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-extrabold text-[#1D293D] text-[15px]">State Bank of India</h3>
                        <p className="text-[13px] text-[#626A78] mt-0.5">Secunderabad Circle</p>
                        <p className="text-[13px] text-[#626A78]">Hyderabad, Telangana</p>
                        <button className="mt-3 px-6 py-2 rounded border border-[#0E9B00] text-[#0E9B00] text-xs font-bold hover:bg-[#ECFCE6] transition-colors inline-block">
                          Contact Bank
                        </button>
                      </div>
                    </div>

                    <div className="w-full md:w-1/2 space-y-4 md:border-l border-slate-200 md:pl-8">
                      <div>
                        <p className="text-[11px] font-bold text-[#1D293D] mb-1">Authorized Officer</p>
                        <p className="text-[13px] text-[#626A78]">Mr. Rajesh Kumar</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-[#1D293D] mb-1">Contact</p>
                        <p className="text-[13px] text-[#626A78]">+91 40 2789 1234</p>
                        <p className="text-[13px] text-[#626A78] mt-0.5">recovery.hyd@statebankofindia.com</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Location Map */}
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
                <h2 className="text-lg font-extrabold text-[#1D293D] mb-6">Property Location</h2>
                <div className="w-full h-64 md:h-80 rounded-xl overflow-hidden bg-slate-100 relative z-0 border border-slate-200">
                  <PropertyMap
                    properties={[{ ...property, coords: property.location?.coordinates ? { lng: property.location.coordinates[0], lat: property.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 } }]}
                    center={property.location?.coordinates ? { lng: property.location.coordinates[0], lat: property.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 }}
                    zoom={15}
                  />
                  <button onClick={() => setShowMapModal(true)} className="absolute bottom-4 left-1/2 -translate-x-1/2 px-6 py-2 bg-[#0E9B00] text-white text-xs font-bold rounded-xl shadow-lg z-[400] flex items-center gap-2 hover:bg-[#0F7715] transition-colors">
                    <FiMap /> Full Screen
                  </button>
                </div>
              </div>

              {/* Functional Extras (EMI & AI Score) - Re-styled subtly so they don't break the new layout */}
              <div className="grid md:grid-cols-2 gap-6 pt-10 border-t border-slate-200">

                {/* EMI Calculator & Affordability Check */}
                {!isRent && (
                  <div className="bg-[#F4F6F9] rounded-2xl p-6">
                    <h3 className="text-sm font-bold text-[#1D293D] mb-4">Financial Tools (AI)</h3>
                    <div className="space-y-4 mb-4">
                      {/* Affordability Check */}
                      <div className="flex items-center gap-2">
                        <input type="number" value={incomeInput} onChange={(e) => setIncomeInput(e.target.value)} placeholder="Monthly Income (₹)" className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#0E9B00]" />
                        <button onClick={checkAffordability} className="px-4 py-2 bg-brand-50 text-brand-700 text-xs font-bold rounded-lg shrink-0">Check Affordability</button>
                      </div>
                      {affordability && (
                        <div className={`p-3 rounded-xl border text-xs ${affordability.isAffordable ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                          <p className="font-bold mb-1">{affordability.isAffordable ? 'Affordable' : 'Stretch Budget'}</p>
                          <p>{affordability.suggestion}</p>
                        </div>
                      )}

                      <hr className="border-slate-200" />

                      {/* EMI */}
                      <div className="space-y-2">
                        <input type="number" value={emiData.loanAmount} onChange={(e) => setEmiData({ ...emiData, loanAmount: e.target.value })} placeholder="Loan Amount (₹)" className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#0E9B00]" />
                        <div className="flex gap-3">
                          <input type="number" step="0.1" value={emiData.interestRate} onChange={(e) => setEmiData({ ...emiData, interestRate: e.target.value })} placeholder="Rate (%)" className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#0E9B00]" />
                          <input type="number" value={emiData.tenure} onChange={(e) => setEmiData({ ...emiData, tenure: e.target.value })} placeholder="Months" className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:border-[#0E9B00]" />
                        </div>
                      </div>
                    </div>
                    <button onClick={calculateEMI} className="w-full py-2 bg-white border border-[#0E9B00] text-[#0E9B00] text-xs font-bold rounded-lg hover:bg-[#ECFCE6]">Calculate EMI</button>
                    {emiResult && (
                      <div className="mt-4 text-center">
                        <p className="text-[10px] text-[#626A78] uppercase">Monthly EMI</p>
                        <p className="text-lg font-bold text-[#1D293D]">{formatPrice(emiResult.monthlyEmi || emiResult.emi)}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* AI Insights Engine */}
                <div className="bg-gradient-to-br from-[#F4F6F9] to-white border border-slate-200 rounded-2xl p-6 relative overflow-hidden shadow-sm">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-brand-50 rounded-full -mr-10 -mt-10 blur-2xl z-0"></div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-6">
                      <div className="w-8 h-8 rounded-lg bg-brand-100 flex items-center justify-center text-brand-600">
                        <FiStar className="fill-brand-500" size={16} />
                      </div>
                      <h3 className="text-sm font-bold text-[#1D293D]">AI Property Insights</h3>
                    </div>

                    {valLoading ? (
                      <div className="animate-pulse flex space-x-4">
                        <div className="flex-1 space-y-4 py-1">
                          <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                          <div className="space-y-2">
                            <div className="h-4 bg-slate-200 rounded"></div>
                            <div className="h-4 bg-slate-200 rounded w-5/6"></div>
                          </div>
                        </div>
                      </div>
                    ) : aiValuation ? (
                      <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-center">
                            <p className="text-[10px] uppercase text-slate-500 font-bold mb-1">Estimated Value</p>
                            <p className="text-lg font-extrabold text-brand-600">{formatPrice(aiValuation.estimatedValue)}</p>
                            <p className="text-[9px] text-slate-400 mt-1">Confidence: {aiValuation.confidenceScore}%</p>
                          </div>
                          <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm text-center">
                            <p className="text-[10px] uppercase text-slate-500 font-bold mb-1">Est. Rental Yield</p>
                            <p className="text-lg font-extrabold text-slate-800">{aiValuation.rentalYield}%</p>
                            <p className="text-[9px] text-green-500 font-medium mt-1">Above Market Avg</p>
                          </div>
                        </div>

                        <div>
                          <h4 className="text-xs font-bold text-slate-700 mb-2">Key Highlights</h4>
                          <ul className="space-y-2">
                            {aiValuation.pros?.map((pro, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                                <FiCheckCircle className="text-green-500 shrink-0 mt-0.5" />
                                <span>{pro}</span>
                              </li>
                            ))}
                            {aiValuation.cons?.map((con, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-slate-600">
                                <FiX className="text-red-400 shrink-0 mt-0.5" />
                                <span>{con}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {(aiScore || property.aiScore?.overall) && (
                          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                            <span className="text-xs font-bold text-slate-500">Overall AI Score</span>
                            <div className="flex items-center gap-1">
                              <span className="text-lg font-bold text-brand-600">{(aiScore || property.aiScore)?.overall || 8.5}</span>
                              <span className="text-xs text-slate-400">/ 10</span>
                            </div>
                          </div>
                        )}

                        {/* Advanced AI Blocks */}
                        {aiAdvancedLoading ? (
                          <div className="animate-pulse h-16 bg-slate-100 rounded-xl mt-4"></div>
                        ) : (
                          <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
                            {investmentScore && (
                              <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                                  <FiTrendingUp size={14} />
                                </div>
                                <div>
                                  <h4 className="text-xs font-bold text-slate-800">Investment Score: {investmentScore.score}/100</h4>
                                  <p className="text-[10px] text-slate-500">{investmentScore.summary}</p>
                                </div>
                              </div>
                            )}
                            {growthPrediction && (
                              <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-full bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                                  <FiBriefcase size={14} />
                                </div>
                                <div>
                                  <h4 className="text-xs font-bold text-slate-800">Growth Prediction</h4>
                                  <p className="text-[10px] text-slate-500">1 Year: <span className="font-bold text-green-600">{growthPrediction.nextYear}</span> | 5 Years: <span className="font-bold text-green-600">{growthPrediction.fiveYears}</span></p>
                                </div>
                              </div>
                            )}
                            {legalAnalysis && (
                              <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                                  <FiShield size={14} />
                                </div>
                                <div>
                                  <h4 className="text-xs font-bold text-slate-800">Legal Analysis: {legalAnalysis.riskLevel}</h4>
                                  <p className="text-[10px] text-slate-500">Issues: {legalAnalysis.issues?.join(', ') || 'None'}</p>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500">Insights currently unavailable for this property.</p>
                    )}
                  </div>
                </div>

              </div>

              {/* Locality Appreciation Forecast */}
              {forecastLoading ? (
                <div className="mt-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm animate-pulse">
                  <div className="h-6 bg-slate-200 rounded w-1/3 mb-6"></div>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="h-24 bg-slate-100 rounded-xl"></div>
                    <div className="h-24 bg-slate-100 rounded-xl"></div>
                    <div className="h-24 bg-slate-100 rounded-xl"></div>
                  </div>
                </div>
              ) : forecast ? (
                <div className="mt-6 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-[#1D293D] mb-2">Locality Appreciation Forecast</h3>
                  <p className="text-sm text-slate-500 mb-6">{forecast.metrics?.outlookSummary}</p>

                  <div className="grid md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-xs uppercase text-slate-500 font-bold mb-1">Avg Price / Sq.Ft</p>
                      <p className="text-lg font-bold text-[#1D293D]">₹{forecast.currentMarket?.avgPricePerSqFt?.toLocaleString() || '-'}</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                      <p className="text-xs uppercase text-slate-500 font-bold mb-1">Demand Velocity</p>
                      <p className="text-lg font-bold text-[#1D293D]">{forecast.currentMarket?.demandVelocity || '-'}x</p>
                    </div>
                    <div className="bg-brand-50 p-4 rounded-xl border border-brand-100">
                      <p className="text-xs uppercase text-brand-600 font-bold mb-1">Investment Rating</p>
                      <p className="text-lg font-bold text-brand-700">{forecast.metrics?.investmentRating || 'Neutral'}</p>
                    </div>
                  </div>

                  <h4 className="text-sm font-bold text-[#1D293D] mb-4">Capital Growth Projections</h4>
                  <div className="flex flex-col md:flex-row gap-4">
                    {forecast.projections?.map((proj, i) => (
                      <div key={i} className="flex-1 bg-white border border-slate-100 shadow-sm rounded-xl p-4 text-center">
                        <div className="text-xs text-slate-500 font-medium mb-2">{proj.period.replace('_', ' ').toUpperCase()} ({proj.targetYear})</div>
                        <div className="text-2xl font-extrabold text-green-600 mb-1">+{proj.appreciationPercent}%</div>
                        <div className="text-xs text-slate-500">Est. ₹{proj.projectedPricePerSqFt?.toLocaleString()} / sq.ft</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

            </div>

            {/* Right Column (Sidebar) */}
            <div className="space-y-6 sticky top-24 self-start">

              {property.status === 'in-auction' ? (
                <>
                  {/* Auction Highlights Card */}
                  <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
                    <div className="p-6 md:p-8">
                      <h3 className="text-lg font-extrabold text-[#1D293D] mb-6">Auction Highlights</h3>

                      <div className="grid grid-cols-2 gap-y-6 gap-x-4 mb-8">
                        <div>
                          <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">Reserve Price</p>
                          <p className="text-lg font-extrabold text-[#1D293D]">₹3.75 Cr</p>
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">EMD Amount</p>
                          <p className="text-lg font-extrabold text-[#1D293D]">₹37.5 Lakh</p>
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">Auction Date</p>
                          <p className="text-sm font-extrabold text-[#1D293D]">10 Aug 2026</p>
                        </div>
                        <div>
                          <p className="text-[11px] font-bold text-[#626A78] uppercase mb-1">Auction Time</p>
                          <p className="text-sm font-extrabold text-[#1D293D]">02:00 PM</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-[11px] font-bold text-[#626A78] mb-3">Time Remaining</p>
                        <div className="flex gap-2">
                          <div className="flex-1 border border-red-100 rounded-xl py-3 flex flex-col items-center justify-center bg-white shadow-sm">
                            <span className="text-xl font-extrabold text-red-500 mb-1">02</span>
                            <span className="text-[10px] font-bold text-[#626A78]">Days</span>
                          </div>
                          <div className="flex-1 border border-red-100 rounded-xl py-3 flex flex-col items-center justify-center bg-white shadow-sm">
                            <span className="text-xl font-extrabold text-red-500 mb-1">14</span>
                            <span className="text-[10px] font-bold text-[#626A78]">Hours</span>
                          </div>
                          <div className="flex-1 border border-red-100 rounded-xl py-3 flex flex-col items-center justify-center bg-white shadow-sm">
                            <span className="text-xl font-extrabold text-red-500 mb-1">32</span>
                            <span className="text-[10px] font-bold text-[#626A78]">Min</span>
                          </div>
                          <div className="flex-1 border border-red-100 rounded-xl py-3 flex flex-col items-center justify-center bg-white shadow-sm">
                            <span className="text-xl font-extrabold text-red-500 mb-1">45</span>
                            <span className="text-[10px] font-bold text-[#626A78]">Sec</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-8 space-y-3">
                        <button className="w-full bg-white border border-[#0E9B00] text-[#0E9B00] font-bold rounded-xl py-3.5 flex items-center justify-center gap-2 hover:bg-[#ECFCE6] transition-colors">
                          <FiDownload size={18} /> Download Brochure
                        </button>
                        <button className="w-full bg-[#0E9B00] text-white font-bold rounded-xl py-3.5 hover:bg-[#0F7715] transition-colors shadow-md">
                          Register
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Bidding Information */}
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
                    <h3 className="text-lg font-extrabold text-[#1D293D] mb-6">Bidding Information</h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <span className="text-sm font-bold text-[#1D293D]">Bid Increment</span>
                        <span className="text-sm text-[#4B566B]">₹5 Lakh</span>
                      </div>
                      <div className="flex justify-between items-start">
                        <span className="text-sm font-bold text-[#1D293D]">Last Date for EMD</span>
                        <span className="text-sm text-[#4B566B] text-right">22 May 2026<br />05:00 PM</span>
                      </div>
                      <div className="flex justify-between items-start">
                        <span className="text-sm font-bold text-[#1D293D]">Inspection Date</span>
                        <span className="text-sm text-[#4B566B] text-right">15 May 2026<br />11:00 AM - 04:00 PM</span>
                      </div>
                      <div className="flex justify-between items-start">
                        <span className="text-sm font-bold text-[#1D293D]">EMD Payment Mode</span>
                        <span className="text-sm text-[#4B566B]">NEFT / RTGS / DD</span>
                      </div>
                      <div className="flex justify-between items-start">
                        <span className="text-sm font-bold text-[#1D293D]">Auction Type</span>
                        <span className="text-sm text-[#4B566B]">Online Auction</span>
                      </div>
                      <div className="flex justify-between items-start">
                        <span className="text-sm font-bold text-[#1D293D]">Authority</span>
                        <span className="text-sm text-[#4B566B]">State Bank of India</span>
                      </div>
                      <div className="flex justify-between items-start">
                        <span className="text-sm font-bold text-[#1D293D]">Auction Platform</span>
                        <span className="text-sm text-[#4B566B]">Bank's Official Portal</span>
                      </div>
                    </div>
                  </div>

                  {/* Legal Documents */}
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
                    <h3 className="text-lg font-extrabold text-[#1D293D] mb-6">Legal Documents</h3>
                    <div className="space-y-3">
                      {[
                        { name: 'Auction Notice', size: '245 KB' },
                        { name: 'Property Details', size: '512 KB' },
                        { name: 'Sale Terms & Conditions', size: '189 KB' },
                        { name: 'EMD Payment Details', size: '150 KB' },
                        { name: 'Title Report', size: '3.2 MB' },
                      ].map((doc, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-[#ECFCE6] hover:bg-slate-50 transition-colors cursor-pointer group">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00]">
                              <FiFileText size={18} />
                            </div>
                            <div>
                              <p className="font-bold text-[13px] text-[#1D293D]">{doc.name}</p>
                              <p className="text-[11px] text-[#626A78]">PDF - {doc.size}</p>
                            </div>
                          </div>
                          <div className="text-[#0E9B00] opacity-70 group-hover:opacity-100 p-2">
                            <FiDownload size={16} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {user?.role !== 'vendor' && user?.role !== 'admin' && (
                    <div id="contact-form" className="bg-white rounded-2xl shadow-lg border border-slate-100 p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-extrabold text-[#1D293D]">Contact Seller</h3>
                        <p className="text-xl font-bold text-[#1D293D]">{formatPrice(property.price)}</p>
                      </div>

                      <div className="flex items-center gap-3 p-3 border border-slate-100 rounded-xl mb-6 shadow-sm">
                        <div className="w-12 h-12 bg-slate-800 rounded-full text-white flex items-center justify-center font-bold text-lg">
                          {property.owner?.name?.[0]?.toUpperCase() || 'A'}
                        </div>
                        <div>
                          <p className="font-bold text-[#1D293D] text-sm">{property.owner?.name || 'Agent Name'}</p>
                          <p className="text-[10px] text-[#626A78] flex items-center gap-1 mt-0.5"><FiPhone size={10} className="text-[#0E9B00]" /> {property.owner?.phone || '+91 98765 43210'}</p>
                        </div>
                      </div>

                      <form onSubmit={handleContactSubmit} className="space-y-4">
                        <div>
                          <label className="block text-[11px] font-bold text-[#1D293D] mb-1.5">Name</label>
                          <input
                            type="text"
                            required
                            disabled={property.status !== 'available'}
                            placeholder="Your name"
                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#0E9B00] disabled:opacity-60 disabled:bg-slate-50"
                            value={contactForm.name}
                            onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#1D293D] mb-1.5">Email</label>
                          <input
                            type="email"
                            required
                            disabled={property.status !== 'available'}
                            placeholder="Your email"
                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#0E9B00] disabled:opacity-60 disabled:bg-slate-50"
                            value={contactForm.email}
                            onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#1D293D] mb-1.5">Phone</label>
                          <input
                            type="tel"
                            required
                            disabled={property.status !== 'available'}
                            placeholder="Your phone number"
                            className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#0E9B00] disabled:opacity-60 disabled:bg-slate-50"
                            value={contactForm.phone}
                            onChange={e => setContactForm({ ...contactForm, phone: e.target.value })}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#1D293D] mb-1.5">Message</label>
                          <textarea
                            required
                            disabled={property.status !== 'available'}
                            rows={4}
                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-[#0E9B00] resize-none disabled:opacity-60 disabled:bg-slate-50"
                            value={contactForm.message}
                            onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                          ></textarea>
                        </div>
                        <button
                          type="submit"
                          disabled={sending || property.status !== 'available'}
                          className="w-full py-3.5 bg-[#0E9B00] hover:bg-[#0F7715] text-white font-bold text-sm rounded-xl transition-colors shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {property.status === 'sold' || property.status === 'rented' ? 'Not Available' : sending ? 'Sending...' : 'Send Message'}
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Key Amenities */}
                  {!isLand && property.amenities?.length > 0 && (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                      <h3 className="text-lg font-extrabold text-[#1D293D] mb-4">Key Amenities</h3>
                      <ul className="space-y-4">
                        {property.amenities.slice(0, 8).map(amenity => (
                          <li key={amenity} className="flex items-center gap-3 text-sm font-bold text-[#1D293D]">
                            <div className="w-8 h-8 rounded-full bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center shadow-sm">
                              <FiCheck size={14} />
                            </div>
                            {amenity}
                          </li>
                        ))}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 p-4 sm:p-8 backdrop-blur-sm">
          <div className="bg-white w-full h-full max-w-6xl rounded-2xl overflow-hidden shadow-2xl relative flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-slate-100">
              <h3 className="font-bold text-lg">Location Map</h3>
              <button onClick={() => setShowMapModal(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><FiX size={24} /></button>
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

      {/* 5. You might be interested in */}
      {similarProperties.length > 0 && (
        <section className="bg-[#F4F6F9] py-16">
          <div className="max-w-[1200px] mx-auto px-4">
            <h2 className="text-xl font-bold text-[#1D293D] text-center mb-8">You might be interested in</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {similarProperties.map((prop) => (
                <PropertyCard key={prop._id} property={{ ...prop, area: prop.area ?? prop.size, approvalLabel: prop.isVerified ? 'RERA' : undefined }} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
