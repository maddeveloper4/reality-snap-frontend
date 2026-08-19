import { useState, useEffect, useRef } from 'react';

/**
 * Makes the SAME searchbar float/stick below the navbar when the user
 * scrolls past the hero — no duplicate element.
 *
 * Usage:
 *   <FloatingSearchBar>
 *     <YourSearchBarJSX />
 *   </FloatingSearchBar>
 */
export default function FloatingSearchBar({ children }) {
  const wrapperRef = useRef(null);
  const [isFloating, setIsFloating] = useState(false);
  const [placeholderHeight, setPlaceholderHeight] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      // Once the top of the bar goes above navbar (60px), fix it
      setIsFloating(rect.top < 60);
    };

    // Capture original height for placeholder
    if (wrapperRef.current) {
      setPlaceholderHeight(wrapperRef.current.offsetHeight);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Invisible placeholder keeps the hero layout intact when bar is fixed */}
      {isFloating && (
        <div style={{ height: placeholderHeight }} aria-hidden="true" />
      )}

      {/* The actual searchbar — switches between static and fixed */}
      <div
        ref={wrapperRef}
        className={
          isFloating
            ? 'fixed z-50 bg-white/95 backdrop-blur-md shadow-lg border-b border-slate-100 py-3 px-4 transition-all duration-300'
            : 'relative transition-all duration-300'
        }
        style={
          isFloating
            ? {
                top: '60px',
                left: '56px', // account for the icon sidebar
                right: '0px',
              }
            : {}
        }
      >
        <div className={isFloating ? 'max-w-5xl mx-auto' : 'w-full'}>
          {children}
        </div>
      </div>
    </>
  );
}
