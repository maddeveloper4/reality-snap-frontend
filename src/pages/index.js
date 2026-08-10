import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Head from 'next/head';
import {
  FiSearch, FiMapPin, FiHome, FiShield, FiTag, FiHeadphones,
  FiArrowRight, FiHeart, FiMap, FiChevronRight, FiCheckCircle, FiStar, FiChevronDown, FiCheck
} from 'react-icons/fi';
import { FaApple, FaGooglePlay } from 'react-icons/fa';
import { useLanguage } from '@/context/LanguageContext';
import { propertyAPI, magazineAPI } from '@/services/api';
import SharedPropertyCard from '@/components/property/PropertyCard';
import { formatPrice } from '@/utils/cn';
import { HYDERABAD_FEATURED_LOCALITIES } from '@/utils/locations';

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center bg-slate-100 animate-pulse">
      <span className="text-sm text-slate-500">Loading map…</span>
    </div>
  ),
});

const HERO_IMAGE = '/images/home-hero.png'; // Will fallback to unspash if missing

const SEARCH_TABS = [
  { key: 'buy', label: 'Buy' },
  { key: 'rent', label: 'Rent' },
  { key: 'commercial', label: 'Commercial' },
  { key: 'projects', label: 'New Homes' },
  { key: 'land', label: 'Plot/Land' },
];

