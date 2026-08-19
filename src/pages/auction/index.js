import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import FloatingSearchBar from '@/components/common/FloatingSearchBar';
import { auctionAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { CITY } from '@/utils/locations';
import { FiMapPin, FiSearch, FiChevronDown, FiClock, FiCalendar, FiArrowRight, FiTag } from 'react-icons/fi';
import { MdAccountBalance, MdGavel } from 'react-icons/md';

// --- Countdown Timer Component ---
function CountdownTimer({ targetDate, live }) {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    const calc = () => {
      const diff = new Date(targetDate) - new Date();
      if (diff <= 0) return setTimeLeft({ d: 0, h: 0, m: 0, s: 0 });
      setTimeLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    calc();
    const t = setInterval(calc, 1000);
    return () => clearInterval(t);
  }, [targetDate]);

  const pad = (n) => String(n).padStart(2, '0');
  const color = live ? 'text-red-500' : 'text-[#0E9B00]';

  return (
    <span className={`text-xs font-bold tracking-wider ${color} flex items-center gap-1`}>
      <FiClock size={11} />
      {timeLeft.d}d : {pad(timeLeft.h)}h : {pad(timeLeft.m)}m : {pad(timeLeft.s)}s
    </span>
  );
}

// --- Auction Card (Large) ---
function AuctionCardLarge({ item, idx }) {
  const isLive = item.status === 'live' || idx === 0;
  const targetDate = isLive
    ? new Date(Date.now() + 2 * 86400000 + 14 * 3600000)
    : new Date(Date.now() + (15 + idx * 5) * 86400000);

  const imgUrl = item.images?.[0]?.url || '';

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-lg transition-shadow duration-300 flex flex-col group">
      {/* Image */}
      <div className="h-52 bg-slate-200 relative overflow-hidden">
        <img
          src={imgUrl}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Status Badge */}
        <div className="absolute top-3 left-3 flex gap-2">
          {isLive ? (
            <span className="px-3 py-1 text-[10px] font-bold tracking-widest rounded-full uppercase bg-red-500 text-white flex items-center gap-1.5 shadow-md">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse inline-block" />
              Live Auction
            </span>
          ) : (
            <span className="px-3 py-1 text-[10px] font-bold tracking-widest rounded-full uppercase bg-slate-800/80 text-white shadow-md">
              Upcoming
            </span>
          )}
        </div>
        {/* Date Badge */}
        <div className="absolute top-3 right-3 px-3 py-1 text-[10px] font-bold rounded-full bg-white/90 backdrop-blur-sm text-[#1D293D] shadow flex items-center gap-1">
          <FiCalendar size={10} />
          {new Date(item.startTime || targetDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </div>
        {/* Auction type tag */}
        {item.auctionType && (
          <div className="absolute bottom-3 left-3 px-2 py-0.5 text-[9px] font-bold bg-blue-600 text-white rounded-full uppercase tracking-wide">
            {item.auctionType}
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-5 flex-1 flex flex-col">
        <h3 className="font-bold text-[#1D293D] text-base mb-1.5 line-clamp-2 leading-snug">{item.title || 'Auction Property'}</h3>

        <div className="flex items-center gap-1.5 text-sm text-[#4B566B] mb-1.5">
          <FiMapPin className="text-[#0E9B00] shrink-0" size={13} />
          <span className="truncate">{item.locality || item.city || 'Hyderabad'}</span>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-[#626A78] font-medium mb-4">
          <MdAccountBalance className="text-blue-500 shrink-0" size={13} />
          {item.bankName || 'State Bank of India'}
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4 pt-4 border-t border-slate-100">
          <div>
            <p className="text-[10px] text-[#626A78] uppercase tracking-wider mb-0.5">Reserve Price</p>
            <p className="font-bold text-[#1D293D] text-base">{formatPrice(item.startingBid || item.reservePrice || 37500000)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-[#626A78] uppercase tracking-wider mb-0.5">EMD Amount</p>
            <p className="font-bold text-[#1D293D] text-sm mt-0.5">{formatPrice((item.startingBid || 37500000) * 0.1)}</p>
          </div>
        </div>

        <div className="mt-auto pt-3 flex items-center justify-between border-t border-slate-100">
          <CountdownTimer targetDate={targetDate} live={isLive} />
          <Link
            href={`/auction/${item._id || '#'}`}
            className="px-4 py-1.5 border border-[#0E9B00] text-[#0E9B00] rounded-lg text-xs font-bold hover:bg-[#ECFCE6] transition-colors flex items-center gap-1"
          >
            View Details <FiArrowRight size={11} />
          </Link>
        </div>
      </div>
    </div>
  );
}

// --- Auction Card (Small) ---
function AuctionCardSmall({ item, idx, sold }) {
  const imgUrl = item.images?.[0]?.url || '';
  const price = sold
    ? (item.startingBid || item.reservePrice || 15000000) * 1.15
    : item.startingBid || item.reservePrice || 15000000;

  return (
    <Link href={`/auction/${item._id || '#'}`}>
      <div className={`bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-all duration-300 group ${sold ? 'opacity-80' : ''}`}>
        <div className="h-36 bg-slate-200 relative overflow-hidden">
          <img
            src={imgUrl}
            alt={item.title}
            className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${sold ? 'grayscale' : ''}`}
          />
          {sold ? (
            <>
              <div className="absolute inset-0 bg-black/20" />
              <div className="absolute top-2 left-2 px-2 py-0.5 text-[9px] font-bold tracking-widest rounded-full bg-[#1D293D] text-white uppercase">Sold</div>
            </>
          ) : (
            <div className="absolute top-2 left-2 px-2 py-0.5 text-[9px] font-bold tracking-widest rounded-full bg-white text-[#1D293D] shadow-sm uppercase">Upcoming</div>
          )}
        </div>

        <div className="p-4">
          <h3 className="font-bold text-[#1D293D] text-sm mb-1.5 truncate">{item.title || 'Auction Property'}</h3>
          <div className="flex items-center gap-1 text-xs text-[#4B566B] mb-1.5 truncate">
            <FiMapPin className={`shrink-0 ${sold ? 'text-slate-400' : 'text-[#0E9B00]'}`} size={11} />
            {item.locality || item.city || 'Hyderabad'}
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-[#626A78] font-medium mb-3 truncate">
            <MdAccountBalance className={`shrink-0 ${sold ? 'text-slate-400' : 'text-orange-500'}`} size={11} />
            {item.bankName || 'Bank of Baroda'}
          </div>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[9px] text-[#626A78] uppercase tracking-wide mb-0.5">{sold ? 'Sold Price' : 'Reserve Price'}</p>
              <p className="font-bold text-[#1D293D] text-sm">{formatPrice(price)}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] text-[#626A78] uppercase tracking-wide mb-0.5">Auction Date</p>
              <p className="font-bold text-[#1D293D] text-xs">
                {new Date(item.startTime || Date.now() + (sold ? -30 : 15) * 86400000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}

// --- Main Page ---
export default function AuctionPage() {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [auctionType, setAuctionType] = useState('');
  const [priceRange, setPriceRange] = useState('');

  useEffect(() => { fetchAuctions(); }, []);

  const fetchAuctions = async () => {
    setLoading(true);
    try {
      const { data } = await auctionAPI.getAll({ city: CITY, limit: 12 });
      setAuctions(data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Section splits
  const liveUpcoming = auctions.slice(0, 3);
  const newlyAdded = auctions.slice(3, 7);
  const soldAuctions = auctions.slice(7, 11);

  const bankInstitutions = [
    { name: 'State Bank of India', count: 430, color: '#1A73E8', icon: '🏦' },
    { name: 'Bank of Baroda', count: 94, color: '#FF6600', icon: '🏛️' },
    { name: 'Canara Bank', count: 120, color: '#0055A5', icon: '🏢' },
    { name: 'Axis Bank', count: 64, color: '#AE275F', icon: '🏗️' },
    { name: 'ICICI Bank', count: 83, color: '#F03020', icon: '🏣' },
  ];

  return (
    <>
      <Head>
        <title>Property Auctions – Reality Snap | Bank & DRT Auction Listings</title>
        <meta name="description" content="Browse live and upcoming bank auction properties. Find verified properties from SBI, HDFC, Axis Bank and more at the best reserve prices." />
      </Head>

      <div className="bg-[#F7F9FC] min-h-screen">

      {/* ── Hero ── */}
      <section className="relative w-full h-[500px] overflow-hidden">
        {/* BG image */}
        <img
          src="/images/auction-hero.jpg"
          alt="Auction hero"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/85 via-slate-900/60 to-slate-900/20" />

        {/* Hero Content — centered in normal flow */}
        <div className="relative z-10 h-full flex flex-col items-center justify-center px-6">
          <div className="w-full max-w-5xl mx-auto flex flex-col items-start">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white px-4 py-1.5 rounded-full text-xs font-bold mb-5 border border-white/20">
              <MdGavel size={14} /> Bank &amp; DRT Auction Properties
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-3 leading-tight drop-shadow-lg">
              Find Great Properties<br />at Best Prices
            </h1>
            <p className="text-base text-white/80 mb-8 max-w-xl">
              Explore verified bank, DRT and private auction properties. Transparent process, guaranteed titles.
            </p>

            {/* Search Bar — wrapped in FloatingSearchBar for sticky float on scroll */}
            <FloatingSearchBar
              stickyContent={
                <div className="flex items-center gap-2 w-full">
                  <div className="flex-1 flex items-center px-3 border border-slate-200 rounded-lg bg-slate-50">
                    <FiSearch className="text-slate-400 shrink-0 mr-2" size={15} />
                    <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Search by location, bank or property type..." className="w-full py-2 bg-transparent text-sm focus:outline-none text-[#1D293D]" />
                  </div>
                  <button onClick={fetchAuctions} className="px-6 py-2 bg-[#0E9B00] text-white font-bold rounded-lg text-sm hover:bg-[#0c8700] transition-colors flex items-center gap-1"><FiSearch size={14}/> Search</button>
                </div>
              }
            >
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl flex flex-col md:flex-row items-stretch overflow-hidden border border-slate-100">
                <div className="flex-1 flex items-center px-4 py-1 border-b md:border-b-0 md:border-r border-slate-100">
                  <FiSearch className="text-slate-400 shrink-0 mr-3" size={18} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Search by location, bank or property type..."
                    className="w-full py-3 bg-transparent text-sm focus:outline-none text-[#1D293D] placeholder-slate-400"
                  />
                </div>
                <div className="w-full md:w-44 relative border-b md:border-b-0 md:border-r border-slate-100">
                  <select
                    value={auctionType}
                    onChange={e => setAuctionType(e.target.value)}
                    className="w-full h-full appearance-none pl-4 pr-9 py-3 bg-transparent text-sm text-[#1D293D] focus:outline-none cursor-pointer"
                  >
                    <option value="">Auction Type</option>
                    <option value="bank">Bank Auction</option>
                    <option value="drt">DRT Auction</option>
                    <option value="private">Private Auction</option>
                  </select>
                  <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                </div>
                <div className="w-full md:w-36 relative border-b md:border-b-0 md:border-r border-slate-100">
                  <select
                    value={priceRange}
                    onChange={e => setPriceRange(e.target.value)}
                    className="w-full h-full appearance-none pl-4 pr-9 py-3 bg-transparent text-sm text-[#1D293D] focus:outline-none cursor-pointer"
                  >
                    <option value="">Price</option>
                    <option value="0-50L">Under 50L</option>
                    <option value="50L-1Cr">50L – 1Cr</option>
                    <option value="1Cr+">1Cr+</option>
                  </select>
                  <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={14} />
                </div>
                <button
                  onClick={fetchAuctions}
                  className="px-8 py-3 bg-[#0E9B00] text-white font-bold text-sm hover:bg-[#0c8700] transition-colors flex items-center justify-center gap-2 shrink-0"
                >
                  <FiSearch size={16} /> Search
                </button>
              </div>
            </FloatingSearchBar>
          </div>
        </div>
      </section>

        {/* ── Main Content ── */}
        <div className="max-w-[1200px] mx-auto px-4 py-12 space-y-14">

          {loading ? (
            <div className="grid md:grid-cols-3 gap-6 py-8">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
                  <div className="h-52 bg-slate-200" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                    <div className="h-3 bg-slate-100 rounded w-2/3" />
                    <div className="flex justify-between pt-4 border-t border-slate-100">
                      <div className="h-6 bg-slate-200 rounded w-28" />
                      <div className="h-6 bg-slate-100 rounded w-20" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : auctions.length === 0 ? (
            <div className="text-center py-24 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <MdGavel className="mx-auto text-slate-300 mb-4" size={52} />
              <p className="text-lg font-bold text-[#1D293D] mb-2">No Auctions Found</p>
              <p className="text-sm text-[#626A78]">Try adjusting your filters or check back later.</p>
            </div>
          ) : (
            <>
              {/* ── Live & Upcoming ── */}
              {liveUpcoming.length > 0 && (
                <section>
                  <div className="flex justify-between items-end mb-6 pb-3 border-b-2 border-slate-200">
                    <div>
                      <h2 className="text-2xl font-extrabold text-[#1D293D] flex items-center gap-2">
                        <span className="w-2 h-6 bg-red-500 rounded-full inline-block animate-pulse" />
                        Live &amp; Upcoming Auctions
                      </h2>
                      <p className="text-sm text-[#626A78] mt-0.5">Bid in real-time or register for upcoming auctions</p>
                    </div>
                    <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline flex items-center gap-1">
                      View all <FiArrowRight size={14} />
                    </Link>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {liveUpcoming.map((item, idx) => (
                      <AuctionCardLarge key={item._id || idx} item={item} idx={idx} />
                    ))}
                  </div>
                </section>
              )}

              {/* ── Top Banks ── */}
              <section>
                <div className="flex justify-between items-end mb-6 pb-3 border-b-2 border-slate-200">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#1D293D]">Top Banks &amp; Institutions</h2>
                    <p className="text-sm text-[#626A78] mt-0.5">Browse verified auction listings by lender</p>
                  </div>
                  <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline flex items-center gap-1">
                    View all <FiArrowRight size={14} />
                  </Link>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                  {bankInstitutions.map((bank, i) => (
                    <button
                      key={i}
                      className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col items-center text-center hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group"
                    >
                      <div
                        className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl mb-3 shadow-sm group-hover:scale-105 transition-transform"
                        style={{ background: `${bank.color}18` }}
                      >
                        <MdAccountBalance style={{ color: bank.color }} size={28} />
                      </div>
                      <h4 className="font-bold text-[#1D293D] text-xs mb-1 leading-tight">{bank.name}</h4>
                      <p className="text-xs font-medium text-[#0E9B00]">{bank.count} Properties</p>
                    </button>
                  ))}
                </div>
              </section>

              {/* ── Newly Added ── */}
              {newlyAdded.length > 0 && (
                <section>
                  <div className="flex justify-between items-end mb-6 pb-3 border-b-2 border-slate-200">
                    <div>
                      <h2 className="text-2xl font-extrabold text-[#1D293D] flex items-center gap-2">
                        <FiTag className="text-blue-500" size={20} />
                        Newly Added Auctions
                      </h2>
                      <p className="text-sm text-[#626A78] mt-0.5">Fresh listings added this week</p>
                    </div>
                    <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline flex items-center gap-1">
                      View all <FiArrowRight size={14} />
                    </Link>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {newlyAdded.map((item, idx) => (
                      <AuctionCardSmall key={item._id || idx} item={item} idx={idx} sold={false} />
                    ))}
                  </div>
                </section>
              )}

              {/* ── Sold Auctions ── */}
              {soldAuctions.length > 0 && (
                <section>
                  <div className="flex justify-between items-end mb-6 pb-3 border-b-2 border-slate-200">
                    <div>
                      <h2 className="text-2xl font-extrabold text-[#1D293D]">Sold Auctions</h2>
                      <p className="text-sm text-[#626A78] mt-0.5">Recently sold — see final prices for reference</p>
                    </div>
                    <Link href="#" className="text-sm font-bold text-[#0E9B00] hover:underline flex items-center gap-1">
                      View all <FiArrowRight size={14} />
                    </Link>
                  </div>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {soldAuctions.map((item, idx) => (
                      <AuctionCardSmall key={item._id || idx} item={item} idx={idx} sold={true} />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>

      </div>
    </>
  );
}
