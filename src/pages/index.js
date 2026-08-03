import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/router';
import {
  FiSearch, FiMapPin, FiHome, FiShield, FiTag, FiHeadphones,
  FiArrowRight, FiHeart, FiMap, FiChevronRight,
} from 'react-icons/fi';
import { FaApple, FaGooglePlay, FaBed, FaBath, FaRulerCombined } from 'react-icons/fa';
import { useLanguage } from '@/context/LanguageContext';
import { propertyAPI, magazineAPI } from '@/services/api';
import SharedPropertyCard from '@/components/property/PropertyCard';
import { formatPrice } from '@/utils/cn';
import { HYDERABAD_FEATURED_LOCALITIES } from '@/utils/locations';

// Maps needs `window`, so load it client-side only with a graceful loading state.
const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center bg-sand-100 dark:bg-ink-900 animate-pulse">
      <span className="text-sm text-ink-400 dark:text-slate-500">Loading map…</span>
    </div>
  ),
});

// Zillow-style banner: a full-bleed home exterior behind a centred search.
const HERO_IMAGE =
  'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1920&q=80';

// Search tabs sit on top of the hero search panel (Zillow pattern).
const SEARCH_TABS = [
  { key: 'buy', label: 'Buy' },
  { key: 'rent', label: 'Rent' },
  { key: 'commercial', label: 'Commercial' },
  { key: 'projects', label: 'New Homes' },
  { key: 'land', label: 'Plot/Land' },
];

const popularLocalities = HYDERABAD_FEATURED_LOCALITIES.slice(0, 5);

// "Why us" — the platform's USPs. These describe what Reality Snap does
// differently (verified, map-first, zero brokerage, full support).
const whyUsFeatures = [
  { icon: FiShield, title: 'Verified listings only', desc: 'Every home is RERA-checked and verified by our team — no fake or duplicate listings, ever.' },
  { icon: FiMap, title: 'Map-first search', desc: 'Explore homes visually with live price pins, travel times and real neighbourhood insights.' },
  { icon: FiTag, title: 'Zero brokerage', desc: 'Deal directly with owners and builders. No hidden commission, no surprise fees.' },
  { icon: FiHeadphones, title: 'Guidance end-to-end', desc: 'Home-loan help, legal checks and paperwork — handled by experts from search to keys.' },
];

