import { useState, useEffect, useRef } from 'react';
import { FiSearch } from 'react-icons/fi';

/**
 * Wraps a hero searchbar so it:
 * 1. Renders in normal flow inside the hero (children)
 * 2. Becomes a sticky floating bar below the navbar once the hero scrolls out of view
 *
 * Usage:
 *   <FloatingSearchBar stickyContent={<YourCompactSearchBar />}>
 *     <YourFullHeroSearchBar />
 *   </FloatingSearchBar>
 */
export default function FloatingSearchBar({ children, stickyContent }) {
  const heroRef = useRef(null);
  const [isFloating, setIsFloating] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (!heroRef.current) return;
      const { bottom } = heroRef.current.getBoundingClientRect();
      // Float once the hero searchbar has scrolled above the viewport
      setIsFloating(bottom < 60);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Hero anchor — rendered in normal document flow */}
      <div ref={heroRef}>
        {children}
      </div>

      {/* Sticky floating bar that appears when hero is out of view */}
      <div
        className={`fixed top-[60px] left-0 right-0 z-40 transition-all duration-300 ${
          isFloating
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-3 pointer-events-none'
        }`}
        style={{ paddingLeft: '56px' }} // account for the left side icon nav width
      >
        <div className="bg-white/95 backdrop-blur-md shadow-lg border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-4 py-2">
            {stickyContent}
          </div>
        </div>
      </div>
    </>
  );
}
