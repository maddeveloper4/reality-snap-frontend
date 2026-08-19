import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { auctionAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { formatPrice } from '@/utils/cn';
import { 
  FiArrowLeft, FiMapPin, FiCalendar, FiFileText, 
  FiAlertCircle, FiPhone, FiDownload, FiClock, 
  FiInfo, FiHome, FiCheckCircle, FiChevronRight,
  FiChevronLeft, FiMap
} from 'react-icons/fi';
import { FaBed, FaBath, FaVectorSquare, FaCar, FaBuilding, FaCompass } from 'react-icons/fa';

export default function AuctionDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [auction, setAuction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showInquiry, setShowInquiry] = useState(false);
  const [inquiryMsg, setInquiryMsg] = useState('');
  
  const { user } = useAuth();
  const [myRegistration, setMyRegistration] = useState(null);
  const [showEMDModal, setShowEMDModal] = useState(false);
  const [txnId, setTxnId] = useState('');
  const [registrations, setRegistrations] = useState([]);
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => { 
    if (id) fetchAuction(); 
  }, [id, user]);

  useEffect(() => {
    if (!auction?.schedule?.endTime) return;
    
    // Fake future date for countdown demo if none exists
    const targetDate = new Date(auction.schedule.endTime).getTime() > Date.now() 
      ? new Date(auction.schedule.endTime).getTime() 
      : new Date(Date.now() + 86400000 * 2 + 3600000 * 14 + 60000 * 32).getTime(); // 2d 14h 32m

    const interval = setInterval(() => {
      const now = new Date().getTime();
      const distance = targetDate - now;

      if (distance < 0) {
        clearInterval(interval);
      } else {
        setTimeLeft({
          days: Math.floor(distance / (1000 * 60 * 60 * 24)),
          hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
          minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
          seconds: Math.floor((distance % (1000 * 60)) / 1000)
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [auction]);

  const fetchAuction = async () => {
    try {
      const { data } = await auctionAPI.getById(id);
      setAuction(data.data);

      if (user) {
        try {
          const regRes = await auctionAPI.getMyRegistration(id);
          setMyRegistration(regRes.data.data);
        } catch(e) {}
        
        if (user.role === 'admin') {
          try {
            const allRegs = await auctionAPI.getRegistrations(id);
            setRegistrations(allRegs.data?.data || []);
          } catch(e) {}
        }
      }
    } catch (err) { 
      console.error(err); 
      // Fallback dummy data if API fails to show the design
      setAuction({
        title: "4BHK Villa",
        status: "active",
        propertyType: "Villa",
        address: { locality: "Kokapet", city: "Hyderabad", state: "Telangana" },
        auctionId: "SBI/2024/45789",
        images: [
          { url: "/images/banners/hero-banner.png" },
          { url: "/images/banners/hero-banner.png" },
          { url: "/images/banners/hero-banner.png" },
          { url: "/images/banners/hero-banner.png" }
        ],
        bedrooms: 4,
        bathrooms: 4,
        size: { builtUp: 4300, plot: 500 },
        facing: "East",
        floor: "Ground",
        parking: 2,
        description: "Spacious 4 BHK villa located in the prime locality of Kokapet. The property is well-constructed with modern architecture, ample ventilation, and premium quality fittings. Ideal for families looking for luxury living.",
        bankName: "State Bank of India",
        bankAddress: "Secunderabad Circle, Hyderabad, Telangana",
        borrowerName: "Mr. Rajesh Kumar",
        contactPhone: "+91 40 2789 1234",
        contactEmail: "recovery.hyd@statebankofindia.com",
        reservePrice: 37500000,
        emdAmount: 3750000,
        incrementAmount: 500000,
        auctionDate: "2024-08-10",
        auctionType: "Online Auction",
        authority: "State Bank of India",
        platform: "Bank's Official Portal",
        schedule: {
          inspectionDate: "2024-05-19",
          emdDeadline: "2024-05-23",
          startTime: "14:00",
          endTime: "16:00"
        },
        legalDocuments: [
          { name: "Auction Notice", url: "#", size: "2.45 MB" },
          { name: "Property Details", url: "#", size: "3.12 KB" }, // KB in mockup, probably MB
          { name: "Sale Terms & Conditions", url: "#", size: "580 KB" },
          { name: "EMD Payment Details", url: "#", size: "150 KB" },
          { name: "Title Report", url: "#", size: "5.12 MB" }
        ]
      });
    } finally { setLoading(false); }
  };

  const handleRegister = async () => {
    if (!user) {
      toast.error('Please log in to register.');
      return;
    }
    try {
      const res = await auctionAPI.registerForAuction(id, {});
      setMyRegistration(res.data.data);
      toast.success('Successfully registered for auction!');
    } catch (err) {
      toast.error('Failed to register');
    }
  };

  const handleLockEMD = async (e) => {
    e.preventDefault();
    try {
      const res = await auctionAPI.lockEmd(id, { depositTransactionId: txnId });
      setMyRegistration(res.data.registration);
      setShowEMDModal(false);
      setTxnId('');
      toast.success('EMD Locked Successfully!');
      fetchAuction();
    } catch (err) {
      toast.error('Failed to lock EMD');
    }
  };

  const handleSettleEscrow = async (regId, status) => {
    try {
      await auctionAPI.settleEscrow(id, regId, { status, transactionId: `TXN-${Date.now()}` });
      toast.success(`Escrow marked as ${status}`);
      fetchAuction();
    } catch (err) {
      toast.error('Failed to settle escrow');
    }
  };

  const submitInquiry = async () => {
    try {
      await auctionAPI.inquire(id, { message: inquiryMsg });
      setShowInquiry(false);
      setInquiryMsg('');
    } catch (err) { console.error(err); }
  };

  if (loading) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="h-64 bg-slate-200 rounded-xl animate-pulse mb-6"></div>
      <div className="h-8 w-80 bg-slate-200 rounded animate-pulse"></div>
    </div>
  );

  if (!auction) return <div className="text-center py-20"><p className="text-slate-500">Auction not found.</p></div>;

  const images = auction.images && auction.images.length > 0 ? auction.images : [{url: 'https://via.placeholder.com/800x400'}];

  return (
    <div className="bg-[#F4F6F9] min-h-screen pb-12">
      <div className="max-w-[1200px] mx-auto px-4 pt-6">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-4">
          <button onClick={() => router.push('/')} className="hover:text-[#0E9B00]">Home</button>
          <span>&gt;</span>
          <button onClick={() => router.push('/auction')} className="hover:text-[#0E9B00]">Auction</button>
          <span>&gt;</span>
          <span className="text-slate-700">Live & Upcoming Auctions</span>
          <span>&gt;</span>
          <span className="text-slate-700 font-semibold">{auction.title}</span>
        </div>

        {/* Header Block (Blue Dashed) */}
        <div className="bg-white border-[3px] border-dashed border-[#007BFF] p-4 rounded-lg mb-6 relative">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-[#1D293D]">{auction.title}</h1>
              {auction.status === 'active' && (
                <span className="px-3 py-1 text-[10px] font-bold tracking-wider text-white bg-[#FF1F2A] rounded-full uppercase">Live Auction</span>
              )}
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-[#ECFCE6] text-[#0E9B00] border border-[#0E9B00]/20 rounded-full text-xs font-semibold">
              <FiCheckCircle size={14} /> Verified
            </div>
          </div>
          
          <div className="flex items-center gap-6 mt-3 text-sm text-[#4B566B] font-medium">
            <div className="flex items-center gap-1.5">
              <FiMapPin className="text-[#007BFF]" />
              {auction.address?.locality}, {auction.address?.city}, {auction.address?.state}
            </div>
            <div className="flex items-center gap-1.5">
              <FiFileText className="text-[#007BFF]" />
              Auction ID: {auction.auctionId || id.substring(0,8).toUpperCase()}
            </div>
            {auction.bankName && (
              <div className="flex items-center gap-1.5">
                <FiHome className="text-[#007BFF]" />
                {auction.bankName}
              </div>
            )}
          </div>
        </div>

        {/* Media Gallery */}
        <div className="mb-8">
          <div className="w-full h-[450px] rounded-xl overflow-hidden mb-4 shadow-sm">
            <img src={images[0].url} alt={auction.title} className="w-full h-full object-cover" />
          </div>
          
          <div className="flex items-center gap-3">
            <button className="w-8 h-8 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center hover:bg-slate-300">
              <FiChevronLeft size={20} />
            </button>
            <div className="flex-1 flex gap-3 overflow-hidden">
              {images.slice(0, 4).map((img, idx) => (
                <div key={idx} className="h-20 flex-1 rounded-lg overflow-hidden border-2 border-transparent hover:border-[#0E9B00] cursor-pointer transition-all">
                  <img src={img.url} className="w-full h-full object-cover" alt="" />
                </div>
              ))}
            </div>
            <button className="w-8 h-8 rounded-full bg-[#0E9B00] text-white flex items-center justify-center hover:bg-[#0F7715] shadow-md">
              <FiChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Property Overview */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-lg font-bold text-[#1D293D] mb-6">Property Overview</h2>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-4 mb-8">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00]"><FiHome size={18} /></div>
                  <div><p className="text-xs text-[#626A78] mb-0.5">Property Type</p><p className="text-sm font-semibold text-[#1D293D]">{auction.propertyType || 'Villa'}</p></div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00]"><FaBed size={18} /></div>
                  <div><p className="text-xs text-[#626A78] mb-0.5">Bedrooms</p><p className="text-sm font-semibold text-[#1D293D]">{auction.bedrooms || 4}</p></div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00]"><FaBath size={18} /></div>
                  <div><p className="text-xs text-[#626A78] mb-0.5">Bathrooms</p><p className="text-sm font-semibold text-[#1D293D]">{auction.bathrooms || 4}</p></div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00]"><FaVectorSquare size={16} /></div>
                  <div><p className="text-xs text-[#626A78] mb-0.5">Built-up Area</p><p className="text-sm font-semibold text-[#1D293D]">{auction.size?.builtUp || 4300} Sq. Ft.</p></div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00]"><FiMap size={18} /></div>
                  <div><p className="text-xs text-[#626A78] mb-0.5">Plot Area</p><p className="text-sm font-semibold text-[#1D293D]">{auction.size?.plot || 500} Sq. Yd.</p></div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00]"><FaCompass size={18} /></div>
                  <div><p className="text-xs text-[#626A78] mb-0.5">Facing</p><p className="text-sm font-semibold text-[#1D293D]">{auction.facing || 'East'}</p></div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00]"><FaBuilding size={16} /></div>
                  <div><p className="text-xs text-[#626A78] mb-0.5">Floor</p><p className="text-sm font-semibold text-[#1D293D]">{auction.floor || 'Ground'}</p></div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00]"><FaCar size={18} /></div>
                  <div><p className="text-xs text-[#626A78] mb-0.5">Parking</p><p className="text-sm font-semibold text-[#1D293D]">{auction.parking || 2}</p></div>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-sm font-bold text-[#1D293D] mb-2">Description</h3>
                <p className="text-sm text-[#4B566B] leading-relaxed">{auction.description}</p>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#1D293D] mb-2">Property Address</h3>
                <p className="text-sm text-[#4B566B] leading-relaxed">
                  {auction.address?.street && `${auction.address.street}, `}
                  {auction.address?.locality}, {auction.address?.city}, {auction.address?.state} - 500075
                </p>
              </div>
            </div>

            {/* Bank & Auction Details */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-lg font-bold text-[#1D293D] mb-6">Bank & Auction Details</h2>
              <div className="flex flex-col md:flex-row gap-8">
                
                {/* Bank Info */}
                <div className="flex-1">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="w-14 h-14 bg-[#007BFF] rounded-full flex items-center justify-center text-white shrink-0 shadow-sm border-2 border-white ring-2 ring-[#007BFF]/20">
                      {/* Fake SBI Logo */}
                      <div className="w-6 h-6 border-[3px] border-white rounded-full flex items-center justify-center relative bg-[#007BFF]">
                         <div className="w-1 h-3 bg-white absolute -bottom-1"></div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold text-[#1D293D]">{auction.bankName}</h4>
                      <p className="text-xs text-[#626A78] mt-1 leading-snug">{auction.bankAddress}</p>
                    </div>
                  </div>
                  <button className="w-48 py-2.5 border-2 border-[#0E9B00] text-[#0E9B00] font-bold text-sm rounded-lg hover:bg-[#0E9B00] hover:text-white transition-colors">
                    Contact Bank
                  </button>
                </div>

                {/* Authorized Officer */}
                <div className="flex-1 space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-[#1D293D] mb-0.5">Authorized Officer</p>
                    <p className="text-sm text-[#626A78]">{auction.borrowerName}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#1D293D] mb-0.5">Contact</p>
                    <p className="text-sm text-[#626A78]">{auction.contactPhone}</p>
                    <p className="text-sm text-[#626A78]">{auction.contactEmail}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Map Placeholder */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-lg font-bold text-[#1D293D] mb-4">Property Location</h2>
              <div className="w-full h-[250px] bg-slate-200 rounded-lg overflow-hidden relative">
                <img src="/images/properties/map-placeholder.png" alt="Map" className="w-full h-full object-cover opacity-80" onError={(e) => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
                <div className="absolute inset-0 items-center justify-center bg-slate-100 text-slate-400 font-medium hidden">Map View (Integrate Google/OSM)</div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#FF1F2A]">
                  <FiMapPin size={32} className="fill-[#FF1F2A] text-white" />
                </div>
              </div>
            </div>

            {/* Admin EMD Settlements */}
            {user?.role === 'admin' && registrations.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                <h2 className="text-lg font-bold text-[#1D293D] mb-4">EMD Registrations (Admin)</h2>
                <div className="space-y-4">
                  {registrations.map(reg => (
                    <div key={reg._id} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-lg">
                      <div>
                        <p className="text-sm font-bold text-[#1D293D]">{reg.user?.name || 'User'}</p>
                        <p className="text-xs text-[#626A78] capitalize mt-0.5">Status: {reg.status.replace(/_/g, ' ')}</p>
                      </div>
                      {reg.status === 'emd_locked' && (
                        <div className="flex gap-2">
                          <button onClick={() => handleSettleEscrow(reg._id, 'escrow_captured')} className="px-3 py-1.5 bg-[#0E9B00] text-white text-xs font-bold rounded hover:bg-[#0F7715]">Capture</button>
                          <button onClick={() => handleSettleEscrow(reg._id, 'escrow_refunded')} className="px-3 py-1.5 bg-slate-600 text-white text-xs font-bold rounded hover:bg-slate-700">Refund</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

          {/* Right Column */}
          <div className="space-y-6">
            
            {/* Auction Highlights */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-lg font-bold text-[#1D293D] mb-6">Auction Highlights</h2>
              
              <div className="flex justify-between mb-5">
                <div>
                  <p className="text-xs text-[#626A78] mb-1">Reserve Price</p>
                  <p className="text-xl font-bold text-[#1D293D]">{formatPrice(auction.reservePrice)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#626A78] mb-1">EMD Amount</p>
                  <p className="text-xl font-bold text-[#1D293D]">{formatPrice(auction.emdAmount)}</p>
                </div>
              </div>

              <div className="flex justify-between mb-6">
                <div>
                  <p className="text-xs text-[#626A78] mb-1">Auction Date</p>
                  <p className="text-sm font-bold text-[#1D293D]">
                    {new Date(auction.auctionDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#626A78] mb-1">Auction Time</p>
                  <p className="text-sm font-bold text-[#1D293D]">
                    {auction.schedule?.startTime ? `${auction.schedule.startTime} PM` : '02:00 PM'}
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-xs text-[#626A78] mb-2">Time Remaining</p>
                <div className="flex gap-3 justify-center">
                  <div className="flex flex-col items-center justify-center w-14 h-16 rounded-lg border border-[#FF1F2A]/20 bg-[#FF1F2A]/5">
                    <span className="text-xl font-bold text-[#FF1F2A]">{String(timeLeft.days).padStart(2, '0')}</span>
                    <span className="text-[10px] text-[#4B566B] font-medium">Days</span>
                  </div>
                  <div className="flex flex-col items-center justify-center w-14 h-16 rounded-lg border border-[#FF1F2A]/20 bg-[#FF1F2A]/5">
                    <span className="text-xl font-bold text-[#FF1F2A]">{String(timeLeft.hours).padStart(2, '0')}</span>
                    <span className="text-[10px] text-[#4B566B] font-medium">Hours</span>
                  </div>
                  <div className="flex flex-col items-center justify-center w-14 h-16 rounded-lg border border-[#FF1F2A]/20 bg-[#FF1F2A]/5">
                    <span className="text-xl font-bold text-[#FF1F2A]">{String(timeLeft.minutes).padStart(2, '0')}</span>
                    <span className="text-[10px] text-[#4B566B] font-medium">Min</span>
                  </div>
                  <div className="flex flex-col items-center justify-center w-14 h-16 rounded-lg border border-[#FF1F2A]/20 bg-[#FF1F2A]/5">
                    <span className="text-xl font-bold text-[#FF1F2A]">{String(timeLeft.seconds).padStart(2, '0')}</span>
                    <span className="text-[10px] text-[#4B566B] font-medium">Sec</span>
                  </div>
                </div>
              </div>

              <button className="w-full flex items-center justify-center gap-2 py-3 bg-white border border-[#0E9B00] text-[#0E9B00] rounded-lg text-sm font-semibold mb-3 hover:bg-[#ECFCE6] transition-colors">
                <FiDownload /> Download Brochure
              </button>

              {!myRegistration ? (
                <button onClick={handleRegister} className="w-full py-3 bg-[#0E9B00] text-white rounded-lg text-sm font-semibold hover:bg-[#0F7715] shadow-md transition-colors">
                  Initiate EMD Registration
                </button>
              ) : myRegistration.status === 'registered' || myRegistration.status === 'pending_emd' ? (
                <button onClick={() => setShowEMDModal(true)} className="w-full py-3 bg-[#FF9800] text-white rounded-lg text-sm font-semibold hover:bg-[#F57C00] shadow-md transition-colors">
                  Lock EMD Deposit
                </button>
              ) : myRegistration.status === 'emd_locked' ? (
                <div className="w-full py-3 bg-[#ECFCE6] text-[#0E9B00] border border-[#0E9B00]/20 rounded-lg text-sm font-bold text-center">
                  EMD Locked - Eligible to Bid
                </div>
              ) : (
                <div className="w-full py-3 bg-slate-100 text-slate-600 border border-slate-200 rounded-lg text-sm font-bold text-center capitalize">
                  Status: {myRegistration.status?.replace(/_/g, ' ')}
                </div>
              )}
            </div>

            {/* Bidding Information */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h2 className="text-lg font-bold text-[#1D293D] mb-5">Bidding Information</h2>
              <ul className="space-y-4">
                <li className="flex justify-between items-start text-sm">
                  <span className="text-[#1D293D] font-semibold w-2/5">Bid Increment</span>
                  <span className="text-[#626A78] w-3/5">{formatPrice(auction.incrementAmount)}</span>
                </li>
                <li className="flex justify-between items-start text-sm">
                  <span className="text-[#1D293D] font-semibold w-2/5">Last Date for EMD</span>
                  <span className="text-[#626A78] w-3/5">{new Date(auction.schedule?.emdDeadline).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} (05:00 PM)</span>
                </li>
                <li className="flex justify-between items-start text-sm">
                  <span className="text-[#1D293D] font-semibold w-2/5">Inspection Date</span>
                  <span className="text-[#626A78] w-3/5">{new Date(auction.schedule?.inspectionDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })} (11:00 AM - 04:00 PM)</span>
                </li>
                <li className="flex justify-between items-start text-sm">
                  <span className="text-[#1D293D] font-semibold w-2/5">EMD Payment Mode</span>
                  <span className="text-[#626A78] w-3/5">NEFT / RTGS / DD</span>
                </li>
                <li className="flex justify-between items-start text-sm">
                  <span className="text-[#1D293D] font-semibold w-2/5">Auction Type</span>
                  <span className="text-[#626A78] w-3/5">{auction.auctionType}</span>
                </li>
                <li className="flex justify-between items-start text-sm">
                  <span className="text-[#1D293D] font-semibold w-2/5">Authority</span>
                  <span className="text-[#626A78] w-3/5">{auction.authority}</span>
                </li>
                <li className="flex justify-between items-start text-sm">
                  <span className="text-[#1D293D] font-semibold w-2/5">Auction Platform</span>
                  <span className="text-[#626A78] w-3/5">{auction.platform}</span>
                </li>
              </ul>
            </div>

            {/* Legal Documents */}
            {auction.legalDocuments?.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
                <h2 className="text-lg font-bold text-[#1D293D] mb-5">Legal Documents</h2>
                <div className="space-y-3">
                  {auction.legalDocuments.map((doc, i) => (
                    <a key={i} href={doc.url} className="flex items-center justify-between group p-3 hover:bg-[#F4F6F9] rounded-lg transition-colors border border-transparent hover:border-slate-200">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-[#ECFCE6] text-[#0E9B00] flex items-center justify-center shrink-0">
                          <FiFileText size={16} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#1D293D] group-hover:text-[#0E9B00] transition-colors">{doc.name}</p>
                          <p className="text-xs text-[#626A78]">PDF • {doc.size}</p>
                        </div>
                      </div>
                      <FiDownload size={18} className="text-[#0E9B00]" />
                    </a>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Register/Inquiry Modal */}
      {showInquiry && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowInquiry(false)}>
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl transform transition-all" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[#0E9B00]/10 rounded-full flex items-center justify-center text-[#0E9B00]">
                <FiInfo size={20} />
              </div>
              <h3 className="text-xl font-bold text-[#1D293D]">Auction Registration</h3>
            </div>
            <p className="text-sm text-[#4B566B] mb-4">Please submit your details and inquiry to begin the registration process for the <strong>{auction.title}</strong> auction.</p>
            <textarea 
              value={inquiryMsg} 
              onChange={(e) => setInquiryMsg(e.target.value)} 
              placeholder="Your message or questions about this auction..." 
              rows={4} 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00] resize-none" 
            />
            <div className="flex gap-4 mt-6">
              <button onClick={() => setShowInquiry(false)} className="flex-1 py-3 bg-slate-100 text-[#4B566B] rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors">Cancel</button>
              <button onClick={submitInquiry} className="flex-1 py-3 bg-[#0E9B00] text-white rounded-xl text-sm font-bold hover:bg-[#0F7715] shadow-md transition-colors">Submit</button>
            </div>
          </div>
        </div>
      )}

      {/* EMD Modal */}
      {showEMDModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowEMDModal(false)}>
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl transform transition-all" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-[#FF9800]/10 rounded-full flex items-center justify-center text-[#FF9800]">
                <FiAlertCircle size={20} />
              </div>
              <h3 className="text-xl font-bold text-[#1D293D]">Lock EMD Deposit</h3>
            </div>
            <p className="text-sm text-[#4B566B] mb-4">Enter a transaction ID to simulate locking your earnest money deposit of <strong>{formatPrice(auction.emdAmount)}</strong>.</p>
            <form onSubmit={handleLockEMD}>
              <input 
                type="text" required
                value={txnId} 
                onChange={(e) => setTxnId(e.target.value)} 
                placeholder="e.g. TXN9876543210" 
                className="w-full px-4 py-3 mb-6 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E9B00] focus:ring-1 focus:ring-[#0E9B00]" 
              />
              <div className="flex gap-4 mt-2">
                <button type="button" onClick={() => setShowEMDModal(false)} className="flex-1 py-3 bg-slate-100 text-[#4B566B] rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-[#FF9800] text-white rounded-xl text-sm font-bold hover:bg-[#F57C00] shadow-md transition-colors">Lock Funds</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
