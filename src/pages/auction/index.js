import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { auctionAPI } from '@/services/api';
import AuctionCard from '@/components/auction/AuctionCard';

import BuyAbilityCalculator from '@/components/auction/BuyAbilityCalculator';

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
          <div className="w-full max-w-[1000px] bg-white rounded-[16px] p-[24px] shadow-lg mt-4">
            
            <div className="flex flex-col md:flex-row items-center gap-[16px] w-full">
              
              {/* Main Search Inputs Wrapper */}
              <div className="flex flex-1 items-center bg-white border border-[#D0D3D9] rounded-[12px] h-[54px] relative">
                
                {/* Property Types Dropdown (Desktop only) */}
                <div className="hidden md:flex items-center gap-2 px-[16px] h-full border-r border-[#D0D3D9]">
                  <span className="text-[16px] font-semibold text-[#626A78]">City</span>
                  <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M1 1.5L6 6.5L11 1.5" stroke="#626A78" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                
                {/* Search by location */}
                <div className="flex flex-1 items-center gap-[10px] px-[16px] h-full">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="8" cy="8" r="6" stroke="#626A78" strokeWidth="1.5"/>
                    <path d="M12.5 12.5L16 16" stroke="#626A78" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  <input 
                    type="text" 
                    placeholder="Search by location, bank name" 
                    className="w-full bg-transparent border-none outline-none text-[16px] font-medium text-[#626A78] placeholder-[#626A78]"
                  />
                </div>
              </div>

              {/* Filters & Button Wrapper */}
              <div className="flex flex-col md:flex-row items-center gap-[16px] w-full md:w-auto">
                
                <div className="flex items-center h-[54px]">
                  {/* Auction Type */}
                  <div className="flex items-center justify-between gap-2 px-[16px] h-full min-w-[150px] border-y md:border-y-0 md:border-l border-[#D0D3D9] bg-white">
                    <span className="text-[16px] font-semibold text-[#626A78]">Auction type</span>
                    <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 1.5L6 6.5L11 1.5" stroke="#626A78" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  
                  {/* Price */}
                  <div className="flex items-center justify-between gap-2 px-[16px] h-full min-w-[120px] border-y md:border-y-0 md:border-l border-[#D0D3D9] bg-white">
                    <span className="text-[16px] font-semibold text-[#626A78]">Price</span>
                    <svg width="12" height="8" viewBox="0 0 12 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M1 1.5L6 6.5L11 1.5" stroke="#626A78" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>

                {/* Search Button */}
                <button className="flex items-center justify-center gap-[8px] h-[54px] px-[32px] w-full md:w-[145px] border border-[#0E9B00] rounded-[12px] shadow-[0px_1px_3px_rgba(0,0,0,0.1)] hover:bg-[#0E9B00] group transition-colors">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-[#0E9B00] group-hover:text-white transition-colors">
                    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M12.5 12.5L16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  <span className="text-[16px] font-semibold text-[#0E9B00] group-hover:text-white transition-colors">Search</span>
                </button>
              </div>

            </div>
          </div>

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
            <div>
              <h2 className="text-[32px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">Live & Upcoming Auctions</h2>
              {/* Toggles */}
              <div className="flex items-center gap-4 mt-4">
                <button className="text-[16px] font-semibold text-[#0E9B00] border-b-2 border-[#0E9B00] pb-1">All</button>
                <button className="text-[16px] font-medium text-[#626A78] hover:text-[#0E9B00] pb-1">Buy</button>
                <button className="text-[16px] font-medium text-[#626A78] hover:text-[#0E9B00] pb-1">Rent</button>
              </div>
            </div>
            <Link href="/auction/search?status=upcoming" className="text-[20px] font-semibold text-[#0E9B00] hover:underline">View all</Link>
          </div>
          {loading ? (
            <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">Loading auctions...</div>
          ) : upcomingAuctions.length === 0 ? (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-8 text-center border border-slate-100 dark:border-slate-800/50 text-slate-500 dark:text-slate-400">No upcoming auctions found at the moment.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[24px]">
              {upcomingAuctions.slice(0, 4).map(auction => (
                <AuctionCard key={auction._id || auction.id} auction={auction} />
              ))}
            </div>
          )}
        </section>

        {/* Top Banks & Institutions */}
        <section className="mb-20">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-[32px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">Top Banks & Institutions</h2>
            <Link href="/banks" className="text-[20px] font-semibold text-[#0E9B00] hover:underline">View all</Link>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-[24px]">
            {/* Bank Card 1 */}
            <div className="bg-white dark:bg-slate-900 rounded-[24px] p-[24px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.08)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-4 cursor-pointer">
              <img src="https://ui-avatars.com/api/?name=SBI&background=0B2047&color=fff&size=128&font-size=0.4" alt="SBI" className="w-[80px] h-[80px] object-contain rounded-full border border-slate-100" />
              <div className="text-center">
                <h3 className="text-[20px] font-semibold text-[#000000] dark:text-white leading-[1.5]">State Bank of India</h3>
                <p className="text-[16px] font-medium text-[#45556C] dark:text-slate-400">48 Properties</p>
              </div>
            </div>
            {/* Bank Card 2 */}
            <div className="bg-white dark:bg-slate-900 rounded-[24px] p-[24px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.08)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-4 cursor-pointer">
              <img src="https://ui-avatars.com/api/?name=BoB&background=0E9B00&color=fff&size=128&font-size=0.4" alt="Bank of Baroda" className="w-[80px] h-[80px] object-contain rounded-full border border-slate-100" />
              <div className="text-center">
                <h3 className="text-[20px] font-semibold text-[#000000] dark:text-white leading-[1.5]">Bank of Baroda</h3>
                <p className="text-[16px] font-medium text-[#45556C] dark:text-slate-400">32 Properties</p>
              </div>
            </div>
            {/* Bank Card 3 */}
            <div className="bg-white dark:bg-slate-900 rounded-[24px] p-[24px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.08)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-4 cursor-pointer">
              <img src="https://ui-avatars.com/api/?name=Canara&background=0B2047&color=fff&size=128&font-size=0.3" alt="Canara Bank" className="w-[80px] h-[80px] object-contain rounded-full border border-slate-100" />
              <div className="text-center">
                <h3 className="text-[20px] font-semibold text-[#000000] dark:text-white leading-[1.5]">Canara Bank</h3>
                <p className="text-[16px] font-medium text-[#45556C] dark:text-slate-400">24 Properties</p>
              </div>
            </div>
            {/* Bank Card 4 */}
            <div className="bg-white dark:bg-slate-900 rounded-[24px] p-[24px] flex flex-col items-center justify-center shadow-[0px_4px_16px_rgba(11,32,71,0.08)] border border-[#E6E9ED] hover:shadow-xl transition-shadow gap-4 cursor-pointer">
              <img src="https://ui-avatars.com/api/?name=ICICI&background=0E9B00&color=fff&size=128&font-size=0.35" alt="ICICI Bank" className="w-[80px] h-[80px] object-contain rounded-full border border-slate-100" />
              <div className="text-center">
                <h3 className="text-[20px] font-semibold text-[#000000] dark:text-white leading-[1.5]">ICICI Bank</h3>
                <p className="text-[16px] font-medium text-[#45556C] dark:text-slate-400">18 Properties</p>
              </div>
            </div>
          </div>
        </section>

        {/* Newly Added Auctions */}
        <section className="mb-20">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-[32px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">Newly Added Auctions</h2>
            <Link href="/auction/search?sort=recent" className="text-[20px] font-semibold text-[#0E9B00] hover:underline">View all</Link>
          </div>
          {loading ? (
            <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">Loading auctions...</div>
          ) : newlyAdded.length === 0 ? (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-8 text-center border border-slate-100 dark:border-slate-800/50 text-slate-500 dark:text-slate-400">No recent auctions found.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[24px]">
              {newlyAdded.map(auction => (
                <AuctionCard key={auction._id || auction.id} auction={auction} />
              ))}
            </div>
          )}
        </section>

        {/* Sold Auctions */}
        <section className="mb-20">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-[32px] font-bold text-[#0B2047] dark:text-white leading-[1.2]">Sold Auctions</h2>
            <Link href="/auction/search?status=sold" className="text-[20px] font-semibold text-[#0E9B00] hover:underline">View all</Link>
          </div>
          {loading ? (
            <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">Loading auctions...</div>
          ) : soldAuctions.length === 0 ? (
            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-8 text-center border border-slate-100 dark:border-slate-800/50 text-slate-500 dark:text-slate-400">No sold auctions found.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[24px]">
              {soldAuctions.map(auction => (
                <AuctionCard key={auction._id || auction.id} auction={auction} />
              ))}
            </div>
          )}
        </section>

      </div>
    </div>
  );
}
