import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { auctionAPI } from '@/services/api';
import AuctionCard from '@/components/auction/AuctionCard';

import BuyAbilityCalculator from '@/components/auction/BuyAbilityCalculator';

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
        <span className={`text-[14px] font-semibold whitespace-nowrap ${value ? 'text-[#0B2047]' : 'text-[#45556C]'}`}>{selectedLabel}</span>
        <svg width="10" height="6" viewBox="0 0 12 8" fill="none" stroke="#45556C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform shrink-0 ${isOpen ? 'rotate-180' : ''}`}><path d="M1 1.5L6 6.5L11 1.5"/></svg>
      </div>
      
      {isOpen && (
        <div className="absolute top-[calc(100%+12px)] left-0 bg-white border border-[#E6E9ED] rounded-[8px] shadow-[0px_4px_16px_rgba(11,32,71,0.06)] py-2 min-w-[200px] z-50">
          <div 
            className={`px-4 py-2 text-[14px] font-medium cursor-pointer transition-colors ${!value ? 'bg-[#F8F9FA] text-[#0E9B00]' : 'text-[#45556C] hover:bg-[#F8F9FA] hover:text-[#0E9B00]'}`}
            onClick={() => { setValue(''); setIsOpen(false); }}
          >
            {placeholder}
          </div>
          {options.map(opt => (
            <div 
              key={opt.value}
              className={`px-4 py-2 text-[14px] font-medium cursor-pointer transition-colors ${value === opt.value ? 'bg-[#F8F9FA] text-[#0E9B00]' : 'text-[#45556C] hover:bg-[#F8F9FA] hover:text-[#0E9B00]'}`}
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
    <div className="bg-white dark:bg-slate-900 min-h-screen">
      <Head>
        <title>Reality Snap - Bank & DRT Auctions</title>
      </Head>

      {/* Hero Section */}
      <div 
        className="relative w-full h-[700px] flex flex-col justify-center items-center px-4 lg:px-[80px]"
        style={{
          background: 'linear-gradient(0deg, rgba(0, 44, 27, 0.4), rgba(0, 44, 27, 0.4)), url("https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/auction-hero-bg.png") center/cover no-repeat'
        }}
      >
        <div className="flex flex-col items-center gap-[32px] w-full max-w-[1280px]">
          
          <div className="flex flex-col items-center gap-[12px] w-full max-w-[823px]">
            <h1 className="text-[40px] md:text-[64px] font-bold text-white text-center leading-[1.2] tracking-[1px] drop-shadow-[0px_4px_4px_rgba(0,0,0,0.25)]">
              Find Great Properties at Best Prices
            </h1>
            <p className="text-[17px] font-medium text-white text-center leading-[1.2]">
              Explore bank, DRT and private auction properties. Verified listings. Transparent process.
            </p>
          </div>

          {/* Advanced Search Bar */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              const q = e.target.search.value;
              window.location.href = `/auction/search${q ? `?q=${encodeURIComponent(q)}` : ''}`;
            }}
            className="w-full max-w-[1000px] bg-white rounded-[16px] p-[12px] shadow-lg mt-4 flex flex-col md:flex-row items-center gap-[24px]"
          >
            
            {/* Input Group (City + Search) */}
            <div className="flex flex-1 items-center h-[48px] border border-[#D0D3D9] rounded-[8px] w-full">
              <div className="hidden md:flex items-center px-[16px] h-full border-r border-[#D0D3D9]">
                <CustomDropdown 
                  name="city" 
                  placeholder="City" 
                  options={[
                    { value: 'hyderabad', label: 'Hyderabad' },
                    { value: 'mumbai', label: 'Mumbai' },
                    { value: 'bangalore', label: 'Bangalore' },
                    { value: 'delhi', label: 'Delhi' },
                    { value: 'chennai', label: 'Chennai' },
                    { value: 'kolkata', label: 'Kolkata' },
                    { value: 'pune', label: 'Pune' },
                  ]}
                  className="h-full pr-1"
                />
              </div>
              <div className="flex flex-1 items-center gap-[8px] px-[16px] h-full">
                <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="#626A78" strokeWidth="1.5" strokeLinecap="round"><circle cx="8" cy="8" r="6"/><path d="M12.5 12.5L16 16"/></svg>
                <input 
                  type="text" 
                  name="search"
                  placeholder="Search by location, bank name" 
                  className="w-full bg-transparent border-none outline-none text-[14px] font-medium text-[#45556C] placeholder-[#626A78]"
                />
              </div>
            </div>

            {/* Auction Type */}
            <div className="flex items-center px-2 h-[48px]">
              <CustomDropdown 
                name="type" 
                placeholder="Auction type" 
                options={[
                  { value: 'bank', label: 'Bank Auction' },
                  { value: 'drt', label: 'DRT Auction' },
                  { value: 'private', label: 'Private Auction' },
                  { value: 'government', label: 'Government Auction' }
                ]}
                className="h-full"
              />
            </div>

            {/* Divider */}
            <div className="hidden md:block w-[1px] h-[24px] bg-[#D0D3D9]"></div>

            {/* Price */}
            <div className="flex items-center px-2 h-[48px]">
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
                className="h-full"
              />
            </div>

            {/* Search Button */}
            <button type="submit" className="flex items-center justify-center gap-[8px] h-[48px] px-[24px] border border-[#0E9B00] rounded-[8px] hover:bg-[#0E9B00] group transition-colors whitespace-nowrap w-full md:w-auto">
              <svg width="16" height="16" viewBox="0 0 18 18" fill="none" className="text-[#0E9B00] group-hover:text-white transition-colors" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><circle cx="8" cy="8" r="6"/><path d="M12.5 12.5L16 16"/></svg>
              <span className="text-[14px] font-semibold text-[#0E9B00] group-hover:text-white transition-colors">Search</span>
            </button>
            
          </form>

        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-4 lg:px-[80px] py-16">

        {/* Buy Ability Calculator */}
        {/* <section className="mb-20">
          <BuyAbilityCalculator />
        </section> */}

        {/* Live & Upcoming Auctions */}
        <section className="mb-20">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-8 gap-4">
            <h2 className="text-[32px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">Live & Upcoming Auctions</h2>
            <Link href="/auction/search?status=upcoming" className="text-[14px] font-semibold text-[#0E9B00] hover:underline">View all</Link>
          </div>
          {loading ? (
            <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">Loading auctions...</div>
          ) : upcomingAuctions.length === 0 ? (
            <div className="bg-[#F8F9FA] dark:bg-slate-800/50 rounded-[12px] py-[40px] text-center text-[14px] font-medium text-[#626A78] dark:text-slate-400">No upcoming auctions found at the moment.</div>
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
            <h2 className="text-[32px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">Top Banks & Institutions</h2>
            <Link href="/banks" className="text-[14px] font-semibold text-[#0E9B00] hover:underline">View all</Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-[24px]">
            {/* Bank Card 1 */}
            <div className="bg-white dark:bg-slate-900 rounded-[16px] p-[20px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.06)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-3 cursor-pointer">
              <img src="https://www.google.com/s2/favicons?sz=128&domain=onlinesbi.sbi" alt="State Bank of India" className="w-[60px] h-[60px] object-contain rounded-full border border-[#E6E9ED] p-1 bg-white" />
              <div className="text-center">
                <h3 className="text-[14px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">State Bank of India</h3>
                <p className="text-[12px] font-medium text-[#626A78] dark:text-slate-400 mt-1">48 Properties</p>
              </div>
            </div>
            {/* Bank Card 2 */}
            <div className="bg-white dark:bg-slate-900 rounded-[16px] p-[20px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.06)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-3 cursor-pointer">
              <img src="https://www.google.com/s2/favicons?sz=128&domain=bankofbaroda.in" alt="Bank of Baroda" className="w-[60px] h-[60px] object-contain rounded-full border border-[#E6E9ED] p-1 bg-white" />
              <div className="text-center">
                <h3 className="text-[14px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">Bank of Baroda</h3>
                <p className="text-[12px] font-medium text-[#626A78] dark:text-slate-400 mt-1">36 Properties</p>
              </div>
            </div>
            {/* Bank Card 3 */}
            <div className="bg-white dark:bg-slate-900 rounded-[16px] p-[20px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.06)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-3 cursor-pointer">
              <img src="https://www.google.com/s2/favicons?sz=128&domain=canarabank.com" alt="Canara Bank" className="w-[60px] h-[60px] object-contain rounded-full border border-[#E6E9ED] p-1 bg-white" />
              <div className="text-center">
                <h3 className="text-[14px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">Canara Bank</h3>
                <p className="text-[12px] font-medium text-[#626A78] dark:text-slate-400 mt-1">28 Properties</p>
              </div>
            </div>
            {/* Bank Card 4 */}
            <div className="bg-white dark:bg-slate-900 rounded-[16px] p-[20px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.06)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-3 cursor-pointer">
              <img src="https://www.google.com/s2/favicons?sz=128&domain=axisbank.com" alt="Axis Bank" className="w-[60px] h-[60px] object-contain rounded-full border border-[#E6E9ED] p-1 bg-white" />
              <div className="text-center">
                <h3 className="text-[14px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">Axis Bank</h3>
                <p className="text-[12px] font-medium text-[#626A78] dark:text-slate-400 mt-1">24 Properties</p>
              </div>
            </div>
            {/* Bank Card 5 */}
            <div className="bg-white dark:bg-slate-900 rounded-[16px] p-[20px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.06)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-3 cursor-pointer">
              <img src="https://www.google.com/s2/favicons?sz=128&domain=icicibank.com" alt="ICICI Bank" className="w-[60px] h-[60px] object-contain rounded-full border border-[#E6E9ED] p-1 bg-white" />
              <div className="text-center">
                <h3 className="text-[14px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">ICICI Bank</h3>
                <p className="text-[12px] font-medium text-[#626A78] dark:text-slate-400 mt-1">22 Properties</p>
              </div>
            </div>
          </div>
        </section>

        {/* Newly Added Auctions */}
        <section className="mb-20">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-[32px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">Newly Added Auctions</h2>
            <Link href="/auction/search?sort=recent" className="text-[14px] font-semibold text-[#0E9B00] hover:underline">View all</Link>
          </div>
          {loading ? (
            <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">Loading auctions...</div>
          ) : newlyAdded.length === 0 ? (
            <div className="bg-[#F8F9FA] dark:bg-slate-800/50 rounded-[12px] py-[40px] text-center text-[14px] font-medium text-[#626A78] dark:text-slate-400">No recent auctions found.</div>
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
            <h2 className="text-[32px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">Sold Auctions</h2>
            <Link href="/auction/search?status=sold" className="text-[14px] font-semibold text-[#0E9B00] hover:underline">View all</Link>
          </div>
          {loading ? (
            <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">Loading auctions...</div>
          ) : soldAuctions.length === 0 ? (
            <div className="bg-[#F8F9FA] dark:bg-slate-800/50 rounded-[12px] py-[40px] text-center text-[14px] font-medium text-[#626A78] dark:text-slate-400">No sold auctions found.</div>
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
