import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { auctionAPI } from '@/services/api';
import AuctionTimer from '@/components/auction/AuctionTimer';
import { formatPrice } from '@/utils/cn';
import { FiMapPin, FiDownload, FiCheckCircle, FiFileText, FiX, FiChevronLeft, FiChevronRight, FiTrendingUp, FiHeart, FiBookOpen, FiSearch, FiArrowLeft } from 'react-icons/fi';
import { MdGavel, MdLocationOn } from 'react-icons/md';
import { FaUniversity } from 'react-icons/fa';
import { TbHome, TbBed, TbBath, TbStack2, TbArrowsLeftRight, TbElevator, TbCar } from 'react-icons/tb';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';


import ImageWithFallback from '@/components/common/ImageWithFallback';

const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-100 dark:bg-slate-800 animate-pulse"></div>,
});

export default function AuctionDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [auction, setAuction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showRegModal, setShowRegModal] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [registration, setRegistration] = useState(null);
  const [emdStatus, setEmdStatus] = useState('pending');
  const [showEmdModal, setShowEmdModal] = useState(false);
  const [emdLoading, setEmdLoading] = useState(false);
  const [showEscrowModal, setShowEscrowModal] = useState(false);
  const [escrowLoading, setEscrowLoading] = useState(false);
  const [showBidModal, setShowBidModal] = useState(false);
  const [bidAmount, setBidAmount] = useState('');
  const [bidLoading, setBidLoading] = useState(false);

  // Document Viewer State
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const thumbnailContainerRef = React.useRef(null);

  const scrollToThumbnail = (index) => {
    if (thumbnailContainerRef.current) {
      const child = thumbnailContainerRef.current.children[index];
      if (child) {
        child.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  };

  // Buy Ability Calculator State
  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [loanTenureYears, setLoanTenureYears] = useState(20);

  useEffect(() => {
    if (!id) return;

    const fetchAuction = async () => {
      try {
        setLoading(true);
        const res = await auctionAPI.getById(id);
        setAuction(res.data?.data || null);
      } catch (err) {
        console.error("Error fetching auction:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAuction();
  }, [id]);

  useEffect(() => {
    if (!id || !user) return;
    const fetchRegistration = async () => {
      try {
        const regRes = await auctionAPI.getMyRegistration(id);
        setIsRegistered(regRes.data?.data?.isRegistered || false);
        setRegistration(regRes.data?.data?.registration || null);
        setEmdStatus(regRes.data?.data?.registration?.emdStatus || 'pending');
      } catch (err) {
        console.error("Error fetching registration:", err);
      }
    };
    fetchRegistration();
  }, [id, user]);

  const handleRegister = async () => {
    if (!user) {
      toast.error('Please login to register for auctions');
      router.push('/auth/login');
      return;
    }

    setRegLoading(true);
    try {
      await auctionAPI.register(auction._id, {});
      toast.success('Successfully registered for auction! Please pay your EMD.');
      setIsRegistered(true);
      setShowRegModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to register');
    } finally {
      setRegLoading(false);
    }
  };

  const handleLockEmd = async () => {
    if (!user) return;
    setEmdLoading(true);
    try {
      const res = await loadRazorpay();
      if (!res) {
        toast.error('Razorpay SDK failed to load.');
        setEmdLoading(false);
        return;
      }

      const emdAmount = auction.emdAmount || (auction.reservePrice * 0.1) || (auction.startingBid * 0.1) || 500000;

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY,
        amount: Math.round(emdAmount * 100),
        currency: 'INR',
        name: 'Reality Snap',
        description: `EMD for Auction ${auction.auctionId || auction._id}`,
        handler: async function (response) {
          try {
            toast.loading('Verifying payment...', { id: 'emd-payment' });
            await auctionAPI.lockEmd(auction._id, {
              depositAmount: emdAmount,
              depositTransactionId: response.razorpay_payment_id
            });
            toast.success('EMD Paid successfully! You are now eligible to bid.', { id: 'emd-payment' });
            setEmdStatus('locked');
            setShowEmdModal(false);
          } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to process EMD payment', { id: 'emd-payment' });
          }
        },
        prefill: {
          name: user.name || '',
          email: user.email || '',
          contact: user.phone || ''
        },
        theme: { color: '#f59e0b' }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        toast.error(`Payment failed: ${response.error.description}`);
      });
      paymentObject.open();
    } catch (err) {
      console.error(err);
      toast.error('Failed to initiate EMD payment.');
    } finally {
      setEmdLoading(false);
    }
  };

  const handleSettleEscrow = async () => {
    if (!user || !registration) return;
    setEscrowLoading(true);
    try {
      const res = await loadRazorpay();
      if (!res) {
        toast.error('Razorpay SDK failed to load.');
        setEscrowLoading(false);
        return;
      }

      const emdAmount = auction.emdAmount || (auction.reservePrice * 0.1) || (auction.startingBid * 0.1) || 500000;
      const winningBid = auction.winningBid?.amount || auction.currentHighestBid;
      const remainingBalance = winningBid - emdAmount;

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY,
        amount: Math.round(remainingBalance * 100),
        currency: 'INR',
        name: 'Reality Snap',
        description: `Escrow Settlement for Auction ${auction.auctionId || auction._id}`,
        handler: async function (response) {
          try {
            toast.loading('Processing escrow settlement...', { id: 'escrow-payment' });
            await auctionAPI.settleEscrow(auction._id, registration._id, { decision: 'release', refundTransactionId: response.razorpay_payment_id });
            toast.success('Escrow settled successfully!', { id: 'escrow-payment' });
            setShowEscrowModal(false);
            const regRes = await auctionAPI.getMyRegistration(id);
            setRegistration(regRes.data?.data?.registration || null);
          } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to settle escrow', { id: 'escrow-payment' });
          }
        },
        prefill: {
          name: user.name || '',
          email: user.email || '',
          contact: user.phone || ''
        },
        theme: { color: '#9333ea' }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        toast.error(`Payment failed: ${response.error.description}`);
      });
      paymentObject.open();
    } catch (err) {
      console.error(err);
      toast.error('Failed to initiate escrow settlement.');
    } finally {
      setEscrowLoading(false);
    }
  };

  const handlePlaceBid = async () => {
    if (!user) {
      toast.error('Please login to place a bid');
      router.push('/auth/login');
      return;
    }

    setBidLoading(true);
    try {
      await auctionAPI.placeBid(auction._id, { bidAmount: Number(bidAmount) });
      toast.success('Bid placed successfully!');
      setShowBidModal(false);
      setBidAmount('');
      // Reload auction data to show updated bid
      const res = await auctionAPI.getById(id);
      setAuction(res.data?.data || null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place bid');
    } finally {
      setBidLoading(false);
    }
  };

  const handleDownloadBrochure = async () => {
    try {
      const toastId = toast.loading('Downloading brochure...');
      const response = await auctionAPI.downloadBrochure(id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `auction-brochure-${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      toast.success('Downloaded!', { id: toastId });
    } catch (err) {
      toast.error('Brochure not available');
    }
  };


  if (loading) return <div className="min-h-screen pt-32 flex items-center justify-center text-slate-500 dark:text-slate-400 font-bold text-xl">Loading auction details...</div>;
  if (!auction) return <div className="min-h-screen pt-32 flex items-center justify-center text-red-500 font-bold text-xl">Auction not found!</div>;

  const title = auction.property?.title || 'Auction Property';
  const location = `${auction.property?.address?.locality || ''}, ${auction.property?.address?.city || ''}`;
  const bank = auction.bankDetails?.name || 'Bank/Institution';
  const auctionDate = auction.startTime ? new Date(auction.startTime).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'TBD';
  const auctionTime = auction.startTime ? new Date(auction.startTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'TBD';
  let images = auction.property?.media || auction.property?.images || auction.images || [];
  // Ensure images are always objects with a 'url' property
  images = images.map(img => typeof img === 'string' ? { url: img } : img);
  const mainImage = images[selectedImageIndex]?.url || images[0]?.url;

  return (
    <div className="bg-white min-h-screen pb-20 relative flex flex-col items-center">
      <Head>
        <title>{title} | Reality Snap Auctions</title>
      </Head>

      {/* Left Sidebar */}
      <div className="hidden lg:flex flex-col items-center py-8 gap-8 w-20 bg-white h-screen fixed left-0 top-[64px] z-10">
        <div className="flex flex-col items-center gap-1 cursor-pointer group">
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-[#4B566B] group-hover:bg-slate-50 transition-colors border-2 border-transparent">
            <FiSearch size={24} />
          </div>
          <span className="text-[12px] font-medium text-[#4B566B]">Search</span>
        </div>
        <div className="flex flex-col items-center gap-1 cursor-pointer">
          <div className="w-12 h-12 rounded-full flex items-center justify-center bg-[#EAFFE3] text-[#0E9B00]">
            <FiTrendingUp size={24} />
          </div>
          <span className="text-[12px] font-semibold text-[#0E9B00]">Auction</span>
        </div>
        <div className="flex flex-col items-center gap-1 cursor-pointer group">
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-[#4B566B] group-hover:bg-slate-50 transition-colors">
            <FiHeart size={24} />
          </div>
          <span className="text-[12px] font-medium text-[#4B566B]">Favorites</span>
        </div>
        <div className="flex flex-col items-center gap-1 cursor-pointer group">
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-[#4B566B] group-hover:bg-slate-50 transition-colors">
            <FiMapPin size={24} />
          </div>
          <span className="text-[12px] font-medium text-[#4B566B]">Maps</span>
        </div>
        <div className="flex flex-col items-center gap-1 cursor-pointer group">
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-[#4B566B] group-hover:bg-slate-50 transition-colors">
            <FiBookOpen size={24} />
          </div>
          <span className="text-[12px] font-medium text-[#4B566B]">Magazine</span>
        </div>
      </div>

      <div className="w-full lg:pl-8 lg:pr-[80px] px-4 pt-6 pb-12">
        {/* Breadcrumb & Header */}
        <div className="flex flex-col gap-3 w-full">
          <div className="text-[17px] font-semibold text-[#091638] flex items-center gap-2 mb-1">
            <button onClick={() => router.back()} className="flex items-center justify-center text-[#091638] cursor-pointer hover:opacity-80">
              <FiArrowLeft size={18} />
            </button>
            <div className="flex items-center gap-1">
              <Link href="/" className="hover:underline">Home</Link>
              <span>&gt;</span>
              <Link href="/auction" className="hover:underline">Auction</Link>
              <span>&gt;</span>
              <Link href="/auction/search?status=upcoming" className="hover:underline">Live & Upcoming Auctions</Link>
              <span>&gt;</span>
              <span>{title}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <h1 className="text-[40px] font-semibold text-[#000000] leading-tight">{title}</h1>
                {(() => {
                  const s = auction.status;
                  const config = {
                    active:    { label: 'Live Auction', bg: '#FF1F2A' },
                    live:      { label: 'Live Auction', bg: '#FF1F2A' },
                    upcoming:  { label: 'Upcoming',     bg: '#FF6B00' },
                    completed: { label: 'Completed',    bg: '#6B7280' },
                    cancelled: { label: 'Cancelled',    bg: '#4B5563' },
                  };
                  const c = config[s] || { label: s || 'Upcoming', bg: '#FF6B00' };
                  return (
                    <span className="px-4 py-1.5 rounded-[28px] text-[16px] font-semibold text-white uppercase tracking-wide" style={{ backgroundColor: c.bg }}>
                      {c.label}
                    </span>
                  );
                })()}
              </div>
              <div className="hidden md:flex items-center gap-2 px-4 py-1.5 bg-[#ECFCE6] rounded-[28px]">
                <FiCheckCircle size={20} className="text-[#0E9B00]" />
                <span className="text-[16px] font-medium text-[#222222]">Verified</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[20px] font-semibold text-[#222222]">
              <MdLocationOn size={24} className="text-[#0E9B00]" /> {location}
            </div>

            <div className="flex items-center gap-6 mt-1">
              <div className="flex items-center gap-2">
                <FaUniversity size={20} className="text-[#00AEEF]" />
                <span className="text-[16px] font-semibold text-[#222222]">{bank}</span>
              </div>
              {(auction.auctionId || auction._id) && (
                <div className="flex items-center gap-2">
                  <MdGavel size={20} className="text-[#222222]" />
                  <span className="text-[16px] font-semibold text-[#222222]">Auction ID: {auction.auctionId || auction._id}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main Image (Full Width) */}
        <div className="w-full mt-6">
          <div className="h-[340px] md:h-[600px] w-full bg-slate-100 relative rounded-[16px] overflow-hidden shadow-sm group">
            <ImageWithFallback src={mainImage} alt={title} className="w-full h-full object-cover" />
          </div>
        </div>

        {/* Main Content Split */}
        <div className="flex flex-col lg:flex-row gap-6 mt-6 relative w-full">

          {/* Left Column: Images & Overview */}
          <div className="flex-1 flex flex-col gap-6 min-w-0">

            {/* Thumbnails row with arrows */}
            {images.length > 1 && (
              <div className="flex items-center gap-3 w-full justify-between">
                <div 
                  onClick={() => {
                    const newIndex = selectedImageIndex > 0 ? selectedImageIndex - 1 : Math.max(0, images.length - 1);
                    setSelectedImageIndex(newIndex);
                    scrollToThumbnail(newIndex);
                  }} 
                  className="w-[56px] h-[56px] shrink-0 bg-[#E1E1EC] rounded-full flex items-center justify-center cursor-pointer shadow-sm hover:bg-[#d5d5e5] transition-colors"
                >
                  <FiChevronLeft size={24} className="text-[#4B566B]" />
                </div>

                <div ref={thumbnailContainerRef} className="flex gap-3 overflow-hidden w-full justify-start snap-x scroll-smooth">
                  {images.map((img, i) => (
                    <div 
                      key={i} 
                      className={`w-[120px] md:w-[205px] shrink-0 h-[60px] md:h-[84px] rounded-[12px] overflow-hidden border-2 cursor-pointer shadow-sm transition-all snap-center ${selectedImageIndex === i ? 'border-[#0E9B00]' : 'border-transparent opacity-80 hover:opacity-100'}`} 
                      onClick={() => {
                        setSelectedImageIndex(i);
                        scrollToThumbnail(i);
                      }}
                    >
                      <ImageWithFallback src={img.url} alt={`thumbnail-${i}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>

                <div 
                  onClick={() => {
                    const newIndex = selectedImageIndex < images.length - 1 ? selectedImageIndex + 1 : 0;
                    setSelectedImageIndex(newIndex);
                    scrollToThumbnail(newIndex);
                  }} 
                  className="w-[56px] h-[56px] shrink-0 bg-[#0E9B00] rounded-full flex items-center justify-center cursor-pointer shadow-sm hover:bg-green-700 transition-colors"
                >
                  <FiChevronRight size={24} className="text-white" />
                </div>
              </div>
            )}

            {/* Property Overview */}
            <div className="bg-white rounded-[16px] p-6 pb-5 shadow-[0px_8px_24px_rgba(149,157,165,0.2)]">
              <h2 className="text-[24px] font-semibold text-[#000000] mb-5">Property Overview</h2>

              <div className="flex flex-col gap-6 pb-6 border-b border-[#E5E5E5]">
                {/* Top Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-3">
                  <div className="flex items-center gap-3">
                    <div className="w-[48px] h-[48px] rounded-full bg-[#EAFFE3] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <TbHome size={24} strokeWidth={1.5} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[14px] font-medium text-[#666666]">Property Type</span>
                      <span className="font-semibold text-[15px] text-[#222222]">{auction.property?.propertyType || 'Villa'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-[48px] h-[48px] rounded-full bg-[#EAFFE3] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <TbBed size={24} strokeWidth={1.5} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[14px] font-medium text-[#666666]">Bedrooms</span>
                      <span className="font-semibold text-[15px] text-[#222222]">{auction.property?.bedrooms || '4'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-[48px] h-[48px] rounded-full bg-[#EAFFE3] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <TbBath size={24} strokeWidth={1.5} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[14px] font-medium text-[#666666]">Bathrooms</span>
                      <span className="font-semibold text-[15px] text-[#222222]">{auction.property?.bathrooms || '4'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-[48px] h-[48px] rounded-full bg-[#EAFFE3] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <TbStack2 size={24} strokeWidth={1.5} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[14px] font-medium text-[#666666]">Built-up Area</span>
                      <span className="font-semibold text-[15px] text-[#222222]">{auction.property?.area?.superBuiltup ? `${auction.property.area.superBuiltup} Sq. Ft.` : '4200 Sq. Ft.'}</span>
                    </div>
                  </div>
                </div>

                <div className="w-full h-[1px] bg-[#E5E5E5]"></div>

                {/* Bottom Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-y-6 gap-x-3">
                  <div className="flex items-center gap-3">
                    <div className="w-[48px] h-[48px] rounded-full bg-[#EAFFE3] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <TbStack2 size={24} strokeWidth={1.5} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[14px] font-medium text-[#666666]">Plot Area</span>
                      <span className="font-semibold text-[15px] text-[#222222]">{auction.property?.area?.plot ? `${auction.property.area.plot} Sq. Yd.` : '500 Sq. Yd.'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-[48px] h-[48px] rounded-full bg-[#EAFFE3] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <TbArrowsLeftRight size={24} strokeWidth={1.5} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[14px] font-medium text-[#666666]">Facing</span>
                      <span className="font-semibold text-[15px] text-[#222222]">{auction.property?.facing || 'East'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-[48px] h-[48px] rounded-full bg-[#EAFFE3] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <TbElevator size={24} strokeWidth={1.5} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[14px] font-medium text-[#666666]">Floor</span>
                      <span className="font-semibold text-[15px] text-[#222222]">{auction.property?.floor || 'Ground'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-[48px] h-[48px] rounded-full bg-[#EAFFE3] text-[#0E9B00] flex items-center justify-center shrink-0">
                      <TbCar size={24} strokeWidth={1.5} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[14px] font-medium text-[#666666]">Parking</span>
                      <span className="font-semibold text-[15px] text-[#222222]">{auction.property?.parking || '2'}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="py-6 border-b border-[#E5E5E5]">
                <h3 className="text-[18px] font-semibold text-[#000000] mb-3">Description</h3>
                <p className="text-[15px] font-normal text-[#666666] leading-[1.6]">
                  {auction.property?.description || 'Spacious 4 BHK villa located in the prime locality of Kokapet. The property is well-constructed with modern architecture, ample ventilation, and premium quality fittings. Ideal for families looking for luxury living.'}
                </p>
              </div>

              <div className="pt-6">
                <h3 className="text-[18px] font-semibold text-[#000000] mb-3">Property Address</h3>
                <p className="text-[15px] font-normal text-[#666666] leading-[1.6]">
                  {auction.property?.address?.fullAddress || `${auction.property?.address?.street || ''} ${auction.property?.address?.city || ''} ${auction.property?.address?.state || ''} ${auction.property?.address?.zipCode || ''}`.trim() || 'Plot No. 45, Avenue 12, Kokapet, Hyderabad, Telangana - 500075'}
                </p>
              </div>
            </div>

            {/* Bank & Auction Details */}
            <div className="bg-white rounded-[16px] p-6 shadow-[0px_8px_24px_rgba(149,157,165,0.2)]">
              <h2 className="text-[20px] font-semibold text-[#000000] mb-6">Bank & Auction Details</h2>
              <div className="flex flex-col md:flex-row justify-between gap-10">
                <div className="flex flex-col gap-4 w-full md:w-[280px]">
                  <div className="flex items-center gap-4">
                    {/* SBI Logo */}
                    <div className="w-[64px] h-[64px] rounded-full flex items-center justify-center shrink-0 relative overflow-hidden bg-white border border-[#E6E9ED]">
                      <img src="/images/banks/sbi-logo.png" alt="SBI Logo" className="w-full h-full object-contain p-1" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <h3 className="text-[16px] font-semibold text-[#000000] leading-[1.2]">{bank}</h3>
                      <p className="text-[14px] font-normal text-[#666666] leading-[1.4]">{auction.bankDetails?.branch || 'Secunderabad Circle'}</p>
                      <p className="text-[14px] font-normal text-[#666666] leading-[1.4]">Hyderabad, Telangana</p>
                    </div>
                  </div>
                  <a href={`mailto:${auction.bankDetails?.email || 'recovery@bank.com'}?subject=Inquiry regarding Auction ID: ${auction.auctionId || auction._id}`} className="w-[200px] py-[10px] flex justify-center items-center rounded-[8px] border-[1.5px] border-[#0E9B00] text-[#0E9B00] font-semibold text-[14px] hover:bg-green-50 transition-colors mt-2">
                    Contact Bank
                  </a>
                </div>

                <div className="flex flex-col gap-5 w-full md:w-[280px]">
                  <div className="flex flex-col gap-1">
                    <p className="text-[14px] font-semibold text-[#000000] leading-[1.2]">Authorized Officer</p>
                    <p className="text-[14px] font-normal text-[#666666] leading-[1.4]">{auction.bankDetails?.contactPerson || 'Mr. Rajesh Kumar'}</p>
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-[14px] font-semibold text-[#000000] leading-[1.2]">Contact</p>
                    <p className="text-[14px] font-normal text-[#666666] leading-[1.4]">{auction.bankDetails?.phone || '+91 40 2789 1234'}</p>
                    <p className="text-[14px] font-normal text-[#666666] leading-[1.4]">{auction.bankDetails?.email || 'recovery.hyd@statebankofindia.com'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Property Location Map */}
            <div className="bg-white rounded-[16px] p-6 shadow-[0px_8px_24px_rgba(149,157,165,0.2)]">
              <h2 className="text-[24px] font-semibold text-[#000000] mb-6">Property Location</h2>
              <div className="w-full h-[340px] max-w-full bg-slate-200 rounded-[4px] overflow-hidden relative z-0">
                <PropertyMap
                  properties={[{ ...auction.property, coords: auction.property?.location?.coordinates ? { lng: auction.property.location.coordinates[0], lat: auction.property.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 } }]}
                  center={auction.property?.location?.coordinates ? { lng: auction.property.location.coordinates[0], lat: auction.property.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 }}
                  zoom={15}
                />
              </div>
            </div>

          </div>

          {/* Right Column: Highlights & Actions */}
          <div className="lg:w-[420px] flex flex-col gap-6 shrink-0 w-full">

            {/* Auction Highlights */}
            <div className="bg-[#FFFFFF] rounded-[20px] p-6 shadow-[0px_8px_24px_rgba(149,157,165,0.2)] flex flex-col gap-6">
              <h2 className="text-[21.25px] font-semibold text-[#000000] leading-[120%]">Auction Highlights</h2>

              <div className="flex justify-between items-center w-full">
                <div className="flex flex-col gap-1">
                  <span className="text-[16px] font-semibold text-[#626A78]">Reserve Price</span>
                  <span className="text-[20px] font-bold text-[#070303]">{formatPrice(auction.reservePrice)}</span>
                </div>
                <div className="flex flex-col gap-1 text-right">
                  <span className="text-[16px] font-semibold text-[#626A78]">EMD Amount</span>
                  <span className="text-[20px] font-bold text-[#070303]">{formatPrice(auction.emdAmount || (auction.reservePrice * 0.1) || (auction.startingBid * 0.1))}</span>
                </div>
              </div>

              <div className="flex justify-between items-center w-full">
                <div className="flex flex-col gap-1">
                  <span className="text-[16px] font-semibold text-[#626A78]">Auction Date</span>
                  <span className="text-[20px] font-bold text-[#070303]">{auctionDate}</span>
                </div>
                <div className="flex flex-col gap-1 text-right">
                  <span className="text-[16px] font-semibold text-[#626A78]">Auction Time</span>
                  <span className="text-[20px] font-bold text-[#070303]">{auctionTime}</span>
                </div>
              </div>

              <div>
                <span className="text-[16px] font-semibold text-[#626A78] mb-3 block">Time Remaining</span>
                {/* Auction Timer rendered directly */}
                <AuctionTimer startTime={auction.startTime} endTime={auction.endTime} status={auction.status} />
              </div>

              <div className="flex flex-col gap-4 mt-2">
                <button onClick={handleDownloadBrochure} className="w-full h-[56px] flex justify-center items-center gap-2 rounded-[14px] border-[2px] border-[#0E9B00] text-[#0E9B00] font-semibold text-[17px] hover:bg-green-50 transition-colors">
                  <FiDownload size={20} /> Download Brochure
                </button>
                {isRegistered ? (
                  (auction.status === 'active' || auction.status === 'live') && emdStatus === 'locked' ? (
                    <button
                      className="w-full h-[56px] flex justify-center items-center bg-[#0E9B00] text-white font-bold text-[17px] rounded-[14px] hover:bg-green-700 transition-colors"
                      onClick={() => setShowBidModal(true)}
                    >
                      Place Bid
                    </button>
                  ) : auction.status === 'completed' && (registration?.status === 'won' || auction?.winningBid?.bidder === user?._id) ? (
                    registration?.escrowSettled ? (
                      <button
                        className="w-full h-[56px] flex justify-center items-center bg-slate-100 text-green-700 font-bold rounded-[14px] gap-2 cursor-not-allowed border border-green-200"
                        disabled
                      >
                        <FiCheckCircle size={18} /> Escrow Settled
                      </button>
                    ) : (
                      <button
                        className="w-full h-[56px] flex justify-center items-center bg-purple-600 text-white font-bold rounded-[14px] gap-2 hover:bg-purple-700 transition-colors animate-pulse text-[17px]"
                        onClick={() => setShowEscrowModal(true)}
                      >
                        Action Required: Settle Escrow
                      </button>
                    )
                  ) : emdStatus === 'pending' && auction.status !== 'completed' ? (
                    <button
                      className="w-full h-[56px] flex justify-center items-center bg-amber-500 text-white font-bold rounded-[14px] gap-2 hover:bg-amber-600 transition-colors text-[17px]"
                      onClick={() => setShowEmdModal(true)}
                    >
                      Pay EMD to Bid
                    </button>
                  ) : (
                    <button
                      className="w-full h-[56px] flex justify-center items-center bg-slate-100 text-slate-600 font-bold rounded-[14px] gap-2 cursor-not-allowed border border-slate-200"
                      disabled
                    >
                      <FiCheckCircle size={18} className="text-green-600" /> {auction.status === 'completed' ? 'Auction Completed' : 'EMD Locked & Registered'}
                    </button>
                  )
                ) : auction.status !== 'completed' ? (
                  <button
                    className="w-full h-[56px] flex justify-center items-center bg-[#0E9B00] text-white font-bold text-[17px] rounded-[14px] hover:bg-green-700 transition-colors"
                    onClick={() => setShowRegModal(true)}
                  >
                    Register
                  </button>
                ) : null}
              </div>
            </div>

            {/* Bidding Information */}
            <div className="bg-[#FFFFFF] rounded-[20px] p-6 shadow-[0px_8px_24px_rgba(149,157,165,0.2)] flex flex-col gap-6">
              <h2 className="text-[21.25px] font-semibold text-[#000000] leading-[120%]">Bidding Information</h2>
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-6">
                  <span className="w-[156px] text-[16px] font-semibold text-[#000000]">Bid Increment</span>
                  <span className="flex-1 text-[16px] font-normal text-[#222222] leading-[22px]">{formatPrice(auction.bidIncrement || 0)}</span>
                </div>
                <div className="flex items-start justify-between gap-6">
                  <span className="w-[156px] text-[16px] font-semibold text-[#000000]">Last Date for EMD</span>
                  <span className="flex-1 text-[16px] font-normal text-[#222222] leading-[22px]">{auction.startTime ? new Date(new Date(auction.startTime).getTime() - 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'} (05:00 PM)</span>
                </div>
                <div className="flex items-start justify-between gap-6">
                  <span className="w-[156px] text-[16px] font-semibold text-[#000000]">Inspection Date</span>
                  <span className="flex-1 text-[16px] font-normal text-[#222222] leading-[22px]">{auction.startTime ? new Date(new Date(auction.startTime).getTime() - 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'} (11:00 AM – 04:00 PM)</span>
                </div>
                <div className="flex items-start justify-between gap-6">
                  <span className="w-[156px] text-[16px] font-semibold text-[#000000]">EMD Payment Mode</span>
                  <span className="flex-1 text-[16px] font-normal text-[#222222] leading-[22px]">NEFT / RTGS / DD</span>
                </div>
                <div className="flex items-start justify-between gap-6">
                  <span className="w-[156px] text-[16px] font-semibold text-[#000000]">Auction Type</span>
                  <span className="flex-1 text-[16px] font-normal text-[#222222] leading-[22px]">Online Auction</span>
                </div>
                <div className="flex items-start justify-between gap-6">
                  <span className="w-[156px] text-[16px] font-semibold text-[#000000]">Authority</span>
                  <span className="flex-1 text-[16px] font-normal text-[#222222] leading-[22px]">{bank}</span>
                </div>
                <div className="flex items-start justify-between gap-6">
                  <span className="w-[156px] text-[16px] font-semibold text-[#000000]">Auction Platform</span>
                  <span className="flex-1 text-[16px] font-normal text-[#222222] leading-[22px]">Bank's Official Portal</span>
                </div>
              </div>
            </div>

            {/* Legal Documents */}
            <div className="bg-[#FFFFFF] rounded-[20px] p-6 shadow-[0px_8px_24px_rgba(149,157,165,0.2)] flex flex-col gap-6">
              <h2 className="text-[21.25px] font-semibold text-[#000000] leading-[120%]">Legal Documents</h2>

              <div className="flex flex-col gap-5">
                {auction.documents && auction.documents.length > 0 ? (
                  auction.documents.map((doc, idx) => (
                    <div key={idx} className="flex items-center gap-4 w-full">
                      <div className="w-[48px] h-[48px] bg-[#EAFFE3] rounded-full flex items-center justify-center shrink-0">
                        <FiFileText size={20} className="text-[#0E9B00]" />
                      </div>
                      <div className="flex flex-col flex-1 min-w-0 pr-2">
                        <span className="text-[15px] font-semibold text-[#000000] leading-[1.2] truncate block">
                          {doc.name || doc.category || 'Document'}
                        </span>
                        <span className="text-[14px] font-normal text-[#666666] leading-[1.4] mt-[2px] truncate block">
                          PDF - {doc.size ? `${Math.round(doc.size / 1024)} KB` : '245 KB'}
                        </span>
                      </div>
                      {doc.url && (
                        <div
                          className="cursor-pointer p-2 hover:bg-slate-50 rounded-full transition-colors"
                          onClick={() => window.open(doc.url, '_blank')}
                        >
                          <FiDownload size={22} className="text-[#0E9B00]" />
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="text-[15px] text-[#666666]">No legal documents available.</div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>




      {/* Registration Modal */}
      {showRegModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Register for Auction</h3>
              <button onClick={() => setShowRegModal(false)} className="p-2 text-slate-400 hover:bg-slate-100 dark:bg-slate-800 rounded-full transition-colors"><FiX size={20} /></button>
            </div>
            <div className="p-6">
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
                By registering for this auction, you are expressing your intent to bid. You will need to pay the EMD amount of <strong className="text-slate-900 dark:text-white">{formatPrice(auction.emdAmount || (auction.reservePrice * 0.1) || (auction.startingBid * 0.1) || 500000)}</strong> to be fully approved for bidding.
              </p>
              <div className="bg-amber-50 text-amber-700 text-xs p-4 rounded-xl border border-amber-200 mb-6">
                <strong>Note:</strong> Instructions for EMD payment and document verification will be sent to your registered email after this step.
              </div>
              <div className="flex justify-end gap-3">
                <button onClick={() => setShowRegModal(false)} className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:bg-slate-800/50">Cancel</button>
                <button onClick={handleRegister} disabled={regLoading} className="px-5 py-2.5 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 disabled:opacity-50">
                  {regLoading ? 'Registering...' : 'Confirm Registration'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Place Bid Modal */}
      {showBidModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Place Your Bid</h3>
              <button onClick={() => setShowBidModal(false)} className="p-2 text-slate-400 hover:bg-slate-100 dark:bg-slate-800 rounded-full transition-colors"><FiX size={20} /></button>
            </div>
            <div className="p-6">
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-100 dark:border-slate-800 mb-6 flex justify-between items-center">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase mb-1">Current Highest Bid</p>
                  <p className="text-xl font-black text-slate-900 dark:text-white">{formatPrice(auction.currentHighestBid || auction.reservePrice)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase mb-1">Min. Increment</p>
                  <p className="text-sm font-bold text-brand-600">+{formatPrice(auction.bidIncrement || 500000)}</p>
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Your Bid Amount</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-slate-400 font-bold">₹</span>
                  <input
                    type="number"
                    className="w-full pl-8 pr-4 py-3 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 rounded-xl font-bold text-lg focus:outline-none focus:border-brand-500"
                    placeholder="Enter amount"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    min={(auction.currentHighestBid || auction.reservePrice) + (auction.bidIncrement || 500000)}
                    step={auction.bidIncrement || 500000}
                  />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Minimum acceptable bid: {formatPrice((auction.currentHighestBid || auction.reservePrice) + (auction.bidIncrement || 500000))}
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <button onClick={() => setShowBidModal(false)} className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:bg-slate-800/50">Cancel</button>
                <button
                  onClick={handlePlaceBid}
                  disabled={bidLoading || !bidAmount || Number(bidAmount) < ((auction.currentHighestBid || auction.reservePrice) + (auction.bidIncrement || 500000))}
                  className="px-5 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 disabled:opacity-50"
                >
                  {bidLoading ? 'Placing Bid...' : 'Submit Bid'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pay EMD Modal */}
      {showEmdModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Pay Earnest Money Deposit</h3>
              <button onClick={() => setShowEmdModal(false)} className="p-2 text-slate-400 hover:bg-slate-100 dark:bg-slate-800 rounded-full transition-colors"><FiX size={20} /></button>
            </div>
            <div className="p-6">
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-100 dark:border-slate-800 mb-6 flex justify-between items-center">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase mb-1">EMD Amount Due</p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white">{formatPrice(auction.emdAmount || (auction.reservePrice * 0.1) || 500000)}</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
                To participate in the live auction, you must lock in your EMD. This amount is fully refundable if you do not win the auction.
              </p>
              <div className="bg-amber-50 text-amber-700 text-xs p-4 rounded-xl border border-amber-200 mb-6">
                <strong>Simulated Payment:</strong> In a real environment, this would open a Razorpay or Stripe checkout. Click 'Pay Now' to simulate a successful transaction.
              </div>
              <div className="flex justify-end gap-3">
                <button onClick={() => setShowEmdModal(false)} className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:bg-slate-800/50">Cancel</button>
                <button
                  onClick={handleLockEmd}
                  disabled={emdLoading}
                  className="px-5 py-2.5 rounded-lg bg-amber-500 text-white text-sm font-bold hover:bg-amber-600 disabled:opacity-50"
                >
                  {emdLoading ? 'Processing...' : 'Pay Now'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Escrow Settlement Modal */}
      {showEscrowModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">Settle Escrow Account</h3>
              <button onClick={() => setShowEscrowModal(false)} className="p-2 text-slate-400 hover:bg-slate-100 dark:bg-slate-800 rounded-full transition-colors"><FiX size={20} /></button>
            </div>
            <div className="p-6">
              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 border border-slate-100 dark:border-slate-800 mb-6 space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Winning Bid</span>
                  <span className="font-bold text-slate-900 dark:text-white">{formatPrice(auction.winningBid?.amount || auction.currentHighestBid)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">EMD Locked (Already Paid)</span>
                  <span className="font-bold text-green-600">- {formatPrice(auction.emdAmount || (auction.reservePrice * 0.1) || 500000)}</span>
                </div>
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                  <span className="text-slate-700 dark:text-slate-300 font-bold">Remaining Balance Due</span>
                  <span className="text-xl font-black text-brand-600">
                    {formatPrice((auction.winningBid?.amount || auction.currentHighestBid) - (auction.emdAmount || (auction.reservePrice * 0.1) || 500000))}
                  </span>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
                Congratulations on winning! Please complete the escrow settlement to transfer funds and begin the property handover process.
              </p>
              <div className="flex justify-end gap-3">
                <button onClick={() => setShowEscrowModal(false)} className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:bg-slate-800/50">Cancel</button>
                <button
                  onClick={handleSettleEscrow}
                  disabled={escrowLoading}
                  className="px-5 py-2.5 rounded-lg bg-purple-600 text-white text-sm font-bold hover:bg-purple-700 disabled:opacity-50"
                >
                  {escrowLoading ? 'Processing...' : 'Settle Now'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
