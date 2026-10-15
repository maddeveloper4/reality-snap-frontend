import { Search, TrendingUp, Heart, MapPin, BookOpen, ArrowLeft, CheckCircle, Gavel, University } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { auctionAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { formatPrice } from '@/utils/cn';

import AuctionImageGallery from '@/components/auction/AuctionImageGallery';
import AuctionPropertyOverview from '@/components/auction/AuctionPropertyOverview';
import AuctionBankDetails from '@/components/auction/AuctionBankDetails';
import AuctionHighlights from '@/components/auction/AuctionHighlights';
import AuctionBiddingInfo from '@/components/auction/AuctionBiddingInfo';
import AuctionLegalDocuments from '@/components/auction/AuctionLegalDocuments';
import { RegisterModal, PlaceBidModal, PayEmdModal, EscrowModal } from '@/components/auction/AuctionModals';

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-100 dark:bg-[#14223A] animate-pulse" />,
});

export default function AuctionDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();

  const [auction, setAuction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [registration, setRegistration] = useState(null);
  const [emdStatus, setEmdStatus] = useState('pending');
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Modal state
  const [showRegModal, setShowRegModal] = useState(false);
  const [regLoading, setRegLoading] = useState(false);
  const [showEmdModal, setShowEmdModal] = useState(false);
  const [emdLoading, setEmdLoading] = useState(false);
  const [showEscrowModal, setShowEscrowModal] = useState(false);
  const [escrowLoading, setEscrowLoading] = useState(false);
  const [showBidModal, setShowBidModal] = useState(false);
  const [bidAmount, setBidAmount] = useState('');
  const [bidLoading, setBidLoading] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (id === 'my-auctions') {
      router.replace('/dashboard/auctions');
      return;
    }
    const fetchAuction = async () => {
      try {
        setLoading(true);
        const res = await auctionAPI.getById(id);
        setAuction(res.data?.data || null);
      } catch (err) {
        console.error('Error fetching auction:', err);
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
        const regData = regRes.data?.data?.registration;
        setEmdStatus(regData?.escrowStatus === 'held' || regData?.depositPaid ? 'locked' : 'pending');
      } catch (err) {
        console.error('Error fetching registration:', err);
      }
    };
    fetchRegistration();
  }, [id, user]);

  const handleRegister = async () => {
    if (!user) { toast.error('Please login to register for auctions'); router.push('/auth/login'); return; }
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
      if (!res) { toast.error('Razorpay SDK failed to load.'); setEmdLoading(false); return; }
      const emdAmount = auction.emdAmount || (auction.reservePrice * 0.1) || (auction.startingBid * 0.1) || 500000;
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY,
        amount: Math.round(emdAmount * 100),
        currency: 'INR',
        name: 'Realto',
        description: `EMD for Auction ${auction.auctionId || auction._id}`,
        handler: async (response) => {
          try {
            toast.loading('Verifying payment...', { id: 'emd-payment' });
            await auctionAPI.lockEmd(auction._id, { depositAmount: emdAmount, depositTransactionId: response.razorpay_payment_id });
            toast.success('EMD Paid successfully! You are now eligible to bid.', { id: 'emd-payment' });
            setEmdStatus('locked');
            setShowEmdModal(false);
          } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to process EMD payment', { id: 'emd-payment' });
          }
        },
        prefill: { name: user.name || '', email: user.email || '', contact: user.phone || '' },
        theme: { color: '#f59e0b' },
      };
      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', (r) => toast.error(`Payment failed: ${r.error.description}`));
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
      if (!res) { toast.error('Razorpay SDK failed to load.'); setEscrowLoading(false); return; }
      const emdAmount = auction.emdAmount || (auction.reservePrice * 0.1) || (auction.startingBid * 0.1) || 500000;
      const winningBid = auction.winningBid?.amount || auction.currentHighestBid;
      const remainingBalance = winningBid - emdAmount;
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY,
        amount: Math.round(remainingBalance * 100),
        currency: 'INR',
        name: 'Realto',
        description: `Escrow Settlement for Auction ${auction.auctionId || auction._id}`,
        handler: async (response) => {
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
        prefill: { name: user.name || '', email: user.email || '', contact: user.phone || '' },
        theme: { color: '#9333ea' },
      };
      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', (r) => toast.error(`Payment failed: ${r.error.description}`));
      paymentObject.open();
    } catch (err) {
      console.error(err);
      toast.error('Failed to initiate escrow settlement.');
    } finally {
      setEscrowLoading(false);
    }
  };

  const handlePlaceBid = async () => {
    if (!user) { toast.error('Please login to place a bid'); router.push('/auth/login'); return; }
    setBidLoading(true);
    try {
      await auctionAPI.placeBid(auction._id, { bidAmount: Number(bidAmount) });
      toast.success('Bid placed successfully!');
      setShowBidModal(false);
      setBidAmount('');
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

  if (loading) return <div className="min-h-screen pt-32 flex items-center justify-center text-slate-500 dark:text-[#B4BFBA] font-bold text-xl">Loading auction details...</div>;
  if (!auction) return <div className="min-h-screen pt-32 flex items-center justify-center text-red-500 font-bold text-xl">Auction not found!</div>;

  const title = auction.property?.title || 'Auction Property';
  const location = `${auction.property?.address?.locality || ''}, ${auction.property?.address?.city || ''}`;
  const bank = auction.bankDetails?.name || 'Bank/Institution';
  let images = auction.property?.media || auction.property?.images || auction.images || [];
  images = images.map((img) => (typeof img === 'string' ? { url: img } : img));

  return (
    <div className="bg-white dark:bg-[var(--rt-bg-page)] min-h-screen pb-20 relative flex flex-col items-center">
      <Head>
        <title>{title} | Realto Auctions</title>
      </Head>

      {/* Left Sidebar */}
      <div className="hidden lg:flex flex-col items-center py-8 gap-8 w-20 bg-white dark:bg-[#14223A] h-screen fixed left-0 top-[64px] z-10 border-r border-slate-100 dark:border-white/5">
        {[
          { icon: <Search size={24} />, label: 'Search' },
          { icon: <TrendingUp size={24} />, label: 'Auction', active: true },
          { icon: <Heart size={24} />, label: 'Favorites' },
          { icon: <MapPin size={24} />, label: 'Maps' },
          { icon: <BookOpen size={24} />, label: 'Magazine' },
        ].map(({ icon, label, active }) => (
          <div key={label} className="flex flex-col items-center gap-1 cursor-pointer group">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${active ? 'bg-[#EAFFE3] text-[#0E9B00]' : 'text-[#4B566B] group-hover:bg-slate-50'}`}>
              {icon}
            </div>
            <span className={`text-[12px] ${active ? 'font-semibold text-[#0E9B00]' : 'font-medium text-[#4B566B]'}`}>{label}</span>
          </div>
        ))}
      </div>

      <div className="w-full lg:pl-8 lg:pr-[80px] px-4 pt-6 pb-12">
        {/* Breadcrumb */}
        <div className="flex flex-col gap-3 w-full">
          <div className="text-[17px] font-semibold text-[#091638] dark:text-[#B4BFBA] flex items-center gap-2 mb-1">
            <button onClick={() => router.back()} className="flex items-center justify-center text-[#091638] dark:text-[#B4BFBA] cursor-pointer hover:opacity-80">
              <ArrowLeft size={18} />
            </button>
            <div className="flex items-center gap-1">
              <Link href="/" className="hover:underline">Home</Link>
              <span>&gt;</span>
              <Link href="/auction" className="hover:underline">Auction</Link>
              <span>&gt;</span>
              <Link href="/auction/search?status=upcoming" className="hover:underline">Live &amp; Upcoming Auctions</Link>
              <span>&gt;</span>
              <span>{title}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <h1 className="text-[40px] font-semibold text-[#000000] dark:text-[#F5F7F6] leading-tight">{title}</h1>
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
              <div className="hidden md:flex items-center gap-2 px-4 py-1.5 bg-[#ECFCE6] dark:bg-[#0A2A07] rounded-[28px]">
                <CheckCircle size={20} className="text-[#0E9B00]" />
                <span className="text-[16px] font-medium text-[#222222] dark:text-[#F5F7F6]">Verified</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[20px] font-semibold text-[#222222] dark:text-[#B4BFBA]">
              <MapPin size={24} className="text-[#0E9B00]" /> {location}
            </div>
            <div className="flex items-center gap-6 mt-1">
              <div className="flex items-center gap-2">
                <University size={20} className="text-[#00AEEF]" />
                <span className="text-[16px] font-semibold text-[#222222] dark:text-[#B4BFBA]">{bank}</span>
              </div>
              {(auction.auctionId || auction._id) && (
                <div className="flex items-center gap-2">
                  <Gavel size={20} className="text-[#222222] dark:text-[#B4BFBA]" />
                  <span className="text-[16px] font-semibold text-[#222222] dark:text-[#B4BFBA]">Auction ID: {auction.auctionId || auction._id}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Image Gallery */}
        <AuctionImageGallery
          images={images}
          selectedImageIndex={selectedImageIndex}
          setSelectedImageIndex={setSelectedImageIndex}
        />

        {/* Main Content Split */}
        <div className="flex flex-col lg:flex-row gap-6 mt-6 relative w-full">

          {/* Left Column */}
          <div className="flex-1 flex flex-col gap-6 min-w-0">
            <AuctionPropertyOverview auction={auction} />
            <AuctionBankDetails auction={auction} />

            {/* Map */}
            <div className="bg-white dark:bg-[#14223A] rounded-[16px] p-6 shadow-[0px_8px_24px_rgba(149,157,165,0.2)] dark:shadow-none border border-transparent dark:border-white/5">
              <h2 className="text-[24px] font-semibold text-[#000000] dark:text-[#F5F7F6] mb-6">Property Location</h2>
              <div className="w-full h-[340px] max-w-full bg-slate-200 rounded-[4px] overflow-hidden relative z-0">
                <PropertyMap
                  properties={[{ ...auction.property, coords: auction.property?.location?.coordinates ? { lng: auction.property.location.coordinates[0], lat: auction.property.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 } }]}
                  center={auction.property?.location?.coordinates ? { lng: auction.property.location.coordinates[0], lat: auction.property.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 }}
                  zoom={15}
                />
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:w-[420px] flex flex-col gap-6 shrink-0 w-full">
            <AuctionHighlights
              auction={auction}
              isRegistered={isRegistered}
              emdStatus={emdStatus}
              registration={registration}
              user={user}
              onDownloadBrochure={handleDownloadBrochure}
              onRegister={() => setShowRegModal(true)}
              onBid={() => setShowBidModal(true)}
              onPayEmd={() => setShowEmdModal(true)}
              onSettleEscrow={() => setShowEscrowModal(true)}
            />
            <AuctionBiddingInfo auction={auction} />
            <AuctionLegalDocuments documents={auction.documents} />
          </div>
        </div>
      </div>

      {/* Modals */}
      <RegisterModal show={showRegModal} onClose={() => setShowRegModal(false)} onConfirm={handleRegister} loading={regLoading} auction={auction} />
      <PlaceBidModal show={showBidModal} onClose={() => setShowBidModal(false)} onConfirm={handlePlaceBid} loading={bidLoading} auction={auction} bidAmount={bidAmount} setBidAmount={setBidAmount} />
      <PayEmdModal show={showEmdModal} onClose={() => setShowEmdModal(false)} onConfirm={handleLockEmd} loading={emdLoading} auction={auction} />
      <EscrowModal show={showEscrowModal} onClose={() => setShowEscrowModal(false)} onConfirm={handleSettleEscrow} loading={escrowLoading} auction={auction} />
    </div>
  );
}
