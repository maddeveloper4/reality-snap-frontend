import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { auctionAPI } from '@/services/api';
import AuctionTimer from '@/components/auction/AuctionTimer';
import { formatPrice } from '@/utils/cn';
import { FiMapPin, FiDownload, FiCheckCircle, FiFileText, FiX, FiHome, FiBox, FiLayers, FiCompass, FiChevronLeft, FiChevronRight, FiTrendingUp, FiHeart, FiBookOpen, FiSearch } from 'react-icons/fi';
import { FaBed, FaBath, FaBuilding, FaCar, FaUniversity } from 'react-icons/fa';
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
    <div className="bg-slate-50 dark:bg-slate-800/50 min-h-screen pb-20 pt-6 lg:pt-8">
      <Head>
        <title>{title} | Reality Snap Auctions</title>
      </Head>

      <div className="max-w-7xl mx-auto px-4">
        {/* Breadcrumb & Header */}
        <div className="mb-6">
          <button onClick={() => router.back()} className="text-sm text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2 font-medium transition-colors">
            &larr; Back
          </button>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{title}</h1>
                <span className={`px-3 py-1 text-xs font-bold rounded-full text-white ${auction.status === 'live' ? 'bg-red-500' : 'bg-blue-500'}`}>
                  {auction.status === 'live' ? 'Live Auction' : 'Upcoming'}
                </span>
                <span className="px-3 py-1 text-xs font-bold rounded-full bg-green-100 text-green-700 flex items-center gap-1">
                  <FiCheckCircle /> Verified
                </span>
              </div>
              <p className="text-slate-500 dark:text-slate-400 flex items-center gap-2"><FiMapPin className="text-brand-500" /> {location}</p>
            </div>

            <div className="flex flex-col md:items-end gap-2 text-sm text-slate-600 dark:text-slate-300">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-brand-50 dark:bg-brand-500/10 rounded-full flex items-center justify-center font-bold text-brand-600 border border-brand-100">
                  <FaUniversity size={12} />
                </div>
                <span className="font-bold">{bank}</span>
              </div>
              <p>Auction ID: {auction.auctionId || auction._id}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">

          {/* Left Column: Images & Details */}
          <div className="lg:w-2/3 space-y-6">

            {/* Gallery */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-800">
              <div className="h-[400px] md:h-[500px] rounded-xl overflow-hidden mb-4 bg-slate-100 dark:bg-slate-800">
                <ImageWithFallback src={mainImage} alt={title} className="w-full h-full object-cover" />
              </div>
              {images.length > 1 && (
                <div className="flex gap-4 overflow-x-auto pb-2">
                  {images.map((img, i) => (
                    <div
                      key={i}
                      onClick={() => setSelectedImageIndex(i)}
                      className={`w-32 h-24 flex-shrink-0 rounded-lg overflow-hidden border-2 cursor-pointer transition-all ${selectedImageIndex === i ? 'border-brand-500 opacity-100' : 'border-slate-200 dark:border-slate-800 opacity-70 hover:opacity-100'} bg-slate-100 dark:bg-slate-800`}
                    >
                      <ImageWithFallback src={img.url} alt="thumbnail" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Property Overview */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">Property Overview</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 flex items-center justify-center shrink-0 border border-brand-100">
                    <FiHome size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-0.5 uppercase tracking-wider">Property Type</p>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{auction.property?.propertyType || 'Villa'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 flex items-center justify-center shrink-0 border border-brand-100">
                    <FaBed size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-0.5 uppercase tracking-wider">Bedrooms</p>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{auction.property?.bedrooms || 4}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 flex items-center justify-center shrink-0 border border-brand-100">
                    <FaBath size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-0.5 uppercase tracking-wider">Bathrooms</p>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{auction.property?.bathrooms || 4}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 flex items-center justify-center shrink-0 border border-brand-100">
                    <FiBox size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-0.5 uppercase tracking-wider">Built-up Area</p>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{auction.property?.area?.superBuiltup || 4200} Sq. Ft.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 flex items-center justify-center shrink-0 border border-brand-100">
                    <FiLayers size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-0.5 uppercase tracking-wider">Plot Area</p>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{auction.property?.area?.plot || 500} Sq. Yd.</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 flex items-center justify-center shrink-0 border border-brand-100">
                    <FiCompass size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-0.5 uppercase tracking-wider">Facing</p>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{auction.property?.facing || 'East'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 flex items-center justify-center shrink-0 border border-brand-100">
                    <FaBuilding size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-0.5 uppercase tracking-wider">Floor</p>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{auction.property?.floor || 'Ground'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 flex items-center justify-center shrink-0 border border-brand-100">
                    <FaCar size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold mb-0.5 uppercase tracking-wider">Parking</p>
                    <p className="font-bold text-sm text-slate-900 dark:text-white">{auction.property?.parking || 2}</p>
                  </div>
                </div>
              </div>

              <h3 className="font-bold text-slate-900 dark:text-white mb-2">Description</h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mb-6">
                {auction.property?.description || 'A spacious property located in a prime locality with modern architecture and premium fittings.'}
              </p>

              <h3 className="font-bold text-slate-900 dark:text-white mb-2">Property Address</h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm">
                {location}, {auction.property?.address?.state || 'Telangana'} - {auction.property?.address?.pincode || '500000'}
              </p>
            </div>

            {/* Bank & Auction Details */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">Bank & Auction Details</h2>
              <div className="flex flex-col md:flex-row gap-8">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-brand-50 dark:bg-brand-500/10 rounded-full flex items-center justify-center font-bold text-brand-600 text-xl border border-brand-100">
                      <FaUniversity />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-white">{bank}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{auction.bankDetails?.branch || 'Secunderabad Circle'}</p>
                    </div>
                  </div>
                  <a href={`mailto:${auction.bankDetails?.email || 'recovery@bank.com'}?subject=Inquiry regarding Auction ID: ${auction.auctionId || auction._id}`} className="inline-block text-center text-brand-600 font-bold text-sm border border-brand-200 rounded-lg px-4 py-2 hover:bg-brand-50 transition-colors">Contact Bank</a>
                </div>

                <div className="flex-1 space-y-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase">Authorized Officer</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{auction.bankDetails?.contactPerson || 'Rajesh Kumar'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase">Contact</p>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{auction.bankDetails?.phone || '+91 800 2349 1234'}</p>
                    <p className="text-brand-600 text-sm">{auction.bankDetails?.email || 'recovery@bank.com'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Property Location Map */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 border-b border-slate-100 dark:border-slate-800 pb-4">Property Location</h2>
              <div className="w-full h-64 bg-slate-200 dark:bg-slate-700 rounded-xl overflow-hidden relative border border-slate-300 dark:border-slate-700 z-0">
                <PropertyMap
                  properties={[{ ...auction.property, coords: auction.property?.location?.coordinates ? { lng: auction.property.location.coordinates[0], lat: auction.property.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 } }]}
                  center={auction.property?.location?.coordinates ? { lng: auction.property.location.coordinates[0], lat: auction.property.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 }}
                  zoom={15}
                />
              </div>
            </div>

          </div>

          {/* Right Column: Highlights & Actions */}
          <div className="lg:w-1/3">
            <div className="sticky top-24 space-y-6">

              {/* Highlights Card */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="p-6">
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Auction Highlights</h2>

                  <div className="grid grid-cols-2 gap-y-6 gap-x-4 mb-6">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">Reserve Price</p>
                      <p className="text-xl font-black text-brand-700">{formatPrice(auction.reservePrice)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">EMD Amount</p>
                      <p className="text-xl font-black text-slate-900 dark:text-white">{formatPrice(auction.emdAmount || (auction.reservePrice * 0.1) || (auction.startingBid * 0.1))}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">Auction Date</p>
                      <p className="font-bold text-slate-800 dark:text-slate-200">{auctionDate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">Auction Time</p>
                      <p className="font-bold text-slate-800 dark:text-slate-200">{auctionTime}</p>
                    </div>
                  </div>

                  <AuctionTimer startTime={auction.startTime} endTime={auction.endTime} status={auction.status} />

                  <div className="mt-8 space-y-3">
                    <button onClick={handleDownloadBrochure} className="w-full bg-white dark:bg-slate-900 border border-brand-200 text-brand-600 font-bold rounded-xl py-4 flex items-center justify-center gap-2 hover:bg-brand-50 transition-colors shadow-sm">
                      <FiDownload /> Download Brochure
                    </button>
                    {isRegistered ? (
                      (auction.status === 'active' || auction.status === 'live') && emdStatus === 'locked' ? (
                        <button
                          className="w-full bg-brand-600 text-white font-bold rounded-xl py-4 hover:bg-brand-700 transition-colors shadow-md shadow-brand-600/20 flex items-center justify-center gap-2 text-lg"
                          onClick={() => setShowBidModal(true)}
                        >
                          Place Bid
                        </button>
                      ) : auction.status === 'completed' && (registration?.status === 'won' || auction?.winningBid?.bidder === user?._id) ? (
                        registration?.escrowSettled ? (
                          <button
                            className="w-full bg-slate-100 dark:bg-slate-800 text-green-700 font-bold rounded-xl py-4 flex items-center justify-center gap-2 cursor-not-allowed border border-green-200"
                            disabled
                          >
                            <FiCheckCircle size={18} /> Escrow Settled
                          </button>
                        ) : (
                          <button
                            className="w-full bg-purple-600 text-white font-bold rounded-xl py-4 hover:bg-purple-700 transition-colors shadow-md shadow-purple-600/20 flex items-center justify-center gap-2 text-lg animate-pulse"
                            onClick={() => setShowEscrowModal(true)}
                          >
                            Action Required: Settle Escrow
                          </button>
                        )
                      ) : emdStatus === 'pending' && auction.status !== 'completed' ? (
                        <button
                          className="w-full bg-amber-500 text-white font-bold rounded-xl py-4 hover:bg-amber-600 transition-colors shadow-md shadow-amber-500/20 flex items-center justify-center gap-2"
                          onClick={() => setShowEmdModal(true)}
                        >
                          Pay EMD to Bid
                        </button>
                      ) : (
                        <button
                          className="w-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold rounded-xl py-4 flex items-center justify-center gap-2 cursor-not-allowed border border-slate-200 dark:border-slate-800"
                          disabled
                        >
                          <FiCheckCircle size={18} className="text-green-600" /> {auction.status === 'completed' ? 'Auction Completed' : 'EMD Locked & Registered'}
                        </button>
                      )
                    ) : auction.status !== 'completed' ? (
                      <button
                        className="w-full bg-green-600 text-white font-bold rounded-xl py-4 hover:bg-green-700 transition-colors shadow-md shadow-green-600/20"
                        onClick={() => setShowRegModal(true)}
                      >
                        Register for Auction
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>

              {/* Bidding Info Card */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                <h3 className="font-bold text-slate-900 dark:text-white mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">Bidding Information</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Bid Increment</span>
                    <span className="font-bold text-slate-900 dark:text-white">{formatPrice(auction.bidIncrement || 500000)}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Last Date for EMD</span>
                    <span className="font-bold text-slate-900 dark:text-white">22 May 2026, 05:00 PM</span>
                  </div>
                  <div className="flex justify-between items-start text-sm">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Inspection Date</span>
                    <span className="font-bold text-slate-900 dark:text-white text-right">15 May 2026<br />11:00 AM - 04:00 PM</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">EMD Payment Mode</span>
                    <span className="font-bold text-slate-900 dark:text-white">NEFT / RTGS / DD</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500 dark:text-slate-400 font-medium">Auction Type</span>
                    <span className="font-bold text-slate-900 dark:text-white">Online e-Auction</span>
                  </div>
                </div>
              </div>

              {/* Buy Ability Calculator Card */}
              {/* {(() => {
                const propertyValue = auction.currentHighestBid || auction.reservePrice || 5000000;
                const downPaymentAmt = (propertyValue * downPaymentPct) / 100;
                const loanPrincipal = propertyValue - downPaymentAmt;
                const monthlyInterestRate = interestRate / 12 / 100;
                const totalMonths = loanTenureYears * 12;
                const emi = loanPrincipal > 0 && monthlyInterestRate > 0
                  ? (loanPrincipal * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, totalMonths)) / (Math.pow(1 + monthlyInterestRate, totalMonths) - 1)
                  : 0;

                return (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                    <h3 className="font-bold text-slate-900 dark:text-white mb-4 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span>Buy Ability Calculator</span>
                      <span className="text-xs font-bold bg-brand-50 text-brand-600 px-2 py-1 rounded">Beta</span>
                    </h3>

                    <div className="space-y-5">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Down Payment ({downPaymentPct}%)</label>
                          <span className="text-sm font-bold text-brand-600">{formatPrice(downPaymentAmt)}</span>
                        </div>
                        <input type="range" min="10" max="90" step="5" value={downPaymentPct} onChange={e => setDownPaymentPct(Number(e.target.value))} className="w-full accent-brand-500" />
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Interest Rate ({interestRate}%)</label>
                        </div>
                        <input type="range" min="6" max="15" step="0.1" value={interestRate} onChange={e => setInterestRate(Number(e.target.value))} className="w-full accent-brand-500" />
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Loan Tenure ({loanTenureYears} Years)</label>
                        </div>
                        <input type="range" min="5" max="30" step="1" value={loanTenureYears} onChange={e => setLoanTenureYears(Number(e.target.value))} className="w-full accent-brand-500" />
                      </div>

                      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center text-center mt-2">
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">Estimated EMI</span>
                        <span className="text-2xl font-black text-slate-900 dark:text-white">{formatPrice(Math.round(emi))} <span className="text-sm text-slate-500 font-medium">/mo</span></span>
                        <span className="text-[10px] text-slate-400 mt-2">For a loan of {formatPrice(loanPrincipal)}</span>
                      </div>
                    </div>
                  </div>
                );
              })()} */}

              {/* Bid History Feed */}
              {auction.bids && auction.bids.length > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between items-end mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
                    <h3 className="font-bold text-slate-900 dark:text-white">Bid History</h3>
                    <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2 py-1 rounded">{auction.bids.length} Bids</span>
                  </div>
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {[...auction.bids].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map((bid, idx) => (
                      <div key={bid._id || idx} className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 rounded-xl">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white">{formatPrice(bid.amount)}</p>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400">{new Date(bid.createdAt).toLocaleString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                        {idx === 0 ? (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded">Highest</span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Legal Documents */}
              {auction.documents?.length > 0 && (
                <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
                  <h3 className="font-bold text-slate-900 dark:text-white mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">Legal Documents</h3>
                  <div className="space-y-3">
                    {auction.documents.map((doc, idx) => (
                      <a
                        key={idx}
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:border-brand-200 hover:bg-brand-50/50 cursor-pointer transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center text-brand-600 border border-brand-100 transition-colors">
                            <FiFileText />
                          </div>
                          <div>
                            <p className="font-bold text-sm text-slate-800 dark:text-slate-200">{doc.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Document</p>
                          </div>
                        </div>
                        <div className="text-slate-400 group-hover:text-brand-500 transition-colors px-2">
                          <FiDownload />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}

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
