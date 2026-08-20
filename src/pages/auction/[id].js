import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { auctionAPI } from '@/services/api';
import AuctionTimer from '@/components/auction/AuctionTimer';
import { formatPrice } from '@/utils/cn';
import { FiMapPin, FiDownload, FiCheckCircle, FiFileText, FiMap } from 'react-icons/fi';

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-100 animate-pulse"></div>,
});

export default function AuctionDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [auction, setAuction] = useState(null);
  const [loading, setLoading] = useState(true);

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

  if (loading) return <div className="min-h-screen pt-32 flex items-center justify-center text-slate-500 font-bold text-xl">Loading auction details...</div>;
  if (!auction) return <div className="min-h-screen pt-32 flex items-center justify-center text-red-500 font-bold text-xl">Auction not found!</div>;

  const title = auction.property?.title || 'Auction Property';
  const location = `${auction.property?.address?.locality || ''}, ${auction.property?.address?.city || ''}`;
  const bank = auction.bankDetails?.name || 'Bank/Institution';
  const auctionDate = auction.startTime ? new Date(auction.startTime).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'TBD';
  const auctionTime = auction.startTime ? new Date(auction.startTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'TBD';
  const images = auction.property?.images || [];
  const mainImage = images[0]?.url || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80';

  return (
    <div className="bg-slate-50 min-h-screen pb-20 pt-24 lg:pt-32">
      <Head>
        <title>{title} | Reality Snap Auctions</title>
      </Head>

      <div className="max-w-7xl mx-auto px-4">
        {/* Breadcrumb & Header */}
        <div className="mb-6">
          <p className="text-sm text-slate-500 mb-2">Home &gt; Auction &gt; Live & Upcoming Auctions &gt; {title}</p>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-slate-900">{title}</h1>
                <span className={`px-3 py-1 text-xs font-bold rounded-full text-white ${auction.status === 'live' ? 'bg-red-500' : 'bg-blue-500'}`}>
                  {auction.status === 'live' ? 'Live Auction' : 'Upcoming'}
                </span>
                <span className="px-3 py-1 text-xs font-bold rounded-full bg-green-100 text-green-700 flex items-center gap-1">
                  <FiCheckCircle /> Verified
                </span>
              </div>
              <p className="text-slate-500 flex items-center gap-2"><FiMapPin className="text-brand-500" /> {location}</p>
            </div>
            
            <div className="flex flex-col md:items-end gap-2 text-sm text-slate-600">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center font-bold text-brand-600">B</div>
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
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
              <div className="h-[400px] md:h-[500px] rounded-xl overflow-hidden mb-4 bg-slate-100">
                <img src={mainImage} alt={title} className="w-full h-full object-cover" />
              </div>
              {images.length > 1 && (
                <div className="flex gap-4 overflow-x-auto pb-2">
                  {images.slice(1, 5).map((img, i) => (
                    <div key={i} className="w-32 h-24 flex-shrink-0 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                      <img src={img.url} alt="thumbnail" className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Property Overview */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">Property Overview</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                <div>
                  <p className="text-xs text-slate-500 font-bold mb-1 uppercase tracking-wider">Property Type</p>
                  <p className="font-bold text-slate-900">{auction.property?.propertyType || 'Villa'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-bold mb-1 uppercase tracking-wider">Bedrooms</p>
                  <p className="font-bold text-slate-900">{auction.property?.bedrooms || 4}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-bold mb-1 uppercase tracking-wider">Bathrooms</p>
                  <p className="font-bold text-slate-900">{auction.property?.bathrooms || 4}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-bold mb-1 uppercase tracking-wider">Built-up Area</p>
                  <p className="font-bold text-slate-900">{auction.property?.area?.superBuiltup || 4500} Sq. Ft.</p>
                </div>
              </div>
              
              <h3 className="font-bold text-slate-900 mb-2">Description</h3>
              <p className="text-slate-600 text-sm leading-relaxed mb-6">
                {auction.property?.description || 'A spacious property located in a prime locality with modern architecture and premium fittings.'}
              </p>
              
              <h3 className="font-bold text-slate-900 mb-2">Property Address</h3>
              <p className="text-slate-600 text-sm">
                {location}, {auction.property?.address?.state || 'Telangana'} - {auction.property?.address?.pincode || '500000'}
              </p>
            </div>

            {/* Bank & Auction Details */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
              <h2 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">Bank & Auction Details</h2>
              <div className="flex flex-col md:flex-row gap-8">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center font-bold text-brand-600 text-xl border border-slate-200">B</div>
                    <div>
                      <h3 className="font-bold text-slate-900">{bank}</h3>
                      <p className="text-sm text-slate-500">{auction.bankDetails?.branch || 'Secunderabad Circle'}</p>
                    </div>
                  </div>
                  <button className="text-brand-600 font-bold text-sm border border-brand-200 rounded-lg px-4 py-2 hover:bg-brand-50 transition-colors">Contact Bank</button>
                </div>
                
                <div className="flex-1 space-y-4">
                  <div>
                     <p className="text-xs text-slate-500 font-bold uppercase">Authorized Officer</p>
                     <p className="font-semibold text-slate-800">{auction.bankDetails?.contactPerson || 'Rajesh Kumar'}</p>
                  </div>
                  <div>
                     <p className="text-xs text-slate-500 font-bold uppercase">Contact</p>
                     <p className="font-semibold text-slate-800">{auction.bankDetails?.phone || '+91 800 2349 1234'}</p>
                     <p className="text-brand-600 text-sm">{auction.bankDetails?.email || 'recovery@bank.com'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Property Location Map */}
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
               <h2 className="text-xl font-bold text-slate-900 mb-6 border-b border-slate-100 pb-4">Property Location</h2>
               <div className="w-full h-64 bg-slate-200 rounded-xl overflow-hidden relative border border-slate-300 z-0">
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
              <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
                <div className="p-6">
                  <h2 className="text-lg font-bold text-slate-900 mb-6">Auction Highlights</h2>
                  
                  <div className="grid grid-cols-2 gap-y-6 gap-x-4 mb-6">
                    <div>
                      <p className="text-xs text-slate-500 font-medium mb-1">Reserve Price</p>
                      <p className="text-xl font-black text-brand-700">{formatPrice(auction.reservePrice)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-medium mb-1">EMD Amount</p>
                      <p className="text-xl font-black text-slate-900">{formatPrice(auction.emdAmount)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-medium mb-1">Auction Date</p>
                      <p className="font-bold text-slate-800">{auctionDate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 font-medium mb-1">Auction Time</p>
                      <p className="font-bold text-slate-800">{auctionTime}</p>
                    </div>
                  </div>

                  <AuctionTimer startTime={auction.startTime} endTime={auction.endTime} status={auction.status} />
                  
                  <div className="mt-8 space-y-3">
                    <button className="w-full bg-white border border-brand-200 text-brand-600 font-bold rounded-xl py-4 flex items-center justify-center gap-2 hover:bg-brand-50 transition-colors shadow-sm">
                      <FiDownload /> Download Brochure
                    </button>
                    <button 
                      className="w-full bg-green-600 text-white font-bold rounded-xl py-4 hover:bg-green-700 transition-colors shadow-md shadow-green-600/20"
                      onClick={() => alert("Registration Flow Modal triggered here")}
                    >
                      Register for Auction
                    </button>
                  </div>
                </div>
              </div>

              {/* Bidding Info Card */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">Bidding Information</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500 font-medium">Bid Increment</span>
                    <span className="font-bold text-slate-900">{formatPrice(auction.bidIncrement || 500000)}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500 font-medium">Last Date for EMD</span>
                    <span className="font-bold text-slate-900">22 May 2026, 05:00 PM</span>
                  </div>
                  <div className="flex justify-between items-start text-sm">
                    <span className="text-slate-500 font-medium">Inspection Date</span>
                    <span className="font-bold text-slate-900 text-right">15 May 2026<br/>11:00 AM - 04:00 PM</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500 font-medium">EMD Payment Mode</span>
                    <span className="font-bold text-slate-900">NEFT / RTGS / DD</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500 font-medium">Auction Type</span>
                    <span className="font-bold text-slate-900">Online e-Auction</span>
                  </div>
                </div>
              </div>

              {/* Legal Documents */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100">Legal Documents</h3>
                <div className="space-y-3">
                  {[
                    { name: 'Auction Notice', size: '2.45 MB' },
                    { name: 'Property Details', size: '912 KB' },
                    { name: 'Sale Terms & Conditions', size: '1.20 MB' },
                    { name: 'EMD Payment Details', size: '150 KB' },
                    { name: 'Title Report', size: '3.12 MB' }
                  ].map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-brand-200 hover:bg-brand-50/50 cursor-pointer transition-colors group">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 group-hover:text-brand-500 group-hover:bg-brand-100 transition-colors">
                          <FiFileText />
                        </div>
                        <div>
                          <p className="font-bold text-sm text-slate-800">{doc.name}</p>
                          <p className="text-xs text-slate-500">PDF • {doc.size}</p>
                        </div>
                      </div>
                      <FiDownload className="text-slate-400 group-hover:text-brand-600" />
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
