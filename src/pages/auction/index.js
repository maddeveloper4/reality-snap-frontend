import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { auctionAPI } from '@/services/api';
import AuctionCard from '@/components/auction/AuctionCard';
import FloatingSearchBar from '@/components/common/FloatingSearchBar';

const CustomDropdown = ({ name, options, placeholder, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [value, setValue] = useState('');
  const selectedLabel = options.find(o => o.value === value)?.label || placeholder;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(`.dropdown-${name}`)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, [name]);

  return (
    <div className={`relative dropdown-${name} ${className}`}>
      <div 
        className="flex items-center gap-2 cursor-pointer h-full justify-between"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className={`text-[14px] font-semibold whitespace-nowrap ${value ? 'text-[#0B2047] dark:text-[#F5F7F6]' : 'text-[#45556C] dark:text-[#B4BFBA]'}`}>{selectedLabel}</span>
        <svg width="10" height="6" viewBox="0 0 12 8" fill="none" stroke="#45556C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform shrink-0 ${isOpen ? 'rotate-180' : ''}`}><path d="M1 1.5L6 6.5L11 1.5"/></svg>
      </div>
      
      {isOpen && (
        <div className="absolute top-[calc(100%+12px)] left-0 bg-white dark:bg-[#14223A] border border-[#E6E9ED] dark:border-white/5 rounded-[8px] shadow-[0px_4px_16px_rgba(11,32,71,0.06)] py-2 min-w-[200px] z-50">
          <div 
            className={`px-4 py-2 text-[14px] font-medium cursor-pointer transition-colors ${!value ? 'bg-[#F8F9FA] dark:bg-slate-800 text-[#0E9B00]' : 'text-[#45556C] dark:text-[#F5F7F6] hover:bg-[#F8F9FA] dark:hover:bg-slate-700 hover:text-[#0E9B00]'}`}
            onClick={() => { setValue(''); setIsOpen(false); }}
          >
            {placeholder}
          </div>
          {options.map(opt => (
            <div 
              key={opt.value}
              className={`px-4 py-2 text-[14px] font-medium cursor-pointer transition-colors ${value === opt.value ? 'bg-[#F8F9FA] dark:bg-slate-800 text-[#0E9B00]' : 'text-[#45556C] dark:text-[#F5F7F6] hover:bg-[#F8F9FA] dark:hover:bg-slate-700 hover:text-[#0E9B00]'}`}
              onClick={() => {
                setValue(opt.value);
                setIsOpen(false);
              }}
            >
              {opt.label}
            </div>
          ))}
        </div>
      )}
      <input type="hidden" name={name} value={value} />
    </div>
  );
};

