import { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { vendorAPI } from '@/services/api';
import { CITY } from '@/utils/locations';
import { 
  FiSearch, FiMapPin, FiStar, FiChevronDown, FiHeart, FiShield, FiBriefcase 
} from 'react-icons/fi';
import { 
  MdOutlineDesignServices, MdOutlineHouseSiding, MdOutlineElectricalServices, 
  MdOutlineChair, MdOutlinePlumbing, MdOutlineGavel, MdOutlineApps, MdOutlineWidgets
} from 'react-icons/md';

const categories = [
  { id: '', name: 'All', icon: <MdOutlineApps size={24} /> },
  { id: 'home_decor', name: 'Home Decor', icon: <MdOutlineWidgets size={24} /> },
  { id: 'property_management', name: 'Property Management', icon: <MdOutlineHouseSiding size={24} /> },
  { id: 'interiors', name: 'Interiors', icon: <MdOutlineDesignServices size={24} /> },
  { id: 'legal_services', name: 'Legal Services', icon: <MdOutlineGavel size={24} /> },
  { id: 'furniture', name: 'Furniture', icon: <MdOutlineChair size={24} /> },
  { id: 'electrical', name: 'Electrical', icon: <MdOutlineElectricalServices size={24} /> },
  { id: 'flooring_tiles', name: 'Decor', icon: <MdOutlinePlumbing size={24} /> },
  { id: 'flooring_tiles2', name: 'Flooring & Tiles', icon: <MdOutlinePlumbing size={24} /> },
];

export default function VendorsPage() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => { fetchVendors(); }, [selectedCategory]);

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const params = { city: CITY };
      if (selectedCategory) params.category = selectedCategory;
      if (search) params.search = search;
      const { data } = await vendorAPI.getAll(params);
      setVendors(data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  // Fallback dummy data if DB is empty to match Figma layout
  const dummyVendors = [
    { _id: 'dummy1', companyName: 'Modern Living Interiors', rating: 4.8, reviews: 342, address: { city: 'Madhapur, Hyderabad' }, image: 'https://via.placeholder.com/400x300', price: '₹2 Lakhs' },
    { _id: 'dummy2', companyName: 'Elite Electrical Care', rating: 4.7, reviews: 215, address: { city: 'Kukatpally, Hyderabad' }, image: 'https://via.placeholder.com/400x300', price: '₹5,000' },
    { _id: 'dummy3', companyName: 'Metro Tiles Company', rating: 4.6, reviews: 142, address: { city: 'Gachibowli, Hyderabad' }, image: 'https://via.placeholder.com/400x300', price: '₹1.5 Lakhs' },
    { _id: 'dummy4', companyName: 'Real Estate Consulting', rating: 4.9, reviews: 412, address: { city: 'Banjara Hills, Hyderabad' }, image: 'https://via.placeholder.com/400x300', price: '₹2 Lakhs' },
    { _id: 'dummy5', companyName: 'Vastu Properties', rating: 4.5, reviews: 89, address: { city: 'Jubilee Hills, Hyderabad' }, image: 'https://via.placeholder.com/400x300', price: '₹50,000' },
    { _id: 'dummy6', companyName: 'NSS Housing & Infra', rating: 4.7, reviews: 231, address: { city: 'Banjara Hills, Hyderabad' }, image: 'https://via.placeholder.com/400x300', price: '₹80,000' },
  ];

  const displayVendors = vendors.length >= 6 ? vendors : dummyVendors;

  return (
    <>
      <Head>
        <title>Vendors & Services Marketplace · Reality Snap</title>
        <meta name="description" content="Connect with trusted property-related service providers in Hyderabad." />
      </Head>
      
      <div className="bg-[#F4F6F9] min-h-screen pb-20">
        
        {/* Hero Section */}
        <div className="relative w-full h-[350px] bg-[#183129] overflow-hidden flex flex-col items-center justify-center pt-8">
          <div className="absolute inset-0 opacity-40 mix-blend-overlay">
            <img src="/images/vendors-hero.png" alt="Vendors Hero" className="w-full h-full object-cover" onError={(e) => e.target.src='https://via.placeholder.com/1200x400'} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#183129]/90 via-transparent to-[#183129]/40"></div>
          
          <div className="relative z-10 text-center px-4 w-full max-w-4xl flex flex-col items-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-md">Vendors</h1>
            <p className="text-sm md:text-base text-white/90 drop-shadow-sm mb-12 max-w-2xl leading-relaxed">
              Connect with trusted property-related services in Hyderabad across 7 categories. From interiors to property management, find the right professional for your needs.
            </p>
            
            {/* Integrated Search Bar (Floating) */}
            <form onSubmit={(e) => { e.preventDefault(); fetchVendors(); }} className="bg-white p-2 rounded-xl shadow-2xl w-full max-w-4xl flex flex-col md:flex-row gap-2 absolute -bottom-8">
              <div className="flex-1 flex items-center px-4 border border-slate-200 rounded-lg bg-slate-50 relative">
                <FiSearch className="text-[#0E9B00] absolute left-4" />
                <input 
                  type="text" 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)} 
                  placeholder="Search by location..." 
                  className="w-full pl-8 py-3 bg-transparent text-sm focus:outline-none text-[#1D293D]" 
                />
              </div>

              <div className="w-full md:w-48 relative border border-slate-200 rounded-lg bg-slate-50">
                <select className="w-full appearance-none pl-4 pr-10 py-3 bg-transparent text-sm text-[#1D293D] font-medium focus:outline-none cursor-pointer">
                  <option value="">Rating</option>
                  <option value="4">4+ Stars</option>
                  <option value="3">3+ Stars</option>
                </select>
                <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>

              <div className="w-full md:w-56 relative border border-slate-200 rounded-lg bg-slate-50">
                <select className="w-full appearance-none pl-4 pr-10 py-3 bg-transparent text-sm text-[#1D293D] font-medium focus:outline-none cursor-pointer">
                  <option value="">Specialization</option>
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                </select>
                <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>

              <button type="submit" className="w-full md:w-32 py-3 bg-white border border-[#0E9B00] text-[#0E9B00] font-bold rounded-lg hover:bg-[#ECFCE6] transition-colors">
                Search
              </button>
            </form>
          </div>
        </div>

        <div className="max-w-[1200px] mx-auto px-4 mt-20">
          
          {/* Categories Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-9 gap-4 mb-12">
            {categories.map((cat) => (
              <button 
                key={cat.id || 'all'} 
                onClick={() => setSelectedCategory(cat.id)} 
                className={`py-5 px-2 rounded-2xl border flex flex-col items-center justify-center text-center transition-all ${selectedCategory === cat.id ? 'border-[#0E9B00] bg-[#ECFCE6]/30 shadow-sm' : 'border-slate-200 bg-white hover:border-[#0E9B00]/50'}`}
              >
                <div className={`mb-3 ${selectedCategory === cat.id ? 'text-[#0E9B00]' : 'text-[#4B566B]'}`}>
                  {cat.icon}
                </div>
                <span className={`text-[11px] font-bold px-1 ${selectedCategory === cat.id ? 'text-[#1D293D]' : 'text-[#626A78]'}`}>{cat.name}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            
            {/* Sidebar Filters */}
            <div className="w-full lg:w-64 shrink-0">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-[#1D293D]">Filters</h2>
                <button className="text-sm font-bold text-[#0E9B00] hover:underline">Clear All</button>
              </div>
              
              <div className="space-y-8">
                
                {/* Subcategory */}
                <div>
                  <h3 className="text-sm font-bold text-[#1D293D] mb-4">Subcategory</h3>
                  
                  <div className="flex flex-col gap-4">
                    <div>
                      <p className="text-xs font-bold text-[#1D293D] mb-2">Location</p>
                      <div className="relative mb-3">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 size-3.5" />
                        <input type="text" placeholder="Search location" className="w-full pl-8 py-2 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-[#0E9B00]" />
                      </div>
                      <div className="space-y-2">
                        {['Kukatpally', 'Secunderabad', 'Madhapur', 'Gachibowli', 'Jubilee Hills', 'Banjara Hills'].map(loc => (
                          <label key={loc} className="flex items-center gap-2 cursor-pointer group">
                            <div className="w-4 h-4 rounded border border-slate-300 flex items-center justify-center group-hover:border-[#0E9B00]">
                              <div className="w-2.5 h-2.5 rounded-sm bg-[#0E9B00] hidden"></div>
                            </div>
                            <span className="text-sm text-[#4B566B]">{loc}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Specialization */}
                <div>
                  <h3 className="text-sm font-bold text-[#1D293D] mb-3">Specialization</h3>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1.5 border border-slate-200 rounded-lg text-[11px] font-bold text-[#4B566B] bg-white cursor-pointer hover:border-[#0E9B00]">Residential Interiors</span>
                    <span className="px-3 py-1.5 border border-[#0E9B00] rounded-lg text-[11px] font-bold text-white bg-[#0E9B00] cursor-pointer">Commercial Spaces</span>
                    <span className="px-3 py-1.5 border border-slate-200 rounded-lg text-[11px] font-bold text-[#4B566B] bg-white cursor-pointer hover:border-[#0E9B00]">Turnkey Projects</span>
                  </div>
                </div>

                {/* Rating */}
                <div>
                  <h3 className="text-sm font-bold text-[#1D293D] mb-3">Rating</h3>
                  <div className="space-y-2">
                    {[5, 4, 3, 2, 1].map(stars => (
                      <label key={stars} className="flex items-center gap-2 cursor-pointer group">
                        <div className="w-4 h-4 rounded border border-slate-300 flex items-center justify-center group-hover:border-[#0E9B00]"></div>
                        <div className="flex gap-0.5">
                          {[...Array(5)].map((_, i) => <FiStar key={i} className={i < stars ? "fill-[#0E9B00] text-[#0E9B00]" : "text-slate-200"} size={12} />)}
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <h3 className="text-sm font-bold text-[#1D293D] mb-4">Price Range</h3>
                  <div className="flex justify-between items-center text-xs font-bold text-[#4B566B] mb-2">
                    <span>₹50,000</span>
                    <span>₹10,00,000+</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full relative mb-1">
                    <div className="absolute left-[20%] right-[30%] h-full bg-[#0E9B00] rounded-full"></div>
                    <div className="absolute left-[20%] top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-[#0E9B00] rounded-full shadow-sm cursor-pointer -ml-2"></div>
                    <div className="absolute right-[30%] top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-[#0E9B00] rounded-full shadow-sm cursor-pointer -mr-2"></div>
                  </div>
                </div>
                
              </div>
            </div>

            {/* Vendor Grid */}
            <div className="flex-1">
              <div className="flex justify-between items-center mb-6">
                <p className="text-sm font-bold text-[#1D293D]">350 Results</p>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-[#626A78]">Sort by:</span>
                  <select className="bg-transparent font-bold text-[#1D293D] focus:outline-none">
                    <option>Recommended</option>
                    <option>Highest Rated</option>
                  </select>
                </div>
              </div>

              {loading ? (
                <div className="grid sm:grid-cols-2 gap-6">
                  {[...Array(4)].map((_, i) => <div key={i} className="h-80 bg-slate-200 rounded-2xl animate-pulse"></div>)}
                </div>
              ) : (
                <>
                  <div className="grid sm:grid-cols-2 gap-6 mb-10">
                    {displayVendors.map((vendor) => (
                      <div key={vendor._id} className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-lg transition-shadow flex flex-col group overflow-hidden relative">
                        
                        {/* Top Image */}
                        <div className="h-48 bg-slate-200 relative overflow-hidden shrink-0">
                          <img src={vendor.image || vendor.logo || `https://via.placeholder.com/600x400?text=${vendor.companyName}`} alt={vendor.companyName} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          <div className="absolute top-3 left-3 bg-white px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#FFB800]"></span>
                            <span className="text-[10px] font-bold text-[#1D293D] uppercase tracking-wider">{vendor.category || 'Interiors'}</span>
                          </div>
                          <button className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm shadow-sm flex items-center justify-center text-slate-400 hover:text-[#FF1F2A] hover:bg-white transition-colors">
                            <FiHeart size={16} />
                          </button>
                        </div>

                        {/* Bottom Info */}
                        <div className="p-5 flex-1 flex flex-col bg-white">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="text-base font-bold text-[#1D293D] truncate pr-2">{vendor.companyName}</h3>
                          </div>
                          
                          <div className="flex items-center gap-1.5 text-xs text-[#626A78] mb-3">
                            <FiStar className="text-yellow-400 fill-yellow-400" size={14} />
                            <span className="font-bold text-[#1D293D]">{vendor.rating?.toFixed(1) || '4.8'}</span>
                            <span>({vendor.totalReviews || vendor.reviews || 0} Reviews)</span>
                          </div>
                          
                          <div className="flex items-center gap-1.5 text-xs text-[#4B566B] mb-4 truncate">
                            <FiMapPin className="text-[#0E9B00] shrink-0" size={14} />
                            {vendor.address?.city || 'Hyderabad'}
                          </div>
                          
                          <div className="flex gap-2 text-[10px] text-[#0E9B00] font-bold mb-5">
                            <span className="px-2 py-1 bg-[#ECFCE6] border border-[#0E9B00]/20 rounded-full flex items-center gap-1">
                              <FiShield size={12} /> Verified Vendor
                            </span>
                            <span className="px-2 py-1 bg-[#ECFCE6] border border-[#0E9B00]/20 rounded-full flex items-center gap-1">
                              <FiBriefcase size={12} /> 50+ Projects
                            </span>
                          </div>
                          
                          <div className="mt-auto flex justify-between items-end pt-4 border-t border-slate-100">
                            <div>
                              <p className="text-[10px] text-[#626A78] uppercase font-bold mb-0.5">Starting</p>
                              <p className="font-bold text-[#1D293D] text-sm">{vendor.price || (vendor.pricing?.startingPrice ? `₹${vendor.pricing.startingPrice}` : '₹2 Lakhs')}</p>
                            </div>
                            <Link href={`/vendors/${vendor._id}`} className="px-4 py-2 bg-white border border-[#0E9B00] text-[#0E9B00] font-bold text-xs rounded-lg hover:bg-[#ECFCE6] transition-colors">
                              View Profile
                            </Link>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>

                  {/* Pagination placeholder */}
                  <div className="flex justify-center items-center gap-1">
                    <button className="w-8 h-8 rounded border border-slate-200 flex items-center justify-center text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00]">&lt;</button>
                    <button className="w-8 h-8 rounded border border-[#0E9B00] bg-[#ECFCE6] flex items-center justify-center text-[#0E9B00] font-bold">1</button>
                    <button className="w-8 h-8 rounded border border-slate-200 flex items-center justify-center text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00]">2</button>
                    <button className="w-8 h-8 rounded border border-slate-200 flex items-center justify-center text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00]">3</button>
                    <span className="px-2 text-slate-400">...</span>
                    <button className="w-8 h-8 rounded border border-slate-200 flex items-center justify-center text-[#4B566B] hover:border-[#0E9B00] hover:text-[#0E9B00]">&gt;</button>
                  </div>
                </>
              )}
            </div>

          </div>
        </div>
      </div>
    </>
  );
}
