import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { auctionAPI } from '@/services/api';
import AuctionCard from '@/components/auction/AuctionCard';
import ImageWithFallback from '@/components/common/ImageWithFallback';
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

  // Mock banks data with real logos
  const topBanks = [
    { name: 'State Bank of India', props: 42, logo: 'https://logo.clearbit.com/sbi.co.in' },
    { name: 'Bank of Baroda', props: 26, logo: 'https://logo.clearbit.com/bankofbaroda.in' },
    { name: 'Canara Bank', props: 23, logo: 'https://logo.clearbit.com/canarabank.com' },
    { name: 'Axis Bank', props: 14, logo: 'https://logo.clearbit.com/axisbank.com' },
    { name: 'ICICI Bank', props: 22, logo: 'https://logo.clearbit.com/icicibank.com' }
  ];

  return (
    <div className="bg-white dark:bg-slate-900 min-h-screen">
      <Head>
        <title>Reality Snap - Bank & DRT Auctions</title>
      </Head>
      
      {/* Hero Section */}
      <div className="relative min-h-[calc(100vh-72px)] pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden flex flex-col items-center justify-center text-center px-4">
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center" 
          style={{ backgroundImage: 'url("https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/auction-hero-bg.png")' }}
        >
          <div className="absolute inset-0 bg-black/40 mix-blend-multiply"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/60"></div>
        </div>
        
        <div className="relative z-10 w-full max-w-4xl mx-auto text-white">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 drop-shadow-md text-white">Find Great Properties at Best Prices</h1>
          <p className="text-lg text-white mb-10 drop-shadow max-w-2xl mx-auto">
            Explore bank, DRT and private auction properties. Verified listings. Transparent process.
          </p>
          <div className="w-full max-w-3xl mx-auto bg-white dark:bg-slate-900 rounded-2xl p-2 shadow-2xl">
            {/* Simple Mock Search Bar for Auction specific UI */}
            <div className="flex flex-col md:flex-row items-center gap-2 p-2">
              <input type="text" placeholder="Search by location, bank name..." className="flex-1 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-800 dark:text-slate-200 w-full focus:outline-none focus:ring-2 focus:ring-brand-500" />
              <select className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-800 dark:text-slate-200 w-full md:w-auto focus:outline-none focus:ring-2 focus:ring-brand-500">
                 <option value="">Auction Type</option>
                 <option value="bank">Bank e-Auction</option>
                 <option value="drt">DRT</option>
              </select>
              <select className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-slate-800 dark:text-slate-200 w-full md:w-auto focus:outline-none focus:ring-2 focus:ring-brand-500">
                 <option value="">Price</option>
                 <option value="under50">Under 50 Lakhs</option>
                 <option value="over50">Over 50 Lakhs</option>
              </select>
              <button className="bg-brand-600 text-white font-bold rounded-xl px-6 py-3 w-full md:w-auto flex items-center justify-center gap-2 hover:bg-brand-700 transition-colors">
                 Search
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16">
        
        {/* Buy Ability Calculator */}
        <section className="mb-20">
          <BuyAbilityCalculator />
        </section>

        {/* Live & Upcoming Auctions */}
        <section className="mb-20">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Live & Upcoming Auctions</h2>
            <Link href="/auction/search?status=upcoming" className="text-brand-600 font-bold text-sm hover:underline">View all</Link>
          </div>
          {loading ? (
             <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">Loading auctions...</div>
          ) : upcomingAuctions.length === 0 ? (
             <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-8 text-center border border-slate-100 dark:border-slate-800/50 text-slate-500 dark:text-slate-400">No upcoming auctions found at the moment.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingAuctions.slice(0, 3).map(auction => (
                <AuctionCard key={auction._id || auction.id} auction={auction} />
              ))}
            </div>
          )}
        </section>

        {/* Top Banks & Institutions */}
        <section className="mb-20">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Top Banks & Institutions</h2>
            <Link href="/banks" className="text-brand-600 font-bold text-sm hover:underline">View all</Link>
          </div>
          {/* Bank cards will be loaded here dynamically */}
        </section>

        {/* Newly Added Auctions */}
        <section className="mb-20">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Newly Added Auctions</h2>
            <Link href="/auction/search?sort=recent" className="text-brand-600 font-bold text-sm hover:underline">View all</Link>
          </div>
          {loading ? (
             <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">Loading auctions...</div>
          ) : newlyAdded.length === 0 ? (
             <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-8 text-center border border-slate-100 dark:border-slate-800/50 text-slate-500 dark:text-slate-400">No recent auctions found.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {newlyAdded.map(auction => (
                <AuctionCard key={auction._id || auction.id} auction={auction} />
              ))}
            </div>
          )}
        </section>

        {/* Sold Auctions */}
        <section className="mb-20">
          <div className="flex justify-between items-end mb-8">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Sold Auctions</h2>
            <Link href="/auction/search?status=sold" className="text-brand-600 font-bold text-sm hover:underline">View all</Link>
          </div>
          {loading ? (
             <div className="h-64 flex items-center justify-center text-slate-500 dark:text-slate-400">Loading auctions...</div>
          ) : soldAuctions.length === 0 ? (
             <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-8 text-center border border-slate-100 dark:border-slate-800/50 text-slate-500 dark:text-slate-400">No sold auctions found.</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
