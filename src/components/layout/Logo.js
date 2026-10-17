'use client';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

/**
 * Reality Snap Logo System
 * Supports 4 brand variants for stakeholder review and finalization:
 * 1. Modern Geometric Hybrid (Aperture + Roofline)
 * 2. Minimal Horizon Wordmark
 * 3. Precision Compass Badge
 * 4. Luxury Monogram Crest
 */
export default function Logo({
  height = 36,
  variant: propVariant,
  showTagline = false,
  className = '',
}) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [activeVariant, setActiveVariant] = useState(1);

  useEffect(() => {
    setMounted(true);
    // Check for query param or localStorage override for instant stakeholder testing
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const qVariant = urlParams.get('logoVariant');
      const savedVariant = localStorage.getItem('reality_snap_logo_variant');
      if (propVariant) {
        setActiveVariant(Number(propVariant));
      } else if (qVariant) {
        setActiveVariant(Number(qVariant));
      } else if (savedVariant) {
        setActiveVariant(Number(savedVariant));
      }
    }
  }, [propVariant]);

  if (!mounted) {
    return <span style={{ display: 'inline-block', height, width: 190 }} />;
  }

  const isDark = resolvedTheme === 'dark';
  const textColor = isDark ? '#FFFFFF' : '#0B2047';
  const brandEmerald = '#0E9B00';
  const scale = height / 40;

  // Variant 1: Modern Geometric Hybrid (Aperture + Roofline)
  if (activeVariant === 1) {
    return (
      <div className={`inline-flex items-center gap-2.5 select-none ${className}`} style={{ height }}>
        <svg
          width={Math.round(38 * scale)}
          height={Math.round(38 * scale)}
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0"
        >
          <rect width="36" height="36" rx="9" fill={isDark ? '#14223A' : '#EFFEFF'} stroke={brandEmerald} strokeWidth="1.5" />
          {/* Stylized Roof & Snap Aperture */}
          <path d="M10 20L18 11L26 20" stroke={brandEmerald} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13 18.5V25C13 25.5523 13.4477 26 14 26H22C22.5523 26 23 25.5523 23 25V18.5" stroke={isDark ? '#F5F7F6' : '#0B2047'} strokeWidth="2" strokeLinecap="round" />
          {/* Camera aperture center lens */}
          <circle cx="18" cy="20" r="2.5" fill={brandEmerald} />
          <circle cx="22" cy="14" r="1.5" fill="#FFB800" />
        </svg>
        <div className="flex flex-col justify-center leading-none">
          <div className="flex items-baseline tracking-tight font-black" style={{ fontSize: `${Math.round(30 * scale)}px` }}>
            <span style={{ color: textColor }}>Reality</span>
            <span style={{ color: brandEmerald }} className="ml-1">Snap</span>
          </div>
          {showTagline && (
            <span className="text-[10px] font-bold tracking-widest uppercase mt-0.5" style={{ color: isDark ? '#94A3B8' : '#626A78' }}>
              Real Estate Intelligence
            </span>
          )}
        </div>
      </div>
    );
  }

  // Variant 2: Minimal Horizon Wordmark (Contemporary Typographic)
  if (activeVariant === 2) {
    return (
      <div className={`inline-flex items-center gap-2.5 select-none ${className}`} style={{ height }}>
        <svg
          width={Math.round(34 * scale)}
          height={Math.round(34 * scale)}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0"
        >
          <circle cx="16" cy="16" r="15" fill={brandEmerald} fillOpacity={isDark ? '0.15' : '0.1'} stroke={brandEmerald} strokeWidth="2" />
          <path d="M8 20L16 11L24 20H8Z" fill={brandEmerald} />
          <path d="M12 20L16 14L20 20H12Z" fill={isDark ? '#14223A' : '#FFFFFF'} />
          <circle cx="16" cy="22" r="1.5" fill={brandEmerald} />
        </svg>
        <div className="flex items-center font-extrabold tracking-tight" style={{ fontSize: `${Math.round(30 * scale)}px` }}>
          <span style={{ color: textColor }}>Reality</span>
          <span style={{ color: brandEmerald }} className="font-black ml-1">Snap</span>
        </div>
      </div>
    );
  }

  // Variant 3: Precision Compass Navigator (Evolution of current logo.svg)
  if (activeVariant === 3) {
    return (
      <div className={`inline-flex items-center gap-2.5 select-none ${className}`} style={{ height }}>
        <svg
          width={Math.round(36 * scale)}
          height={Math.round(36 * scale)}
          viewBox="0 0 41 41"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0"
        >
          <path
            d="M20.5 4C11.387 4 4 11.387 4 20.5C4 24.316 5.295 27.834 7.464 30.707L11.536 26.635C10.155 24.872 9.333 22.775 9.333 20.5C9.333 14.333 14.333 9.333 20.5 9.333C26.667 9.333 31.667 14.333 31.667 20.5C31.667 26.667 26.667 31.667 20.5 31.667C19.141 31.667 17.842 31.42 16.643 30.976L12.571 35.048C14.974 36.31 17.653 37 20.5 37C29.613 37 37 29.613 37 20.5C37 11.387 29.613 4 20.5 4Z"
            fill={isDark ? '#38BDF8' : '#002F1D'}
          />
          <path d="M12 37L22 17L30 39L22 34L12 37Z" fill={brandEmerald} />
        </svg>
        <div className="flex flex-col justify-center leading-none">
          <div className="flex items-baseline tracking-widest font-black uppercase" style={{ fontSize: `${Math.round(28 * scale)}px` }}>
            <span style={{ color: textColor }}>REALITY</span>
            <span style={{ color: brandEmerald }} className="ml-1.5">SNAP</span>
          </div>
        </div>
      </div>
    );
  }

  // Variant 4: Luxury Monogram Crest
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`} style={{ height }}>
      <svg
        width={Math.round(36 * scale)}
        height={Math.round(36 * scale)}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <path d="M18 3L30 8V19C30 25.5 24.5 31.5 18 33C11.5 31.5 6 25.5 6 19V8L18 3Z" fill={isDark ? '#1E293B' : '#F8FAFC'} stroke={brandEmerald} strokeWidth="1.8" />
        <path d="M14 13H19C20.5 13 21.5 14 21.5 15.5C21.5 17 20.5 18 19 18H14V13Z" stroke={brandEmerald} strokeWidth="2" />
        <path d="M14 18V24" stroke={brandEmerald} strokeWidth="2" strokeLinecap="round" />
        <path d="M18.5 18L22 24" stroke={brandEmerald} strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div className="flex items-baseline font-serif font-black tracking-tight" style={{ fontSize: `${Math.round(30 * scale)}px` }}>
        <span style={{ color: textColor }}>Reality</span>
        <span style={{ color: brandEmerald }} className="ml-1 font-sans">Snap</span>
      </div>
    </div>
  );
}