// Rendered first paint (server + client) and replaced by getFeatured() after mount,
// so there's no hydration mismatch and the page never looks empty if the API is down.
// `coords` drive the interactive map's price pins (the map uses this curated set).
const fallbackProperties = [
  { _id: 'f1', demo: true, title: 'Modern 4 BHK Villa with Private Pool', desc: 'A stunning 4-bedroom villa with a private pool, set in a quiet gated community in Jubilee Hills.', price: 85000000, listingType: 'buy', bedrooms: 4, bathrooms: 4, propertyType: 'Villa', size: 4200, coords: { lat: 17.4239, lng: 78.4738 }, address: { locality: 'Jubilee Hills', city: 'Hyderabad' }, isVerified: true, listingTier: 'featured', images: [{ url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80' }] },
  { _id: 'f2', demo: true, title: 'Spacious 3 BHK Apartment near IT Hub', desc: 'A bright, well-planned apartment minutes from the IT corridor, with modern amenities and parking.', price: 12500000, listingType: 'buy', bedrooms: 3, bathrooms: 3, propertyType: 'Apartment', size: 1850, coords: { lat: 17.4401, lng: 78.3489 }, address: { locality: 'Gachibowli', city: 'Hyderabad' }, isVerified: true, listingTier: 'featured', images: [{ url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80' }] },
  { _id: 'f3', demo: true, title: 'Fully Furnished 2 BHK for Rent', desc: 'A fully furnished, move-in-ready home close to HITEC City metro, offices and shopping.', price: 45000, listingType: 'rent', bedrooms: 2, bathrooms: 2, propertyType: 'Apartment', size: 1200, coords: { lat: 17.4435, lng: 78.3772 }, address: { locality: 'HITEC City', city: 'Hyderabad' }, isVerified: true, images: [{ url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80' }] },
  { _id: 'f4', demo: true, title: 'Premium Gated Plot — East Facing', desc: 'An east-facing residential plot in a premium gated layout with clear title and RERA approval.', price: 35000000, listingType: 'buy', propertyType: 'Plot', size: 3600, coords: { lat: 17.4079, lng: 78.3300 }, address: { locality: 'Kokapet', city: 'Hyderabad' }, isVerified: true, images: [{ url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80' }] },
  { _id: 'f5', demo: true, title: 'Luxury 5 BHK Penthouse with Skyline View', desc: 'An elegant penthouse with panoramic skyline views, a private terrace and premium finishes.', price: 145000000, listingType: 'buy', bedrooms: 5, bathrooms: 5, propertyType: 'Penthouse', size: 6000, coords: { lat: 17.4156, lng: 78.4347 }, address: { locality: 'Banjara Hills', city: 'Hyderabad' }, isVerified: true, listingTier: 'featured', images: [{ url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=80' }] },
  { _id: 'f6', demo: true, title: 'Smart 3 BHK in Financial District', desc: 'A smart, efficiently designed 3-bedroom home in the heart of the Financial District.', price: 9800000, listingType: 'buy', bedrooms: 3, bathrooms: 2, propertyType: 'Apartment', size: 1650, coords: { lat: 17.4145, lng: 78.3414 }, address: { locality: 'Financial District', city: 'Hyderabad' }, isVerified: true, images: [{ url: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=900&q=80' }] },
];

const fallbackArticles = [
  { _id: 'a1', slug: '', title: 'Hyderabad Real Estate Outlook 2026', category: 'Market Reports', excerpt: 'Where prices are heading across the city’s top growth corridors this year.', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80' },
  { _id: 'a2', slug: '', title: 'The First-Time Home Buyer’s Checklist', category: 'Buyer Guides', excerpt: 'From RERA checks to home-loan eligibility — everything before you sign.', image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=80' },
  { _id: 'a3', slug: '', title: 'Top 5 Localities for Investment in Hyderabad', category: 'Investment Tips', excerpt: 'The micro-markets delivering the strongest rental yields and appreciation.', image: 'https://images.unsplash.com/photo-1448630360428-65456885c650?auto=format&fit=crop&w=900&q=80' },
];

function Eyebrow({ children, className = '' }) {
  return (
    <span className={`inline-block text-xs font-semibold uppercase tracking-[0.2em] text-brand-600 dark:text-brand-400 mb-3 ${className}`}>
      {children}
    </span>
  );
}

// Heart/save affordance — visual toggle for now (sits over the card image).
function SaveButton() {
  const [saved, setSaved] = useState(false);
  return (
    <button
      type="button"
      aria-label={saved ? 'Remove from saved' : 'Save property'}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); setSaved((s) => !s); }}
      className="absolute top-3 right-3 grid place-items-center w-9 h-9 rounded-full bg-white/90 dark:bg-ink-900/80 backdrop-blur shadow-sm hover:scale-105 active:scale-95 transition"
    >
      <FiHeart size={16} className={saved ? 'text-brand-500 fill-current' : 'text-ink-500 dark:text-slate-300'} />
    </button>
  );
}

// Thin adapter over the shared card (which carries the reference styling):
// resolves the demo href and maps this page's `size` field onto `area`.
function PropertyCard({ property }) {
  const href = property.demo ? '/properties' : `/properties/${property.slug || property._id}`;
  return (
    <SharedPropertyCard
      href={href}
      cta="View Property Details"
      property={{
        ...property,
        area: property.area ?? property.size,
        approvalLabel: property.approvalLabel || (property.isVerified ? 'RERA' : undefined),
      }}
    />
  );
}

export default function HomePage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [tab, setTab] = useState('buy');
  const [location, setLocation] = useState('');
  const [properties, setProperties] = useState(fallbackProperties);
  const [articles, setArticles] = useState(fallbackArticles);

  // Swap in live data after mount; initial state mirrors the SSR markup so there's
  // no hydration mismatch, and stays on the curated fallback if the API is unavailable.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await propertyAPI.getFeatured();
        if (active && Array.isArray(data?.data) && data.data.length) setProperties(data.data.slice(0, 6));
      } catch { /* keep fallback */ }
      try {
        const { data } = await magazineAPI.getFeatured();
        if (active && Array.isArray(data?.data) && data.data.length) {
          setArticles(
            data.data.slice(0, 3).map((a) => ({
              _id: a._id,
              slug: a.slug || '',
              title: a.title,
              category: a.category || 'Article',
              excerpt: a.excerpt || a.summary || '',
              image: a.coverImage?.url || a.image || '',
            }))
          );
        }
      } catch { /* keep fallback */ }
    })();
    return () => { active = false; };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = location.trim();
    if (tab === 'projects') {
      router.push(q ? `/projects?locality=${encodeURIComponent(q)}` : '/projects');
      return;
    }
    // `commercial` and `land` are propertyType values, not listingTypes —
    // they narrow a buy search rather than replacing the listing type.
    const params = new URLSearchParams(
      tab === 'commercial' || tab === 'land'
        ? { listingType: 'buy', propertyType: tab }
        : { listingType: tab }
    );
    if (q) params.set('locality', q);
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <div>
      {/* ============================================================
          1. BANNER — Zillow-style: full-bleed home photo, centred headline
             and a dominant search panel with tabs + popular chips.
          ============================================================ */}
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-ink-900">
          <img src={HERO_IMAGE} alt="Modern home exterior in Hyderabad" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/60"></div>
        </div>

        <div className="max-w-3xl mx-auto px-4 py-24 md:py-36 text-center">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-white/80 mb-4">
            Hyderabad’s property marketplace
          </p>
          <h1 className="text-4xl md:text-6xl font-bold leading-[1.08] tracking-tight text-white drop-shadow-sm">
            {t('home.hero.titleA')} {t('home.hero.titleB')}
          </h1>
          <p className="mt-4 text-lg text-white/85 max-w-xl mx-auto">
            Buy, rent or invest — search verified listings, explore new projects and find your place on the map.
          </p>

          {/* Search panel */}
          <div className="mt-8 bg-white dark:bg-[var(--card)] rounded-2xl shadow-[0_24px_60px_-15px_rgba(0,0,0,0.45)] ring-1 ring-black/5 dark:ring-white/10 p-2.5 sm:p-3 text-left">
            {/* Reference uses filled pills for every tab — grey when idle, green when active */}
            <div role="tablist" aria-label="Search type" className="flex flex-wrap gap-2 px-1 pb-3">
              {SEARCH_TABS.map((s) => (
                <button
                  key={s.key}
                  role="tab"
                  aria-selected={tab === s.key}
                  onClick={() => setTab(s.key)}
                  className={`px-5 py-2 text-sm font-semibold rounded-full transition-colors ${
                    tab === s.key
                      ? 'bg-brand-500 text-white shadow-sm'
                      : 'bg-ink-50 dark:bg-white/5 text-ink-600 dark:text-slate-300 hover:bg-ink-100 dark:hover:bg-white/10'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <FiMapPin className="ml-2 text-ink-300 shrink-0" size={20} />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder={t('home.hero.searchPlaceholder')}
                className="flex-1 min-w-0 bg-transparent py-3 text-ink-900 dark:text-white placeholder:text-ink-300 outline-none"
              />
              <button type="submit" className="shrink-0 inline-flex items-center gap-2 px-5 md:px-7 py-3 bg-brand-500 text-white rounded-xl font-semibold hover:bg-brand-600 active:scale-[0.99] transition">
                <FiSearch size={18} /> <span className="hidden sm:inline">{t('common.search')}</span>
              </button>
            </form>
          </div>

          {/* Popular searches */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
            <span className="text-white/70">Popular:</span>
            {popularLocalities.map((loc) => (
              <Link
                key={loc}
                href={`/properties?locality=${encodeURIComponent(loc)}`}
                className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white backdrop-blur-sm border border-white/20 transition-colors"
              >
                {loc}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          2. PROPERTY SEARCH & MAP — interactive Google Map (Zillow ref)
             with a side list of pinned listings (Domain-style search).
          ============================================================ */}
      <section className="py-16 md:py-24 bg-[var(--background)]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <Eyebrow>Search by map</Eyebrow>
              <h2 className="text-3xl md:text-4xl font-bold text-ink-900 dark:text-white">Find homes on the map</h2>
              <p className="text-[var(--muted-foreground)] text-lg mt-2 max-w-xl">
                Pan and zoom across Hyderabad to explore listings with live price pins — tap a pin to preview the home.
              </p>
            </div>
            <Link href="/properties?view=map" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-brand-500 text-white font-semibold hover:bg-brand-600 active:scale-[0.99] transition shrink-0 shadow-sm">
              <FiMap size={18} /> Open full map search
            </Link>
          </div>

          <div className="grid lg:grid-cols-[1.7fr_1fr] gap-6">
            <div className="relative h-[24rem] lg:h-[34rem] rounded-3xl overflow-hidden border border-[var(--border)] shadow-[var(--shadow-lift)] bg-sand-100 dark:bg-ink-900">
              <PropertyMap properties={fallbackProperties} />
            </div>

            <div className="flex flex-col gap-3">
              {fallbackProperties.slice(0, 4).map((p) => (
                <Link key={p._id} href="/properties?view=map" className="group flex gap-3 p-3 rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-lift)] transition-all">
                  <div className="w-24 h-20 rounded-xl overflow-hidden shrink-0 bg-sand-200 dark:bg-white/5">
                    <img src={p.images?.[0]?.url} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  </div>
                  <div className="min-w-0 flex flex-col justify-center">
                    <p className="font-bold text-ink-900 dark:text-white">{formatPrice(p.price)}{p.listingType === 'rent' ? '/mo' : ''}</p>
                    <p className="text-sm font-medium text-ink-700 dark:text-slate-200 line-clamp-1">{p.title}</p>
                    <p className="text-xs text-[var(--muted-foreground)] flex items-center gap-1"><FiMapPin size={11} /> {p.address?.locality}, Hyderabad</p>
                  </div>
                  <FiChevronRight className="ml-auto self-center text-ink-300 group-hover:text-brand-500 group-hover:translate-x-0.5 transition shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          3. WHY US — the platform's USPs (verified, map-first, zero
             brokerage, full support).
          ============================================================ */}
      <section className="py-20 md:py-24 bg-mint-50 dark:bg-ink-900/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <Eyebrow>Why Reality Snap</Eyebrow>
            <h2 className="text-3xl md:text-4xl font-bold text-ink-900 dark:text-white">Why thousands trust us with their move</h2>
            <p className="text-[var(--muted-foreground)] text-lg mt-3">
              We take the guesswork out of property — verified listings, real market insight and expert help from first search to final keys.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {whyUsFeatures.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-[var(--card)] rounded-2xl p-7 border border-[var(--border)] shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-lift)] hover:-translate-y-1 transition-all duration-300">
                <div className="w-14 h-14 bg-brand-50 dark:bg-brand-500/15 rounded-2xl flex items-center justify-center mb-5">
                  <Icon className="text-brand-600 dark:text-brand-300" size={24} />
                </div>
                <h3 className="text-lg font-semibold text-ink-900 dark:text-white mb-1.5">{title}</h3>
                <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          4. PROPERTY LISTINGS — Domain.au-style card grid (New Property ref)
          ============================================================ */}
      <section className="py-20 md:py-24 bg-mint-50 dark:bg-ink-900/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <Eyebrow>Featured</Eyebrow>
              <h2 className="text-3xl md:text-4xl font-bold text-ink-900 dark:text-white">New &amp; featured properties</h2>
              <p className="text-[var(--muted-foreground)] text-lg mt-2 max-w-xl">Hand-picked, verified listings across Hyderabad’s most sought-after localities.</p>
            </div>
            <Link href="/properties" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-brand-300 dark:border-brand-500/40 text-brand-700 dark:text-brand-300 font-semibold hover:bg-brand-50 dark:hover:bg-brand-500/10 transition shrink-0">
              View all properties <FiArrowRight size={16} />
            </Link>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.slice(0, 6).map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          5. MAGAZINE — news / content
          ============================================================ */}
      <section className="py-20 md:py-24 bg-mint-50 dark:bg-ink-900/30">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <Eyebrow>Magazine</Eyebrow>
              <h2 className="text-3xl md:text-4xl font-bold text-ink-900 dark:text-white">Insights, guides &amp; market news</h2>
              <p className="text-[var(--muted-foreground)] text-lg mt-2 max-w-xl">Expert reports and buyer guides to help you make smarter property decisions.</p>
            </div>
            <Link href="/magazine" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-brand-300 dark:border-brand-500/40 text-brand-700 dark:text-brand-300 font-semibold hover:bg-brand-50 dark:hover:bg-brand-500/10 transition shrink-0">
              Read the magazine <FiArrowRight size={16} />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {articles.map((article) => (
              <Link key={article._id} href={article.slug ? `/magazine/${article.slug}` : '/magazine'} className="group bg-[var(--card)] rounded-2xl overflow-hidden border border-[var(--border)] shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-lift)] hover:-translate-y-1 transition-all duration-300">
                <div className="relative h-48 bg-sand-200 dark:bg-white/5 overflow-hidden">
                  {article.image ? (
                    <img src={article.image} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : null}
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 dark:bg-ink-900/80 text-brand-700 dark:text-brand-300 text-[11px] font-semibold rounded-full backdrop-blur-sm">{article.category}</span>
                </div>
                <div className="p-5">
                  <h3 className="font-semibold text-ink-900 dark:text-white line-clamp-2 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">{article.title}</h3>
                  <p className="text-sm text-[var(--muted-foreground)] mt-2 line-clamp-2">{article.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 dark:text-brand-400">Read more <FiArrowRight size={14} className="group-hover:translate-x-1 transition-transform" /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          6. MOBILE APP DOWNLOAD — Android + iOS
          ============================================================ */}
      <section className="py-20 md:py-24 bg-[var(--background)]">
        <div className="max-w-7xl mx-auto px-4">
          <div className="relative overflow-hidden rounded-3xl bg-ink-900 text-white px-6 py-14 md:px-14 md:py-16">
            <div className="absolute -top-24 -right-16 w-96 h-96 rounded-full bg-brand-500/20 blur-3xl pointer-events-none"></div>
            <div className="relative grid lg:grid-cols-2 gap-10 items-center">
              <div>
                <Eyebrow>Reality Snap app</Eyebrow>
                <h2 className="text-3xl md:text-4xl font-bold mb-4">Take your property search anywhere</h2>
                <p className="text-slate-300 text-lg mb-8 max-w-lg">
                  Get instant alerts on new listings, save your favourites, and chat with agents on the go. Download the Reality Snap app for Android and iOS.
                </p>
                <div className="flex flex-wrap gap-4">
                  <a href="#" aria-label="Download on the App Store" className="flex items-center gap-3 px-5 py-3 rounded-xl bg-white text-ink-900 hover:bg-slate-100 transition shadow-sm">
                    <FaApple size={26} />
                    <span className="text-left leading-tight"><span className="block text-[10px] uppercase tracking-wide text-ink-400">Download on the</span><span className="block text-base font-semibold">App Store</span></span>
                  </a>
                  <a href="#" aria-label="Get it on Google Play" className="flex items-center gap-3 px-5 py-3 rounded-xl bg-white text-ink-900 hover:bg-slate-100 transition shadow-sm">
                    <FaGooglePlay size={22} />
                    <span className="text-left leading-tight"><span className="block text-[10px] uppercase tracking-wide text-ink-400">Get it on</span><span className="block text-base font-semibold">Google Play</span></span>
                  </a>
                </div>
              </div>
              <div className="flex justify-center lg:justify-end">
                <div className="flex items-center gap-6 rounded-2xl bg-white/5 border border-white/10 px-8 py-6 backdrop-blur-sm">
                  <div className="grid place-items-center w-28 h-28 rounded-xl bg-white p-2">
                    {/* QR placeholder */}
                    <div className="w-full h-full rounded-md" style={{ backgroundImage: 'repeating-conic-gradient(#0b2047 0% 25%, #ffffff 0% 50%)', backgroundSize: '16px 16px' }}></div>
                  </div>
                  <div className="max-w-[10rem]">
                    <p className="font-semibold text-white">Scan to download</p>
                    <p className="text-sm text-slate-400 mt-1">Point your camera at the code to get the app.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FOOTER lives in _app.js (content pending from Nikita). */}
    </div>
  );
}
