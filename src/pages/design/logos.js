import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Logo from '@/components/layout/Logo';
import { Check, ArrowLeft, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

export default function LogoShowcasePage() {
  const [selectedVariant, setSelectedVariant] = useState(1);

  useEffect(() => {
    const saved = localStorage.getItem('reality_snap_logo_variant');
    if (saved) setSelectedVariant(Number(saved));
  }, []);

  const handleSelect = (v) => {
    setSelectedVariant(v);
    localStorage.setItem('reality_snap_logo_variant', v.toString());
    toast.success(`Option ${v} selected as site logo! Refreshing header.`);
    setTimeout(() => {
      window.location.reload();
    }, 600);
  };

  const variants = [
    {
      id: 1,
      name: 'Option 1: Modern Geometric Hybrid (Recommended)',
      desc: 'Architectural roofline apex paired with camera snap aperture dot. Balanced, contemporary, and highly legible.',
      bestFor: 'General marketplace branding, app icon, favicon',
    },
    {
      id: 2,
      name: 'Option 2: Minimal Horizon Wordmark',
      desc: 'Clean geometric emblem with negative space roof peak. Lightweight, modern, and uncluttered.',
      bestFor: 'Minimalist corporate identity, light & dark navigation',
    },
    {
      id: 3,
      name: 'Option 3: Precision Compass Navigator',
      desc: 'Modernized evolution of the current compass mark with bold uppercase typography.',
      bestFor: 'Map-first interfaces, geographic orientation',
    },
    {
      id: 4,
      name: 'Option 4: Luxury Monogram Crest',
      desc: 'Interlocking RS monogram within a structural shield. Conveys institutional trust and high-end luxury.',
      bestFor: 'High-net-worth real estate, luxury project brochures',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F4F6F9] dark:bg-[#0B162B] text-slate-800 dark:text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <Head>
        <title>Brand Identity & Logo Options · Reality Snap</title>
      </Head>

      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-[#0E9B00] hover:underline">
            <ArrowLeft size={16} /> Back to Marketplace
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#ECFCE6] text-[#0E9B00] rounded-full text-xs font-bold">
            <Sparkles size={14} /> Stakeholder Review Mode
          </div>
        </div>

        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white mb-3 tracking-tight">
            Reality Snap — Logo Proposals
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Choose from the 4 proposed brand identity marks below. Click <strong>"Set as Site Logo"</strong> to immediately preview it across the live navbar, footer, and platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {variants.map((item) => (
            <div
              key={item.id}
              className={`bg-white dark:bg-[#14223A] rounded-3xl p-6 sm:p-8 border-2 transition-all shadow-md flex flex-col justify-between ${
                selectedVariant === item.id
                  ? 'border-[#0E9B00] ring-4 ring-[#0E9B00]/10 shadow-xl'
                  : 'border-slate-200 dark:border-white/10 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Variant {item.id}</span>
                  {selectedVariant === item.id && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#0E9B00] text-white">
                      <Check size={12} /> Active Site Logo
                    </span>
                  )}
                </div>

                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{item.name}</h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 leading-relaxed">{item.desc}</p>

                {/* Previews in Light & Dark mode boxes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                  {/* Light Mode Box */}
                  <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col items-center justify-center min-h-[90px] shadow-sm">
                    <span className="text-[10px] font-bold text-slate-400 uppercase mb-2">Light Background</span>
                    <Logo height={32} variant={item.id} />
                  </div>
                  {/* Dark Mode Box */}
                  <div className="bg-[#0B162B] border border-slate-800 rounded-xl p-5 flex flex-col items-center justify-center min-h-[90px] shadow-inner">
                    <span className="text-[10px] font-bold text-slate-500 uppercase mb-2">Dark Background</span>
                    <Logo height={32} variant={item.id} />
                  </div>
                </div>

                <div className="bg-slate-50 dark:bg-white/5 rounded-xl p-3 text-xs text-slate-500 dark:text-slate-400 mb-6">
                  <strong>Best suited for:</strong> {item.bestFor}
                </div>
              </div>

              <button
                onClick={() => handleSelect(item.id)}
                className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                  selectedVariant === item.id
                    ? 'bg-[#0E9B00] text-white shadow-md hover:bg-[#0C8500]'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#ECFCE6] hover:text-[#0E9B00]'
                }`}
              >
                {selectedVariant === item.id ? 'Currently Active' : 'Select as Site Logo'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
