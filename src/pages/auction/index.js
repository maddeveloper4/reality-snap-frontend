import { useState, useEffect } from 'react';
import Link from 'next/link';
import { auctionAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { HYDERABAD_LOCALITIES, CITY } from '@/utils/locations';
import { 
  FiMapPin, FiSearch, FiChevronDown, FiClock, FiHome
} from 'react-icons/fi';
import { MdAccountBalance } from 'react-icons/md';

export default function AuctionPage() {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ locality: '', propertyType: '', auctionType: '', minPrice: '', maxPrice: '' });

  useEffect(() => { fetchAuctions(); }, []);

  const fetchAuctions = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries({ ...filters, city: CITY }).filter(([_, v]) => v));
      const { data } = await auctionAPI.getAll(params);
      setAuctions(data.data);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  // Safe slice helpers for dummy sectioning
  const liveAuctions = auctions.slice(0, 3);
  const newlyAdded = auctions.slice(3, 7);
  const soldAuctions = auctions.slice(7, 11);



  const bankInstitutions = [
    { name: 'State Bank of India', count: 430, color: 'text-[#007BFF]' },
    { name: 'Bank of Baroda', count: 94, color: 'text-[#FF6600]' },
    { name: 'Canara Bank', count: 120, color: 'text-[#0055A5]' },
    { name: 'Axis Bank', count: 64, color: 'text-[#AE275F]' },
    { name: 'ICICI Bank', count: 83, color: 'text-[#F03020]' }
  ];

  return (
    <div className="bg-white min-h-screen">
      
      {/* Hero Section */}
      <div className="relative w-full h-[500px] bg-slate-900 overflow-hidden flex flex-col items-center justify-center pt-8">
        <div className="absolute inset-0 opacity-60 mix-blend-overlay">
          <img src="/images/banners/auction-hero.png" alt="Auctions Hero" className="w-full h-full object-cover" onError={(e) => e.target.style.display='none'} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-slate-900/40"></div>
        
        <div className="relative z-10 text-center px-4 w-full max-w-5xl flex flex-col items-center">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-md">Find Great Properties at Best Prices</h1>
          <p className="text-lg text-white/90 drop-shadow mb-10">Explore bank, DRT and private auction properties. Verified listings. Transparent process.</p>
          
          {/* Integrated Search Bar */}
          <div className="bg-white p-2 rounded-xl shadow-2xl w-full max-w-4xl flex flex-col md:flex-row items-center divide-y md:divide-y-0 md:divide-x divide-slate-200">
            <div className="flex-1 w-full flex items-center px-4 relative">
              <FiSearch className="text-slate-400 absolute left-4" />
              <input type="text" placeholder="Search by location, bank name" className="w-full pl-8 py-3 bg-transparent text-sm focus:outline-none text-[#1D293D] placeholder-slate-400" />
            </div>
            
            <div className="w-full md:w-56 relative px-2">
              <select className="w-full appearance-none pl-4 pr-10 py-3 bg-transparent text-sm text-[#1D293D] focus:outline-none cursor-pointer">
                <option value="">Auction type</option>
                <option value="bank">Bank</option>
                <option value="drt">DRT</option>
              </select>
              <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>

            <div className="w-full md:w-48 relative px-2">
              <select className="w-full appearance-none pl-4 pr-10 py-3 bg-transparent text-sm text-[#1D293D] focus:outline-none cursor-pointer">
                <option value="">Price</option>
                <option value="0-50L">Under 50L</option>
                <option value="50L-1Cr">50L - 1Cr</option>
              </select>
              <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>

            <div className="p-2 w-full md:w-auto shrink-0">
              <button className="w-full md:w-auto px-8 py-2.5 bg-transparent border-2 border-[#0E9B00] text-[#0E9B00] font-bold rounded-lg hover:bg-[#ECFCE6] transition-colors flex items-center justify-center gap-2">
                <FiSearch /> Search
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 py-12 space-y-16">
        
        {loading ? (
          <div className="text-center py-20 text-slate-500">Loading auctions...</div>
        ) : auctions.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <p className="text-lg font-bold text-[#1D293D] mb-2">No auctions found</p>
            <p className="text-sm text-[#626A78]">Try adjusting your search filters or try a different location.</p>
          </div>
        ) : (
          <>
            {/* Live & Upcoming Auctions (Featured 3 grid) */}
            {liveAuctions.length > 0 && (
            <section>
              <div className="flex justify-between items-end mb-6 border-b border-slate-200 pb-2">
                <h2 className="text-2xl font-bold text-[#1D293D]">Live & Upcoming Auctions</h2>
                <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline mb-1">View all</Link>
              </div>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {liveAuctions.map((item, idx) => (
              <div key={idx} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
                <div className="h-48 bg-slate-200 relative">
                  <img src={item.images?.[0]?.url || 'https://via.placeholder.com/800x400'} alt="" className="w-full h-full object-cover" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className={`px-3 py-1 text-[10px] font-bold tracking-wider rounded-full uppercase ${idx === 0 ? 'bg-[#FF1F2A] text-white' : 'bg-slate-800/80 text-white shadow-sm'}`}>
                      {idx === 0 ? 'Live Auction' : 'Upcoming'}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3 px-3 py-1 text-[10px] font-bold tracking-wider rounded-full bg-white/90 backdrop-blur-sm text-[#1D293D] shadow-sm flex items-center gap-1">
                    10 Aug 2026
                  </div>
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-bold text-[#1D293D] text-lg mb-2">{item.title}</h3>
                  <div className="flex items-center gap-1 text-sm text-[#4B566B] mb-2">
                    <FiMapPin className="text-[#0E9B00]" size={14} /> 
                    {item.address?.locality}, {item.address?.city}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[#626A78] font-medium mb-4">
                    <MdAccountBalance className="text-[#007BFF]" size={14} /> 
                    {item.bankName || 'State Bank of India'}
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4 pt-4 border-t border-slate-100">
                    <div>
                      <p className="text-[10px] text-[#626A78] uppercase tracking-wide mb-0.5">Reserve Price</p>
                      <p className="font-bold text-[#1D293D] text-lg">{formatPrice(item.reservePrice || 37500000)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-[#626A78] uppercase tracking-wide mb-0.5">EMD Amount</p>
                      <p className="font-bold text-[#1D293D] text-sm mt-1">{formatPrice(item.emdAmount || 3750000)}</p>
                    </div>
                  </div>
                  
                  <div className="mt-auto pt-3 flex items-center justify-between border-t border-slate-100">
                    <p className={`text-[11px] font-bold tracking-wide ${idx === 0 ? 'text-[#FF1F2A]' : 'text-[#0E9B00]'}`}>
                      {idx === 0 ? '02 Days : 14 Hrs : 32 Mins' : '15 Days : 11 Hrs : 30 Mins'}
                    </p>
                    <Link href={`/auction/${item._id || '123'}`} className="px-4 py-1.5 border border-[#0E9B00] text-[#0E9B00] rounded-lg text-xs font-bold hover:bg-[#ECFCE6] transition-colors">
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
        )}

        {/* Top Banks & Institutions */}
        <section>
          <div className="flex justify-between items-end mb-6 border-b border-slate-200 pb-2">
            <h2 className="text-2xl font-bold text-[#1D293D]">Top Banks & Institutions</h2>
            <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline mb-1">View all</Link>
          </div>
          
          <div className="flex flex-wrap gap-4 justify-between">
            {bankInstitutions.map((bank, i) => (
              <div key={i} className="flex-1 min-w-[180px] bg-white rounded-xl shadow-sm border border-slate-100 p-5 flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow cursor-pointer">
                <MdAccountBalance className={`${bank.color} mb-3`} size={32} />
                <h4 className="font-bold text-[#1D293D] text-sm mb-1">{bank.name}</h4>
                <p className="text-xs text-[#626A78]">{bank.count} Properties</p>
              </div>
            ))}
          </div>
        </section>

        {/* Newly Added Auctions (4 grid) */}
        {newlyAdded.length > 0 && (
        <section>
          <div className="flex justify-between items-end mb-6 border-b border-slate-200 pb-2">
            <h2 className="text-2xl font-bold text-[#1D293D]">Newly Added Auctions</h2>
            <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline mb-1">View all</Link>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {newlyAdded.map((item, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow">
                <div className="h-32 bg-slate-200 relative">
                  <img src={item.images?.[0]?.url || 'https://via.placeholder.com/400x300'} alt="" className="w-full h-full object-cover" />
                  <div className="absolute top-2 left-2 px-2 py-0.5 text-[9px] font-bold tracking-wider rounded-full bg-white text-[#1D293D] shadow-sm uppercase">
                    Upcoming
                  </div>
                </div>
                
                <div className="p-4">
                  <h3 className="font-bold text-[#1D293D] text-sm mb-1 truncate">{item.title}</h3>
                  <div className="flex items-center gap-1 text-xs text-[#4B566B] mb-2 truncate">
                    <FiMapPin className="text-[#0E9B00] shrink-0" size={12} /> 
                    {item.address?.locality}, {item.address?.city}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-[#626A78] font-medium mb-3 truncate">
                    <MdAccountBalance className="text-[#FF6600] shrink-0" size={12} /> 
                    {item.bankName || 'Bank of Baroda'}
                  </div>
                  
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[9px] text-[#626A78] uppercase mb-0.5">Reserve Price</p>
                      <p className="font-bold text-[#1D293D] text-sm">{formatPrice(item.reservePrice)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-[#626A78] uppercase mb-0.5">Auction Date</p>
                      <p className="font-bold text-[#1D293D] text-xs">15 Aug 2024</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
        )}

        {/* Sold Auctions (4 grid) */}
        {soldAuctions.length > 0 && (
        <section>
          <div className="flex justify-between items-end mb-6 border-b border-slate-200 pb-2">
            <h2 className="text-2xl font-bold text-[#1D293D]">Sold Auctions</h2>
            <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline mb-1">View all</Link>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {soldAuctions.map((item, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow relative">
                {/* Sold Overlay */}
                <div className="absolute inset-0 bg-white/40 z-10 pointer-events-none"></div>
                
                <div className="h-32 bg-slate-200 relative">
                  <img src={item.images?.[0]?.url || 'https://via.placeholder.com/400x300'} alt="" className="w-full h-full object-cover grayscale" />
                  <div className="absolute top-2 left-2 px-2 py-0.5 text-[9px] font-bold tracking-wider rounded-full bg-[#1D293D] text-white shadow-sm uppercase z-20">
                    Sold
                  </div>
                </div>
                
                <div className="p-4 opacity-80">
                  <h3 className="font-bold text-[#1D293D] text-sm mb-1 truncate">{item.title}</h3>
                  <div className="flex items-center gap-1 text-xs text-[#4B566B] mb-2 truncate">
                    <FiMapPin className="text-slate-400 shrink-0" size={12} /> 
                    {item.address?.locality}, {item.address?.city}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-[#626A78] font-medium mb-3 truncate">
                    <MdAccountBalance className="text-slate-400 shrink-0" size={12} /> 
                    {item.bankName || 'Bank of Baroda'}
                  </div>
                  
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-[9px] text-[#626A78] uppercase mb-0.5">Sold Price</p>
                      <p className="font-bold text-[#1D293D] text-sm">{formatPrice(item.reservePrice * 1.15)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[9px] text-[#626A78] uppercase mb-0.5">Auction Date</p>
                      <p className="font-bold text-[#1D293D] text-xs">01 Jul 2024</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
        )}
          </>
        )}

      </div>
    </div>
  );
}