export default function AuctionLandingPage() {
  const [upcomingAuctions, setUpcomingAuctions] = useState([]);
  const [newlyAdded, setNewlyAdded] = useState([]);
  const [soldAuctions, setSoldAuctions] = useState([]);
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuctions = async () => {
      try {
        setLoading(true);
        // Fetch Upcoming & Live (using our API)
        const upcomingRes = await auctionAPI.getUpcoming().catch(() => ({ data: { data: [] } }));
        // Fetch Newly Added (sort by createdAt desc)
        const newRes = await auctionAPI.getAll({ sort: 'newest', limit: 4 }).catch(() => ({ data: { data: [] } }));
        // Fetch Sold
        const soldRes = await auctionAPI.getAll({ status: 'completed', limit: 4 }).catch(() => ({ data: { data: [] } }));

        setUpcomingAuctions(Array.isArray(upcomingRes.data?.data) ? upcomingRes.data.data : []);
        setNewlyAdded(Array.isArray(newRes.data?.data) ? newRes.data.data : []);
        setSoldAuctions(Array.isArray(soldRes.data?.data) ? soldRes.data.data : []);
      } catch (err) {
        console.error("Error fetching auctions:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAuctions();
  }, []);


  return (
    <div className="bg-white dark:bg-[#14223A] min-h-screen">
      <Head>
        <title>Realto - Bank & DRT Auctions</title>
      </Head>

      {/* Hero Section (Generous screen-covering height) */}
      <div 
        className="relative w-full min-h-[560px] md:min-h-[600px] py-16 md:py-20 flex flex-col justify-center items-center px-4 lg:px-[80px]"
        style={{
          background: 'linear-gradient(0deg, rgba(0, 44, 27, 0.4), rgba(0, 44, 27, 0.4)), url("https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/auction-hero-bg.png") center/cover no-repeat'
        }}
      >
        <div className="flex flex-col items-center gap-[20px] md:gap-[24px] w-full max-w-[1280px]">
          
          <div className="flex flex-col items-center gap-[12px] w-full max-w-[823px]">
            <h1 className="text-3xl md:text-5xl font-bold text-white text-center leading-tight tracking-[0.5px]" style={{ textShadow: '0px 4px 4px rgba(0, 0, 0, 0.25)' }}>
              Find Great Properties at Best Prices
            </h1>
            <p className="text-sm md:text-base font-medium text-white/90 text-center leading-relaxed">
              Explore bank, DRT and private auction properties. Verified listings. Transparent process.
            </p>
          </div>

          {/* Advanced Search Bar */}
          <FloatingSearchBar>
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              const q = e.target.search?.value?.trim() || '';
              const type = e.target.type?.value?.trim() || '';
              const price = e.target.price?.value?.trim() || '';
              const params = new URLSearchParams();
              if (q) params.set('q', q);
              if (type) params.set('type', type);
              if (price) {
                if (price === '0-50') {
                  params.set('minPrice', '0');
                  params.set('maxPrice', '5000000');
                } else if (price === '50-100') {
                  params.set('minPrice', '5000000');
                  params.set('maxPrice', '10000000');
                } else if (price === '100-300') {
                  params.set('minPrice', '10000000');
                  params.set('maxPrice', '30000000');
                } else if (price === '300-500') {
                  params.set('minPrice', '30000000');
                  params.set('maxPrice', '50000000');
                } else if (price === '500+') {
                  params.set('minPrice', '50000000');
                }
              }
              const queryString = params.toString();
              window.location.href = `/auction/search${queryString ? `?${queryString}` : ''}`;
            }}
            className="w-full max-w-[987px] bg-white dark:bg-[#14223A] rounded-[16px] p-3 md:p-4 shadow-lg mt-1 flex flex-col md:flex-row items-center gap-[12px] md:gap-[16px] justify-between"
          >
            
            {/* Input Group (Search + Type + Price) */}
            <div className="flex flex-col md:flex-row flex-1 border border-[#D0D3D9] dark:border-white/5 rounded-[8px] w-full divide-y md:divide-y-0 md:divide-x divide-[#D0D3D9] dark:divide-white/10">
              
              <div className="flex flex-1 items-center gap-[12px] px-[16px] h-[54px]">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
                  <g clipPath="url(#clip0_2867_13910)">
                    <path d="M15.75 7.5C15.75 12.75 9 17.25 9 17.25C9 17.25 2.25 12.75 2.25 7.5C2.25 5.70979 2.96116 3.9929 4.22703 2.72703C5.4929 1.46116 7.20979 0.75 9 0.75C10.7902 0.75 12.5071 1.46116 13.773 2.72703C15.0388 3.9929 15.75 5.70979 15.75 7.5Z" stroke="#626A78" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M9 9.75C10.2426 9.75 11.25 8.74264 11.25 7.5C11.25 6.25736 10.2426 5.25 9 5.25C7.75736 5.25 6.75 6.25736 6.75 7.5C6.75 8.74264 7.75736 9.75 9 9.75Z" stroke="#626A78" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </g>
                  <defs>
                    <clipPath id="clip0_2867_13910">
                      <rect width="18" height="18" fill="white"/>
                    </clipPath>
                  </defs>
                </svg>
                <input 
                  type="text" 
                  name="search"
                  placeholder="Search by location, bank name" 
                  className="w-full bg-transparent border-none outline-none text-[16px] font-medium text-[#45556C] dark:text-[#F5F7F6] placeholder-[#626A78] dark:placeholder-[#B8CDF4]"
                />
              </div>

              {/* Auction Type */}
              <div className="flex items-center px-[16px] h-[54px] w-full md:w-auto md:min-w-[180px]">
                <CustomDropdown 
                  name="type" 
                  placeholder="Auction type" 
                  options={[
                    { value: 'bank', label: 'Bank Auction' },
                    { value: 'drt', label: 'DRT Auction' },
                    { value: 'private', label: 'Private Auction' },
                    { value: 'government', label: 'Government Auction' }
                  ]}
                  className="h-full w-full"
                />
              </div>

              {/* Price */}
              <div className="flex items-center px-[16px] h-[54px] w-full md:w-auto md:min-w-[150px]">
                <CustomDropdown 
                  name="price" 
                  placeholder="Price" 
                  options={[
                    { value: '0-50', label: 'Under ₹50 Lakhs' },
                    { value: '50-100', label: '₹50 Lakhs - ₹1 Cr' },
                    { value: '100-300', label: '₹1 Cr - ₹3 Cr' },
                    { value: '300-500', label: '₹3 Cr - ₹5 Cr' },
                    { value: '500+', label: 'Above ₹5 Cr' }
                  ]}
                  className="h-full w-full"
                />
              </div>
            </div>

            {/* Search Button */}
            <button type="submit" className="flex items-center justify-center gap-[8px] h-[54px] px-[32px] border border-[#0E9B00] rounded-[8px] bg-white text-[#0E9B00] hover:bg-[#ECFCE6] font-semibold text-[16px] transition-colors whitespace-nowrap w-full md:w-auto shrink-0">
              <svg width="20" height="20" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="8" cy="8" r="6"/><path d="M12.5 12.5L16 16"/></svg>
              Search
            </button>
            
          </form>
          </FloatingSearchBar>

        </div>
      </div>

      <div className="w-full px-4 lg:px-[80px] py-12">

        {/* Interconnected Platform Tools Bar */}
        <div className="mb-12 flex items-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">Platform Tools:</span>
          <Link href="/ai/valuation" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/10 hover:border-[#0E9B00] text-slate-700 dark:text-slate-200 transition-colors shrink-0 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#0E9B00]"></span>
            AI Valuation & Scoring
          </Link>
          <Link href="/brokers" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/10 hover:border-[#0E9B00] text-slate-700 dark:text-slate-200 transition-colors shrink-0 shadow-sm">
            Verified Agents
          </Link>
          <Link href="/ai/emi-calculator" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/10 hover:border-[#0E9B00] text-slate-700 dark:text-slate-200 transition-colors shrink-0 shadow-sm">
            Home Loan EMI Calculator
          </Link>
          <Link href="/compare" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/10 hover:border-[#0E9B00] text-slate-700 dark:text-slate-200 transition-colors shrink-0 shadow-sm">
            Compare Properties
          </Link>
          <Link href="/post-requirement?purpose=sell" className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#ECFCE6] dark:bg-emerald-950/40 border border-[#0E9B00]/30 text-[#0E9B00] dark:text-[#0FB500] hover:bg-[#0E9B00] hover:text-white transition-colors shrink-0 shadow-sm">
            Sell Property
          </Link>
        </div>

        {/* Live & Upcoming Auctions */}
        <section className="mb-20">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
            <h2 className="text-[32px] font-bold text-[#0B2047] dark:text-[#F5F7F6] leading-[1.2]">Live & Upcoming Auctions</h2>
            <Link href="/auction/search?status=upcoming" className="text-[14px] font-semibold text-[#0E9B00] hover:underline">View all</Link>
          </div>
          {loading ? (
            <div className="h-64 flex items-center justify-center text-slate-500 dark:text-[#B4BFBA]">Loading auctions...</div>
          ) : upcomingAuctions.length === 0 ? (
            <div className="bg-[#F8F9FA] dark:bg-[#14223A]/50 rounded-[12px] py-[40px] text-center text-[14px] font-medium text-[#626A78] dark:text-[#B4BFBA]">No upcoming auctions found at the moment.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[24px]">
              {upcomingAuctions.slice(0, 3).map(auction => (
                <AuctionCard key={auction._id || auction.id} auction={auction} />
              ))}
            </div>
          )}
        </section>

        {/* Top Banks & Institutions */}
        <section className="mb-20">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-[32px] font-bold text-[#0B2047] dark:text-[#F5F7F6] leading-[1.2]">Top Banks & Institutions</h2>
            <Link href="/banks" className="text-[14px] font-semibold text-[#0E9B00] hover:underline">View all</Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-[24px]">
            {/* Bank Card 1 */}
            <div className="bg-white dark:bg-[#14223A] rounded-[16px] p-[20px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.06)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-3 cursor-pointer">
              <img src="/images/banks/sbi-logo.png" alt="State Bank of India" className="w-[60px] h-[60px] object-contain rounded-full border border-[#E6E9ED] p-1 bg-white" />
              <div className="text-center">
                <h3 className="text-[14px] font-bold text-[#0B2047] dark:text-[#F5F7F6] leading-[1.2]">State Bank of India</h3>
                <p className="text-[12px] font-medium text-[#626A78] dark:text-[#B4BFBA] mt-1">48 Properties</p>
              </div>
            </div>
            {/* Bank Card 2 */}
            <div className="bg-white dark:bg-[#14223A] rounded-[16px] p-[20px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.06)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-3 cursor-pointer">
              <img src="https://www.google.com/s2/favicons?sz=128&domain=bankofbaroda.in" alt="Bank of Baroda" className="w-[60px] h-[60px] object-contain rounded-full border border-[#E6E9ED] p-1 bg-white" />
              <div className="text-center">
                <h3 className="text-[14px] font-bold text-[#0B2047] dark:text-[#F5F7F6] leading-[1.2]">Bank of Baroda</h3>
                <p className="text-[12px] font-medium text-[#626A78] dark:text-[#B4BFBA] mt-1">36 Properties</p>
              </div>
            </div>
            {/* Bank Card 3 */}
            <div className="bg-white dark:bg-[#14223A] rounded-[16px] p-[20px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.06)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-3 cursor-pointer">
              <img src="https://www.google.com/s2/favicons?sz=128&domain=canarabank.com" alt="Canara Bank" className="w-[60px] h-[60px] object-contain rounded-full border border-[#E6E9ED] p-1 bg-white" />
              <div className="text-center">
                <h3 className="text-[14px] font-bold text-[#0B2047] dark:text-[#F5F7F6] leading-[1.2]">Canara Bank</h3>
                <p className="text-[12px] font-medium text-[#626A78] dark:text-[#B4BFBA] mt-1">28 Properties</p>
              </div>
            </div>
            {/* Bank Card 4 */}
            <div className="bg-white dark:bg-[#14223A] rounded-[16px] p-[20px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.06)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-3 cursor-pointer">
              <img src="https://www.google.com/s2/favicons?sz=128&domain=axisbank.com" alt="Axis Bank" className="w-[60px] h-[60px] object-contain rounded-full border border-[#E6E9ED] p-1 bg-white" />
              <div className="text-center">
                <h3 className="text-[14px] font-bold text-[#0B2047] dark:text-[#F5F7F6] leading-[1.2]">Axis Bank</h3>
                <p className="text-[12px] font-medium text-[#626A78] dark:text-[#B4BFBA] mt-1">24 Properties</p>
              </div>
            </div>
            {/* Bank Card 5 */}
            <div className="bg-white dark:bg-[#14223A] rounded-[16px] p-[20px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.06)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-3 cursor-pointer">
              <img src="https://www.google.com/s2/favicons?sz=128&domain=icicibank.com" alt="ICICI Bank" className="w-[60px] h-[60px] object-contain rounded-full border border-[#E6E9ED] p-1 bg-white" />
              <div className="text-center">
                <h3 className="text-[14px] font-bold text-[#0B2047] dark:text-[#F5F7F6] leading-[1.2]">ICICI Bank</h3>
                <p className="text-[12px] font-medium text-[#626A78] dark:text-[#B4BFBA] mt-1">22 Properties</p>
              </div>
            </div>
          </div>
        </section>

        {/* Newly Added Auctions */}
        <section className="mb-20">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-[32px] font-bold text-[#0B2047] dark:text-[#F5F7F6] leading-[1.2]">Newly Added Auctions</h2>
            <Link href="/auction/search?sort=recent" className="text-[14px] font-semibold text-[#0E9B00] hover:underline">View all</Link>
          </div>
          {loading ? (
            <div className="h-64 flex items-center justify-center text-slate-500 dark:text-[#B4BFBA]">Loading auctions...</div>
          ) : newlyAdded.length === 0 ? (
            <div className="bg-[#F8F9FA] dark:bg-[#14223A]/50 rounded-[12px] py-[40px] text-center text-[14px] font-medium text-[#626A78] dark:text-[#B4BFBA]">No recent auctions found.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[24px]">
              {newlyAdded.slice(0, 4).map(auction => (
                <AuctionCard key={auction._id || auction.id} auction={auction} />
              ))}
            </div>
          )}
        </section>

        {/* Sold Auctions */}
        <section className="mb-20">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-[32px] font-bold text-[#0B2047] dark:text-[#F5F7F6] leading-[1.2]">Sold Auctions</h2>
            <Link href="/auction/search?status=sold" className="text-[14px] font-semibold text-[#0E9B00] hover:underline">View all</Link>
          </div>
          {loading ? (
            <div className="h-64 flex items-center justify-center text-slate-500 dark:text-[#B4BFBA]">Loading auctions...</div>
          ) : soldAuctions.length === 0 ? (
            <div className="bg-[#F8F9FA] dark:bg-[#14223A]/50 rounded-[12px] py-[40px] text-center text-[14px] font-medium text-[#626A78] dark:text-[#B4BFBA]">No sold auctions found.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[24px]">
              {soldAuctions.slice(0, 4).map(auction => (
                <AuctionCard key={auction._id || auction.id} auction={auction} />
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
