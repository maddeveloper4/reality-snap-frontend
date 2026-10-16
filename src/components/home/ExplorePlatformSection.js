import { Wrench, Home, MapPin, Smile, Star } from 'lucide-react';
import React from 'react';
import Link from 'next/link';

export default function ExplorePlatformSection() {
  return (
    <div suppressHydrationWarning className="py-20 max-w-[1440px] mx-auto px-4 lg:px-20">
      <div className="text-center mb-12">
        <h2 className="text-[28px] md:text-[32px] font-extrabold mb-2" style={{ color: 'var(--rt-text-primary)' }}>Explore Our Platform</h2>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 mb-20">
        {/* Featured Left Card - Vendors */}
        <Link
          href="/vendors"
          className="flex-[1.5] rounded-[24px] p-8 md:p-10 flex flex-col justify-between hover:shadow-xl transition-shadow min-h-[420px] relative overflow-hidden group"
          style={{ background: 'var(--rt-bg-section)', border: '1px solid var(--rt-border)' }}
        >
          <div className="absolute inset-0 bg-[url('https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/vendor-marketplace.jpg')] bg-cover bg-right z-0 transition-transform duration-700 group-hover:scale-105"></div>
          <div className="absolute inset-0 w-full md:w-3/4 z-0" style={{ background: 'linear-gradient(to right, var(--rt-bg-section) 40%, transparent)' }}></div>

          <div className="relative z-10 w-full max-w-sm">
            <h3 className="text-2xl font-bold mb-3" style={{ color: 'var(--rt-text-primary)' }}>Vendors Marketplace</h3>
            <p className="mb-6 leading-relaxed text-[15px]" style={{ color: 'var(--rt-text-secondary)' }}>Property management, interiors, vastu, furniture, electrical, decor, flooring &amp; tiles.</p>
            <div className="flex flex-col gap-3 mb-8">
              <span className="flex items-center gap-2 font-bold text-[13px]" style={{ color: 'var(--rt-green)' }}><Wrench style={{ color: 'var(--rt-green)' }}/> 1200+ Verified Vendors</span>
              <span className="flex items-center gap-2 font-bold text-[13px]" style={{ color: 'var(--rt-green)' }}><Wrench style={{ color: 'var(--rt-green)' }}/> Transparent Pricing</span>
              <span className="flex items-center gap-2 font-bold text-[13px]" style={{ color: 'var(--rt-green)' }}><Wrench style={{ color: 'var(--rt-green)' }}/> Quality Services</span>
            </div>
            <button
              className="text-white px-6 py-2.5 rounded-lg font-bold shadow text-sm w-max transition-colors"
              style={{ background: 'var(--rt-green)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--rt-green-active)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--rt-green)'}
            >
              Explore Marketplace
            </button>
          </div>
        </Link>

        {/* Right Stacked Cards */}
        <div suppressHydrationWarning className="flex-1 flex flex-col gap-4">
          {[
            { href: '/brokers', img: 'explore-brokers.png', title: 'Verified Agents', desc: 'Connect with verified real estate agents, browse active listings, and get expert guidance.' },
            { href: '/auction', img: 'explore-auction.png', title: 'Auction Properties', desc: 'Discover verified bank and DRT auction properties. Find high-value investment opportunities...' },
            { href: '/ai/valuation', img: 'explore-ai.png', title: 'AI Scoring & Insights', desc: 'Make smarter property decisions with AI insights. Fair market valuation, investment scoring, and rental forecast.' },
          ].map(item => (
            <Link
              key={item.href}
              href={item.href}
              suppressHydrationWarning
              className="rounded-[24px] p-3 flex items-center justify-between hover:-translate-y-1 transition-transform group flex-1"
              style={{ background: 'var(--rt-bg-card)', border: '1px solid var(--rt-border)' }}
            >
              <div suppressHydrationWarning className="flex items-center gap-5">
                <img
                  src={`https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com/static-assets/images/${item.img}`}
                  alt={item.title}
                  className="w-[132px] h-[120px] rounded-[16px] object-cover flex-shrink-0"
                />
                <div suppressHydrationWarning>
                  <h3 suppressHydrationWarning className="text-[17px] font-bold mb-1" style={{ color: 'var(--rt-text-primary)' }}>{item.title}</h3>
                  <p suppressHydrationWarning className="text-[13px] leading-snug max-w-[280px] line-clamp-2" style={{ color: 'var(--rt-text-secondary)' }}>{item.desc}</p>
                </div>
              </div>
              <span className="hidden md:block text-2xl font-light pr-4 transition-colors" style={{ color: 'var(--rt-text-tertiary)' }}>›</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Stats Cards Section */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
        {[
          { icon: <Home size={20} />, value: '50,000+', label: 'Properties Listed' },
          { icon: <MapPin size={20} />, value: '30+', label: 'Prime Locations' },
          { icon: <Smile size={20} />, value: '10,000+', label: 'Happy Buyers' },
          { icon: <Star size={20} />, value: '5,000+', label: 'Verified Agents' },
        ].map(stat => (
          <div
            key={stat.label}
            className="p-8 rounded-[24px] shadow-[0_48px_80px_0_rgba(17,12,46,0.15)] flex flex-col items-center justify-center text-center"
            style={{ background: 'var(--rt-bg-card)', border: '1px solid var(--rt-border)' }}
          >
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center mb-4"
              style={{ background: 'color-mix(in srgb, var(--rt-green-active) 12%, transparent)', color: 'var(--rt-green-active)' }}
            >
              {stat.icon}
            </div>
            <p className="text-2xl md:text-[28px] font-extrabold mb-1" style={{ color: 'var(--rt-text-primary)' }}>{stat.value}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--rt-text-tertiary)' }}>{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Tools & Decision Engine Bar */}
      <div className="mt-14 p-6 sm:p-8 rounded-[24px] bg-slate-50 dark:bg-[#14223A] border border-slate-200 dark:border-white/10 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Smart Decision & Market Tools</h3>
            <p className="text-xs text-slate-500 dark:text-[#B4BFBA]">Analyze loans, run AI valuations, evaluate market growth, and compare listings with 1-click.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/post-requirement?purpose=sell" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/15 text-slate-800 dark:text-white text-xs font-bold transition-all shadow-sm w-fit">
              <span>Sell Property</span>
            </Link>
            <Link href="/post-requirement" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0E9B00] hover:bg-[#0c8500] text-white text-xs font-bold transition-all shadow-sm w-fit">
              <span>Post Requirement</span>
              <span>→</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            href="/ai/valuation"
            className="p-4 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#0E9B00] transition-all group flex flex-col justify-between"
          >
            <div>
              <span className="text-xs font-bold text-[#0E9B00] uppercase tracking-wider block mb-1">AI Intelligence</span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1 group-hover:text-[#0E9B00] transition-colors">
                AI Valuation & Scoring
              </h4>
              <p className="text-xs text-slate-500 dark:text-[#B4BFBA] leading-relaxed">
                Fair market value, 0-100 investment score, 5-year growth, and rental yield.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#0E9B00] mt-3 inline-flex items-center gap-1">
              Run AI Report →
            </span>
          </Link>

          <Link
            href="/ai/emi-calculator"
            className="p-4 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#0E9B00] transition-all group flex flex-col justify-between"
          >
            <div>
              <span className="text-xs font-bold text-[#0E9B00] uppercase tracking-wider block mb-1">Financial Tool</span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1 group-hover:text-[#0E9B00] transition-colors">
                Home Loan EMI Calculator
              </h4>
              <p className="text-xs text-slate-500 dark:text-[#B4BFBA] leading-relaxed">
                Estimate monthly amortization, interest outlays, and top bank interest rates.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#0E9B00] mt-3 inline-flex items-center gap-1">
              Calculate EMI →
            </span>
          </Link>

          <Link
            href="/compare"
            className="p-4 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#0E9B00] transition-all group flex flex-col justify-between"
          >
            <div>
              <span className="text-xs font-bold text-[#0E9B00] uppercase tracking-wider block mb-1">Side-by-Side</span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1 group-hover:text-[#0E9B00] transition-colors">
                Compare Properties
              </h4>
              <p className="text-xs text-slate-500 dark:text-[#B4BFBA] leading-relaxed">
                Directly compare pricing per sqft, configurations, and amenities side-by-side.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#0E9B00] mt-3 inline-flex items-center gap-1">
              Open Comparison →
            </span>
          </Link>

          <Link
            href="/design/logos"
            className="p-4 rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#0E9B00] transition-all group flex flex-col justify-between"
          >
            <div>
              <span className="text-xs font-bold text-[#0E9B00] uppercase tracking-wider block mb-1">Brand Identity</span>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1 group-hover:text-[#0E9B00] transition-colors">
                Reality Snap Logo Options
              </h4>
              <p className="text-xs text-slate-500 dark:text-[#B4BFBA] leading-relaxed">
                Review the 4 brand identity variants and switch active logo live.
              </p>
            </div>
            <span className="text-xs font-semibold text-[#0E9B00] mt-3 inline-flex items-center gap-1">
              View Showcase →
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
