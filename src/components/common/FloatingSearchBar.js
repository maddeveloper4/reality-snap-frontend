import { useState, useEffect, useRef } from 'react';

/**
 * Makes the SAME searchbar float/stick below the navbar when scrolled past.
 * Uses a sentinel anchor so positioning never flickers.
 */
export default function FloatingSearchBar({ children }) {
  const sentinelRef = useRef(null); // Invisible anchor placed above the searchbar
  const [isFloating, setIsFloating] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Float when the sentinel has left the viewport top
        setIsFloating(!entry.isIntersecting);
      },
      {
        rootMargin: '-60px 0px 0px 0px', // account for 60px navbar height
        threshold: 0,
      }
    );

    if (sentinelRef.current) observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative">
      {/* Invisible sentinel sits just above the searchbar */}
      <div ref={sentinelRef} aria-hidden="true" className="absolute top-0 h-1 w-full pointer-events-none" />

      {/* Floating wrapper */}
      <div
        className={`
          transition-all duration-300
          ${isFloating
            ? 'fixed z-40 left-0 lg:left-20 right-0 top-[60px] bg-white/95 backdrop-blur-md shadow-lg border-b border-slate-200 py-3 px-6'
            : 'relative w-full'
          }
        `}
      >
        <div className={isFloating ? 'max-w-5xl mx-auto' : 'w-full'}>
          {typeof children === 'function' ? children(isFloating) : children}
        </div>
      </div>


      {/* Placeholder to prevent layout jump when bar is fixed */}
      {isFloating && (
        <div className="h-16 w-full" aria-hidden="true" />
      )}
    </div>
  );
}