const fallbackProperties = [
  { _id: 'f1', demo: true, title: 'Modern 4 BHK Villa', price: 85000000, listingType: 'buy', bedrooms: 4, bathrooms: 4, propertyType: 'Villa', size: 4200, coords: { lat: 17.4239, lng: 78.4738 }, address: { locality: 'Jubilee Hills', city: 'Hyderabad' }, isVerified: true, images: [{ url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80' }] },
  { _id: 'f2', demo: true, title: 'Spacious 3 BHK Apartment', price: 12500000, listingType: 'buy', bedrooms: 3, bathrooms: 3, propertyType: 'Apartment', size: 1850, coords: { lat: 17.4401, lng: 78.3489 }, address: { locality: 'Gachibowli', city: 'Hyderabad' }, isVerified: true, images: [{ url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=900&q=80' }] },
  { _id: 'f3', demo: true, title: 'Fully Furnished 2 BHK', price: 45000, listingType: 'rent', bedrooms: 2, bathrooms: 2, propertyType: 'Apartment', size: 1200, coords: { lat: 17.4435, lng: 78.3772 }, address: { locality: 'HITEC City', city: 'Hyderabad' }, isVerified: true, images: [{ url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=900&q=80' }] },
];

const fallbackArticles = [
  { _id: 'a1', slug: '', title: 'Hyderabad Real Estate Outlook 2026', category: 'Market Reports', excerpt: 'Where prices are heading across the city’s top growth corridors this year.', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=80' },
  { _id: 'a2', slug: '', title: 'The First-Time Home Buyer’s Checklist', category: 'Buyer Guides', excerpt: 'From RERA checks to home-loan eligibility — everything before you sign.', image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=80' },
  { _id: 'a3', slug: '', title: 'Top 5 Localities for Investment in Hyderabad', category: 'Investment Tips', excerpt: 'The micro-markets delivering the strongest rental yields and appreciation.', image: 'https://images.unsplash.com/photo-1448630360428-65456885c650?auto=format&fit=crop&w=900&q=80' },
];

function PropertyCard({ property }) {
  const href = property.demo ? '/properties' : `/properties/${property.slug || property._id}`;
  return (
    <SharedPropertyCard
      href={href}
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
  const [isPropertyTypeOpen, setIsPropertyTypeOpen] = useState(false);
  const [selectedTypes, setSelectedTypes] = useState({
    'House/Villa': true, 'Flat/Apartment': true, 'Builder Floor': false, 'Farm House': false, 'Studio': false, 'Plot/Land': false, 'Serviced Apartments': false, 'Other': false
  });
  const [selectedCommercialTypes, setSelectedCommercialTypes] = useState({
    'Ready to move offices': true, 'Shop & Retail': true, 'Warehouse': false, 'Agricultural/Farm Land': false, 'Factory & Manufacturing': false, 'Commercial Land': false, 'Industrial Land/Plots': false, 'Cold Storage': false, 'Hotel/Resorts': false
  });
  const [properties, setProperties] = useState(fallbackProperties);
  const [articles, setArticles] = useState(fallbackArticles);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await propertyAPI.getFeatured();
        if (active && Array.isArray(data?.data) && data.data.length) setProperties(data.data.slice(0, 3));
      } catch { }
      try {
        const { data } = await magazineAPI.getFeatured();
        if (active && Array.isArray(data?.data) && data.data.length) {
          setArticles(data.data.slice(0, 3).map((a) => ({
            _id: a._id, slug: a.slug || '', title: a.title, category: a.category || 'Article', excerpt: a.excerpt || a.summary || '', image: a.coverImage?.url || a.image || '',
          })));
        }
      } catch { }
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
    const params = new URLSearchParams(
      tab === 'commercial' || tab === 'land' ? { listingType: 'buy', propertyType: tab } : { listingType: tab }
    );
    if (q) params.set('locality', q);
    router.push(`/properties?${params.toString()}`);
  };

  return (
    <div className="bg-[#F4F6F9] min-h-screen">
      <Head>
        <title>Reality Snap · Find Your Dream Property</title>
      </Head>

      {/* 1. HERO SECTION */}
      <section className="relative w-full h-[550px] bg-[#183129] flex flex-col items-center justify-center">
        <div className="absolute inset-0 opacity-70 mix-blend-overlay">
          <img src={HERO_IMAGE} alt="Find Your Dream Property" className="w-full h-full object-cover" onError={(e) => e.target.src='https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1920&q=80'} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#183129]/90 via-transparent to-[#183129]/40"></div>
        
        <div className="relative z-10 text-center px-4 w-full flex flex-col items-center pt-10">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-14 drop-shadow-md">
            Find Your Dream Property
          </h1>
          
          <div className="w-[95%] max-w-[1000px] absolute -bottom-12 left-1/2 -translate-x-1/2">
            
            {/* Search Tabs (Pills) */}
            <div className="flex px-4 md:px-6 gap-2 mb-2">
               {[{key: 'buy', label: 'Buy'}, {key: 'rent', label: 'Rent'}, {key: 'commercial', label: 'Commercial'}, {key: 'projects', label: 'New Homes'}].map((s) => (
                  <button 
                    key={s.key}
                    onClick={() => { setTab(s.key); setIsPropertyTypeOpen(false); }}
                    className={`px-5 py-2 text-xs font-bold rounded-full transition-colors ${tab === s.key ? 'bg-[#0E9B00] text-white shadow-md' : 'bg-white/95 hover:bg-white text-[#1D293D] shadow-sm hidden sm:block'}`}>
                    {s.label}
                  </button>
               ))}
            </div>
            
            <form onSubmit={handleSearch} className="bg-white rounded-[20px] shadow-2xl p-2.5 flex flex-col md:flex-row gap-2 relative z-20">
              
              {/* Property Types Custom Dropdown */}
              <div className="w-full md:w-[220px] relative border border-slate-100 rounded-xl bg-white hover:bg-slate-50 transition-colors shrink-0">
                <button 
                  type="button"
                  onClick={() => setIsPropertyTypeOpen(!isPropertyTypeOpen)}
                  className="w-full h-full px-5 py-3.5 text-xs text-[#1D293D] font-bold flex items-center justify-between focus:outline-none"
                >
                  {tab === 'commercial' ? 'Commercial Types' : 'Property Types'}
                  <FiChevronDown className={`text-slate-400 transition-transform ${isPropertyTypeOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {isPropertyTypeOpen && (
                  <div className="absolute top-full left-0 mt-2 w-full md:w-[600px] bg-white rounded-xl shadow-2xl border border-slate-100 p-6 z-[500] text-left">
                     <div className="flex justify-between items-center mb-6">
                        <span className="text-sm font-bold text-[#1D293D]">{tab === 'commercial' ? 'Commercial Types' : 'Property Types'}</span>
                        <button type="button" className="text-xs font-bold text-[#0E9B00] hover:underline" onClick={() => tab === 'commercial' ? setSelectedCommercialTypes(Object.keys(selectedCommercialTypes).reduce((a, k) => ({...a, [k]: false}), {})) : setSelectedTypes(Object.keys(selectedTypes).reduce((a, k) => ({...a, [k]: false}), {}))}>Clear</button>
                     </div>
                     
                     <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-2">
                        {Object.entries(tab === 'commercial' ? selectedCommercialTypes : selectedTypes).map(([label, checked]) => (
                           <label key={label} className="flex items-center gap-3 cursor-pointer group">
                              <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${checked ? 'bg-[#0E9B00] border-[#0E9B00]' : 'bg-slate-50 border-slate-200 group-hover:border-[#0E9B00]'}`}>
                                {checked ? <FiCheck className="text-white size-3" /> : <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>}
                              </div>
                              <span className="text-xs font-bold text-[#1D293D] group-hover:text-[#0E9B00] transition-colors">{label}</span>
                           </label>
                        ))}
                     </div>
                  </div>
                )}
              </div>
              
              <div className="flex-1 flex items-center px-4 border border-slate-100 rounded-xl bg-white relative hover:bg-slate-50 transition-colors">
                <FiMapPin className="text-slate-300 absolute left-4" size={16} />
                <input 
                  type="text" 
                  value={location} 
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Search by location, landmark or project..." 
                  className="w-full pl-8 py-3.5 bg-transparent text-xs font-bold focus:outline-none text-[#1D293D] placeholder-slate-400" 
                />
              </div>
              
              <button type="submit" className="w-full md:w-[130px] py-3.5 bg-[#0E9B00] text-white font-bold text-sm rounded-xl hover:bg-[#0F7715] transition-colors flex items-center justify-center gap-2 shrink-0">
                <FiSearch size={16} /> Search
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 2. MAP SEARCH SECTION */}
      <section className="pt-28 pb-16">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="grid lg:grid-cols-[1.5fr_2.5fr] gap-10 items-center">
            <div>
              <h2 className="text-3xl font-bold text-[#1D293D] mb-4">Find Home on the Map</h2>
              <p className="text-[#626A78] text-sm leading-relaxed mb-8">
                Explore real estate across Hyderabad seamlessly. Pinpoint properties that match your criteria directly on the map, visualize surrounding amenities, and navigate live price markers for a smarter search experience.
              </p>
              <Link href="/properties?view=map" className="inline-flex items-center justify-center px-8 py-3.5 bg-[#0E9B00] text-white font-bold rounded-xl hover:bg-[#0F7715] transition-colors">
                Search Map
              </Link>
            </div>
            
            <div className="relative h-[350px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-slate-100">
               <PropertyMap properties={fallbackProperties} />
               {/* Decorative Price Pins overlay simulation */}
               <div className="absolute top-1/3 left-1/4 px-2 py-1 bg-white shadow-md rounded border border-slate-200 text-xs font-bold text-[#1D293D] flex items-center gap-1 z-10"><span className="w-2 h-2 rounded-full bg-[#0E9B00]"></span> ₹85 Cr</div>
               <div className="absolute top-1/2 left-1/2 px-2 py-1 bg-[#0E9B00] shadow-md rounded border border-[#0E9B00] text-xs font-bold text-white flex items-center gap-1 z-10"><span className="w-2 h-2 rounded-full bg-white"></span> ₹1.2 Cr</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. NEW DEVELOPMENTS */}
      <section className="py-16 bg-white">
        <div className="max-w-[1200px] mx-auto px-4">
          <h2 className="text-2xl font-bold text-[#1D293D] mb-8">New Developments</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. DISCOVER PROPERTIES BY TYPE */}
      <section className="py-16">
        <div className="max-w-[1200px] mx-auto px-4">
          <h2 className="text-2xl font-bold text-[#1D293D] mb-8">Discover Properties By Type</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {[
              { title: 'Villa', count: '1,200', img: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=600&q=80' },
              { title: 'Independent House', count: '850', img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80' },
              { title: 'Residential Apartment', count: '4,500', img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80' },
              { title: 'Builder Floor', count: '920', img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&q=80' },
              { title: 'Farm House', count: '140', img: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&q=80' },
              { title: 'Plot/Land', count: '2,300', img: 'https://images.unsplash.com/photo-1448630360428-65456885c650?w=600&q=80' },
            ].map((item, idx) => (
              <Link key={idx} href={`/properties?propertyType=${item.title.toLowerCase().split(' ')[0]}`} className="relative h-48 md:h-56 rounded-2xl overflow-hidden group">
                <img src={item.img} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1D293D]/90 via-[#1D293D]/30 to-transparent"></div>
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="font-bold text-lg leading-tight">{item.title}</h3>
                  <p className="text-xs text-white/80 mt-0.5">{item.count} Properties</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PROPERTIES IN AREA */}
      <section className="py-16 bg-white">
        <div className="max-w-[1200px] mx-auto px-4">
          <h2 className="text-2xl font-bold text-[#1D293D] mb-1">Properties In Area</h2>
          <p className="text-[#626A78] text-sm mb-8">Hand-picked, verified listings across Hyderabad's most sought-after localities.</p>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { title: 'Madhapur', count: '1219', img: 'https://images.unsplash.com/photo-1479839672679-a46483c0e7c8?w=800&q=80' },
              { title: 'Gachibowli', count: '915', img: 'https://images.unsplash.com/photo-1577903808405-1a84f378a87b?w=800&q=80' },
              { title: 'Jubilee Hills', count: '513', img: 'https://images.unsplash.com/photo-1605810230434-7631ac76ec81?w=800&q=80' },
            ].map((loc, idx) => (
              <Link key={idx} href={`/properties?locality=${loc.title}`} className="relative h-64 rounded-2xl overflow-hidden group">
                <img src={loc.img} alt={loc.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1D293D]/90 via-[#1D293D]/40 to-transparent"></div>
                <div className="absolute bottom-5 left-5 text-white">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur rounded-full text-xs font-bold mb-2">
                     <span className="w-1.5 h-1.5 rounded-full bg-[#0E9B00]"></span> {loc.count} Properties
                  </div>
                  <h3 className="font-bold text-2xl">{loc.title}</h3>
                  <p className="text-xs text-white/80 mt-1 flex items-center gap-1"><FiMapPin size={12} className="text-[#0E9B00]"/> Hyderabad</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 6. POPULAR BUILDERS */}
      <section className="py-16">
        <div className="max-w-[1200px] mx-auto px-4">
          <h2 className="text-2xl font-bold text-[#1D293D] mb-8">Popular Builders</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: 'Aparna Constructions', verified: true, rating: 4.8, new: 12, ongoing: 3, logo: 'https://via.placeholder.com/100?text=AC', img: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=600&q=80' },
              { name: 'My Home Group', verified: true, rating: 4.9, new: 8, ongoing: 5, logo: 'https://via.placeholder.com/100?text=MH', img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&q=80' },
              { name: 'Prestige Estates', verified: true, rating: 4.7, new: 15, ongoing: 2, logo: 'https://via.placeholder.com/100?text=PE', img: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600&q=80' },
            ].map((builder, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group">
                <div className="h-32 relative bg-slate-200">
                   <img src={builder.img} className="w-full h-full object-cover group-hover:scale-105 transition-transform" alt="" />
                   <div className="absolute -bottom-8 left-4 w-16 h-16 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex items-center justify-center p-1">
                      <img src={builder.logo} className="w-full h-full object-contain rounded-lg" alt="" />
                   </div>
                </div>
                <div className="p-5 pt-10">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-bold text-[#1D293D] text-lg flex items-center gap-1.5">{builder.name} {builder.verified && <FiCheckCircle className="text-[#0E9B00] size-4" />}</h3>
                      <div className="flex items-center gap-1 mt-1 text-xs text-[#626A78]">
                        <FiStar className="fill-yellow-400 text-yellow-400" size={12} /> <span className="font-bold text-[#1D293D]">{builder.rating}</span> Rating
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-4 text-xs font-bold text-[#4B566B] mb-5">
                    <div><span className="text-[#0E9B00] text-sm">{builder.new}</span> New Projects</div>
                    <div className="w-[1px] bg-slate-200"></div>
                    <div><span className="text-[#0E9B00] text-sm">{builder.ongoing}</span> Ongoing</div>
                  </div>
                  <Link href={`/builders`} className="block w-full text-center py-2.5 border border-[#0E9B00] text-[#0E9B00] font-bold text-xs rounded-xl hover:bg-[#ECFCE6] transition-colors">
                    View Profile
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. EXPLORE OUR VENDORS */}
      <section className="py-16 bg-white">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="grid lg:grid-cols-[1fr_1.5fr] gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-[#1D293D] mb-4">Explore Our Vendors</h2>
              <p className="text-[#626A78] text-sm leading-relaxed mb-8">
                Connect with trusted property-related service providers across Hyderabad. From interiors to legal help, find the right professional for your needs instantly.
              </p>
              <ul className="space-y-4 mb-8">
                {[
                  '100% Verified Professionals',
                  'Transparent Pricing & Quotes',
                  'Dedicated Customer Support'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm font-bold text-[#1D293D]">
                    <div className="w-5 h-5 rounded-full bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00]"><FiCheck size={12} /></div>
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/vendors" className="inline-flex px-8 py-3.5 bg-[#0E9B00] text-white font-bold rounded-xl hover:bg-[#0F7715] transition-colors">
                Find Vendors
              </Link>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="col-span-2 md:col-span-1 rounded-2xl bg-slate-100 overflow-hidden relative group h-48 md:h-auto">
                 <img src="https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&q=80" className="w-full h-full object-cover group-hover:scale-105 transition-transform" alt="Interiors" />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                 <span className="absolute bottom-4 left-4 text-white font-bold text-sm">Interiors</span>
              </div>
              <div className="rounded-2xl bg-slate-100 overflow-hidden relative group h-48">
                 <img src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=600&q=80" className="w-full h-full object-cover group-hover:scale-105 transition-transform" alt="Property Management" />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                 <span className="absolute bottom-4 left-4 text-white font-bold text-sm">Property Management</span>
              </div>
              <div className="rounded-2xl bg-slate-100 overflow-hidden relative group h-48">
                 <img src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&q=80" className="w-full h-full object-cover group-hover:scale-105 transition-transform" alt="Home Decor" />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                 <span className="absolute bottom-4 left-4 text-white font-bold text-sm">Home Decor</span>
              </div>
              
              {/* Bottom Icon Grid */}
              <div className="col-span-2 md:col-span-3 grid grid-cols-4 lg:grid-cols-8 gap-2 mt-2">
                 {['Home Decor', 'Management', 'Interiors', 'Legal', 'Furniture', 'Electrical', 'Decor', 'Tiles'].map((icon, i) => (
                   <div key={i} className="aspect-square bg-white border border-slate-200 rounded-xl flex items-center justify-center text-[10px] font-bold text-[#4B566B] shadow-sm hover:border-[#0E9B00] hover:text-[#0E9B00] cursor-pointer transition-colors text-center p-2">
                     {icon}
                   </div>
                 ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. WHY CHOOSE REALITY SNAP */}
      <section className="py-20">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="grid lg:grid-cols-[1fr_1.5fr] gap-12 items-center">
            
            <div>
              <h2 className="text-3xl font-bold text-[#1D293D] mb-4">Why Choose Reality Snap?</h2>
              <p className="text-[#626A78] text-sm leading-relaxed mb-8">
                We take the guesswork out of property — verified listings, real market insight, and expert help from first search to final keys. Experience real estate without the hassle.
              </p>
              <div className="relative w-full aspect-square max-w-[400px] mx-auto">
                 <img src="/images/why-us-house.png" alt="Why Choose Us" className="w-full h-full object-contain" onError={(e) => e.target.src='https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=600&q=80'} />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              {[
                { title: 'Find the Best Deals', icon: <FiTag size={20} className="text-[#0E9B00]" />, desc: 'Compare properties instantly to ensure you get the absolute best price available.' },
                { title: 'Zero Commission', icon: <FiShield size={20} className="text-[#007BFF]" />, desc: 'Deal directly with owners and builders. No hidden commissions, no surprise fees.' },
                { title: 'Verified Listings', icon: <FiCheckCircle size={20} className="text-[#A259FF]" />, desc: 'Every home is checked and verified by our team — no fake or duplicate listings.' },
                { title: 'Secure & Reliable', icon: <FiShield size={20} className="text-[#12B76A]" />, desc: 'End-to-end guidance from legal checks to paperwork, handled by trusted experts.' }
              ].map((feature, idx) => (
                <div key={idx} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                  <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mb-5 shadow-sm">
                    {feature.icon}
                  </div>
                  <h3 className="font-bold text-[#1D293D] mb-2">{feature.title}</h3>
                  <p className="text-xs text-[#626A78] leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
            
          </div>
        </div>
      </section>

      {/* 9. MAGAZINE */}
      <section className="py-16 bg-white">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-[#1D293D]">Magazine</h2>
              <p className="text-[#626A78] text-sm mt-1">Expert reports and buyer guides to help you make smarter decisions.</p>
            </div>
            <Link href="/magazine" className="text-sm font-bold text-[#0E9B00] hover:underline">
              View all articles
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {articles.map((article) => (
              <Link key={article._id} href={article.slug ? `/magazine/${article.slug}` : '/magazine'} className="group bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col">
                <div className="relative h-48 bg-slate-200 overflow-hidden shrink-0">
                  {article.image && <img src={article.image} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="font-bold text-[#1D293D] line-clamp-2 mb-2 group-hover:text-[#0E9B00] transition-colors">{article.title}</h3>
                  <p className="text-xs text-[#626A78] line-clamp-2 mb-4 flex-1">{article.excerpt}</p>
                  <span className="text-[10px] font-bold text-[#0E9B00] uppercase tracking-wider">{article.category}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 10. MOBILE APP DOWNLOAD */}
      <section className="py-20">
        <div className="max-w-[1200px] mx-auto px-4">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#ECFCE6] to-white border border-[#0E9B00]/10 px-8 py-12 md:px-16 md:py-16 shadow-sm">
            <div className="grid lg:grid-cols-[1.5fr_1fr] gap-10 items-center relative z-10">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-[#1D293D] mb-4">Take Reality Snap<br/>Wherever You Go</h2>
                <p className="text-[#626A78] text-sm mb-8 max-w-md">
                  Get instant alerts on new listings, save your favourites, and chat with agents on the go. Download the Reality Snap app for Android and iOS.
                </p>
                <div className="flex flex-wrap gap-4">
                  <a href="#" className="flex items-center gap-3 px-6 py-3 rounded-xl bg-black text-white hover:bg-slate-800 transition shadow-md">
                    <FaApple size={24} />
                    <span className="text-left leading-tight"><span className="block text-[10px] uppercase tracking-wide text-white/70">Download on the</span><span className="block text-sm font-bold">App Store</span></span>
                  </a>
                  <a href="#" className="flex items-center gap-3 px-6 py-3 rounded-xl bg-black text-white hover:bg-slate-800 transition shadow-md">
                    <FaGooglePlay size={20} />
                    <span className="text-left leading-tight"><span className="block text-[10px] uppercase tracking-wide text-white/70">Get it on</span><span className="block text-sm font-bold">Google Play</span></span>
                  </a>
                </div>
              </div>
              
              <div className="hidden lg:flex justify-end relative h-64">
                <img src="/images/app-mockup.png" alt="App Mockup" className="absolute top-1/2 -translate-y-1/2 max-h-[150%] object-contain drop-shadow-2xl" onError={(e) => e.target.style.display='none'} />
              </div>
            </div>
            
            {/* Decorative background elements */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#0E9B00]/5 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#0E9B00]/5 rounded-full blur-2xl"></div>
          </div>
        </div>
      </section>

      {/* FOOTER PRE-CTA */}
      <section className="bg-[#183129] py-16 text-center">
        <h2 className="text-2xl font-bold text-white mb-6">Ready to find Your Perfect Property?</h2>
        <div className="flex justify-center gap-4">
          <Link href="/properties" className="px-8 py-3 bg-[#0E9B00] text-white font-bold rounded-xl hover:bg-[#0F7715] transition-colors">Start Searching</Link>
          <Link href="/contact" className="px-8 py-3 bg-white text-[#1D293D] font-bold rounded-xl hover:bg-slate-50 transition-colors">Contact Us</Link>
        </div>
      </section>
    </div>
  );
}
