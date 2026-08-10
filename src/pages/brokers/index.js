import { useState, useEffect } from 'react';
import Link from 'next/link';
import Head from 'next/head';
import { agentAPI } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import { CITY } from '@/utils/locations';
import { 
  FiSearch, FiMapPin, FiStar, FiHome, FiTrendingUp, FiActivity, FiChevronDown
} from 'react-icons/fi';

export default function BrokersPage() {
  const { t } = useLanguage();
  const [brokers, setBrokers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { fetchBrokers(); }, []);

  const fetchBrokers = async () => {
    setLoading(true);
    try {
      const params = { city: CITY };
      if (search) params.search = search;
      const { data } = await agentAPI.getAll(params);
      setBrokers(data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const onSubmit = (e) => { e.preventDefault(); fetchBrokers(); };

  // Fallback dummy data if DB is empty to match Figma layout
  const dummyAgents = Array(8).fill({
    _id: 'dummy',
    name: 'Neha Sharma',
    rating: 4.8,
    reviews: 120,
    city: 'Hyderabad',
    state: 'Telangana',
    specialization: 'Residential Sales',
    dealsClosed: '300+',
    avatar: '/images/properties/agent-placeholder.png'
  });

  const displayAgents = brokers.length >= 4 ? brokers : dummyAgents.map((agent, i) => ({ ...agent, _id: `dummy${i}` }));

  return (
    <>
      <Head>
        <title>Find Expert Agents · Reality Snap</title>
        <meta name="description" content="Connect with verified agents who can help you buy, sell or rent property." />
      </Head>
      
      <div className="bg-[#F4F6F9] min-h-screen pb-20">
        
        {/* Hero Section */}
        <div className="relative w-full h-[450px] bg-slate-900 overflow-hidden flex flex-col items-center justify-center pt-8">
          <div className="absolute inset-0 opacity-60 mix-blend-overlay">
            <img src="/images/banners/agents-hero.png" alt="Agents Hero" className="w-full h-full object-cover" onError={(e) => e.target.src='https://via.placeholder.com/1200x500'} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-slate-900/40"></div>
          
          <div className="relative z-10 text-center px-4 w-full max-w-5xl flex flex-col items-center">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 drop-shadow-md">Find Expert Agents</h1>
            <p className="text-lg text-white/90 drop-shadow mb-6">Connect with verified agents who can help you buy, sell or rent property.</p>
            
            <button className="px-6 py-2.5 bg-transparent border-2 border-white text-white font-bold rounded-lg hover:bg-white hover:text-slate-900 transition-colors mb-12">
              Become an agent
            </button>
            
            {/* Integrated Search Bar */}
            <form onSubmit={onSubmit} className="bg-white p-2 rounded-xl shadow-2xl w-full flex flex-col md:flex-row gap-2">
              <div className="flex-1 flex items-center px-4 border border-slate-200 rounded-lg bg-slate-50 relative">
                <FiMapPin className="text-slate-400 absolute left-4" />
                <input 
                  type="text" 
                  value={search} 
                  onChange={(e) => setSearch(e.target.value)} 
                  placeholder="Search by location..." 
                  className="w-full pl-8 py-3 bg-transparent text-sm focus:outline-none text-[#1D293D]" 
                />
              </div>
              
              <div className="w-full md:w-56 relative border border-slate-200 rounded-lg bg-slate-50">
                <select className="w-full appearance-none pl-4 pr-10 py-3 bg-transparent text-sm text-[#1D293D] focus:outline-none cursor-pointer">
                  <option value="">Property Type</option>
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                </select>
                <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>

              <div className="w-full md:w-48 relative border border-slate-200 rounded-lg bg-slate-50">
                <select className="w-full appearance-none pl-4 pr-10 py-3 bg-transparent text-sm text-[#1D293D] focus:outline-none cursor-pointer">
                  <option value="">Price</option>
                  <option value="0-50L">Under 50L</option>
                  <option value="50L-1Cr">50L - 1Cr</option>
                </select>
                <FiChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>

              <button type="submit" className="w-full md:w-auto px-8 py-3 bg-[#0E9B00] text-white font-bold rounded-lg hover:bg-[#0F7715] transition-colors flex items-center justify-center gap-2">
                <FiSearch /> Search
              </button>
            </form>
          </div>
        </div>

        {/* Value Prop Overlapping Cards */}
        <div className="max-w-[1200px] mx-auto px-4 relative -mt-8 z-20 mb-16">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-6 flex flex-col items-center text-center hover:-translate-y-1 transition-transform">
              <div className="w-12 h-12 bg-[#ECFCE6] text-[#0E9B00] rounded-full flex items-center justify-center mb-4">
                <FiHome size={24} />
              </div>
              <h3 className="font-bold text-[#1D293D] text-sm">Looking to sell?</h3>
              <p className="text-xs text-[#626A78] mt-1">Get a free appraisal</p>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-6 flex flex-col items-center text-center hover:-translate-y-1 transition-transform">
              <div className="w-12 h-12 bg-[#ECFCE6] text-[#0E9B00] rounded-full flex items-center justify-center mb-4">
                <FiTrendingUp size={24} />
              </div>
              <h3 className="font-bold text-[#1D293D] text-sm">Value your property</h3>
              <p className="text-xs text-[#626A78] mt-1">To understand its value</p>
            </div>
            
            <div className="bg-white rounded-xl shadow-lg border border-slate-100 p-6 flex flex-col items-center text-center hover:-translate-y-1 transition-transform">
              <div className="w-12 h-12 bg-[#ECFCE6] text-[#0E9B00] rounded-full flex items-center justify-center mb-4">
                <FiActivity size={24} />
              </div>
              <h3 className="font-bold text-[#1D293D] text-sm">See recently sold</h3>
              <p className="text-xs text-[#626A78] mt-1">Properties in your area</p>
            </div>
          </div>
        </div>

        {/* All Agents Grid */}
        <div className="max-w-[1200px] mx-auto px-4">
          <h2 className="text-2xl font-bold text-[#1D293D] mb-8">All Agents</h2>
          
          {loading ? (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => <div key={i} className="h-80 bg-slate-200 rounded-2xl animate-pulse"></div>)}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {displayAgents.map((agent) => (
                <Link key={agent._id} href={`/brokers/${agent._id}`} className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition-shadow group flex flex-col">
                  {/* Photo Top Half */}
                  <div className="h-48 bg-slate-200 relative overflow-hidden shrink-0">
                    {agent.avatar ? (
                      <img src={agent.avatar} alt={agent.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onError={(e) => e.target.src='https://via.placeholder.com/300'} />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-[#1D293D] text-white text-4xl font-bold">
                        {agent.name?.[0]?.toUpperCase()}
                      </div>
                    )}
                  </div>
                  
                  {/* Info Bottom Half */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-[#1D293D] text-base mb-1 truncate">{agent.name}</h3>
                      <div className="flex items-center gap-1.5 text-xs text-[#626A78] mb-3">
                        <FiStar className="text-yellow-400 fill-yellow-400" size={14} />
                        <span className="font-bold text-[#1D293D]">{agent.rating?.toFixed(1) || '4.8'}</span>
                        <span>({agent.totalReviews || agent.reviews || 120} Reviews)</span>
                      </div>
                      <p className="text-[11px] text-[#4B566B] mb-1 truncate">{agent.city || 'Hyderabad'}, {agent.state || 'Telangana'}</p>
                      <p className="text-[11px] text-[#4B566B] truncate">Specialization: {agent.specialization || 'Residential Sales'}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <p className="text-xs font-bold text-[#1D293D]">Deals Closed: {agent.dealsClosed || '150+'}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

      </div>
    </>
  );
}
