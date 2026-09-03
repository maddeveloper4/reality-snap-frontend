import { useState, useEffect, useRef } from 'react';

/**
 * Makes the SAME searchbar float/stick below the navbar when scrolled past.
 * Uses a sentinel anchor so positioning never flickers.
 */
export default function FloatingSearchBar({ children }) {
  const sentinelRef = useRef(null); // Invisible anchor placed above the searchbar
  const contentRef = useRef(null);
  const [isFloating, setIsFloating] = useState(false);
  const [placeholderHeight, setPlaceholderHeight] = useState(64);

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

  useEffect(() => {
    if (contentRef.current && !isFloating) {
      setPlaceholderHeight(contentRef.current.offsetHeight);
    }
  }, [isFloating, children]);

  return (
    <div className="relative w-full">
      {/* Invisible sentinel sits just above the searchbar */}
      <div ref={sentinelRef} aria-hidden="true" className="absolute top-0 h-1 w-full pointer-events-none" />

      {/* Floating wrapper */}
      <div
        ref={contentRef}
        className={`
          transition-all duration-300 w-full flex pointer-events-none
          ${isFloating
            ? 'fixed z-[100] left-0 lg:left-[80px] right-0 top-[60px] lg:top-[80px] px-4 lg:pr-[80px] py-3 shadow-md bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm justify-center border-b border-slate-200 dark:border-slate-800'
            : 'relative justify-center'
          }
        `}
      >
        <div className="w-full pointer-events-auto flex justify-center">
          {typeof children === 'function' ? children(isFloating) : children}
        </div>
      </div>

      {/* Placeholder to prevent layout jump when bar is fixed */}
      {isFloating && (
        <div style={{ height: `${placeholderHeight}px` }} className="w-full" aria-hidden="true" />
      )}
    </div>
  );
}
