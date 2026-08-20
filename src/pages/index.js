import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import MainSearchBar from '@/components/search/MainSearchBar';
import { analyticsAPI, builderAPI, propertyAPI } from '@/services/api';
import { FiTrendingUp, FiMapPin, FiStar, FiArrowRight } from 'react-icons/fi';
import { formatPrice } from '@/utils/cn';

export default function LandingPage() {
  const [builders, setBuilders] = useState([]);
  const [hotspots, setHotspots] = useState([]);
  const [properties, setProperties] = useState([]);
  
  useEffect(() => {
    // Fetch Top Builders
    builderAPI.getAll({ limit: 4, sort: '-rating' }).then(res => {
      setBuilders(res.data?.data || []);
    }).catch(() => {});
    
    // Fetch Hot Locations
    analyticsAPI.getHotspots({ limit: 4 }).then(res => {
      setHotspots(res.data?.data || []);
    }).catch(() => {});
    
    // Fetch Featured Properties (assuming propertyAPI has getAll)
    if (propertyAPI.getAll) {
      propertyAPI.getAll({ limit: 4, isFeatured: true }).then(res => {
        setProperties(res.data?.data || []);
      }).catch(() => {});
    }
  }, []);

  return (
    <div className="bg-white min-h-screen">
      <Head>
        <title>Reality Snap - The Smarter Way to Buy, Sell & Invest</title>
      </Head>
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden flex flex-col items-center justify-center text-center px-4">
        <div className="absolute inset-0 z-0">
          <img src="/images/hero-bg.jpg" alt="Hero Background" className="w-full h-full object-cover" onError={e => e.target.src = 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1920&q=80'} />
          <div className="absolute inset-0 bg-black/50"></div>
        </div>
        
        <div className="relative z-10 w-full max-w-4xl mx-auto text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 drop-shadow-md">Find Your Perfect Property</h1>
          <p className="text-lg md:text-xl text-white/90 mb-10 drop-shadow max-w-2xl mx-auto">
            Discover premium homes, expert builders, and live real estate auctions across top cities.
          </p>
          <div className="w-full max-w-3xl mx-auto bg-white rounded-2xl p-2 shadow-2xl">
            <MainSearchBar />
          </div>
        </div>
      </div>

      {/* Featured Properties */}
      <div className="py-20 px-4 max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-2"><FiStar className="text-brand-500" /> Featured Properties</h2>
            <p className="text-slate-500 mt-2">Handpicked exclusive properties just for you.</p>
          </div>
          <Link href="/properties" className="text-brand-600 font-semibold hover:text-brand-700 items-center gap-1 hidden md:flex">
            View All <FiArrowRight />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {!Array.isArray(properties) || properties.length === 0 ? (
            <div className="col-span-full py-10 text-center text-slate-500">No properties available</div>
          ) : (
            properties.map(p => (
              <Link href={`/properties/${p._id || p.id}`} key={p._id || p.id} className="group border border-slate-200 rounded-2xl overflow-hidden hover:shadow-xl transition-all">
                <div className="h-48 bg-slate-200 overflow-hidden">
                   <img src={p.images?.[0]?.url || 'https://via.placeholder.com/400x300'} alt={p.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
                <div className="p-5 bg-white">
                  <h3 className="font-bold text-slate-900 truncate mb-1">{p.title}</h3>
                  <p className="text-sm text-slate-500 mb-3 truncate"><FiMapPin className="inline mr-1"/> {p.address?.locality || p.city || 'Location'}</p>
                  <p className="text-xl font-extrabold text-brand-600">{formatPrice(p.price)}</p>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>

      {/* Hot Locations */}
      <div className="py-20 px-4 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 flex items-center justify-center gap-2 mb-2"><FiTrendingUp className="text-brand-500" /> Hot Locations</h2>
            <p className="text-slate-500">High growth areas with maximum investment potential.</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {!Array.isArray(hotspots) || hotspots.length === 0 ? (
               <div className="col-span-full py-10 text-center text-slate-500">No hotspot data available yet.</div>
            ) : hotspots.map((spot, i) => (
              <Link href={`/properties?city=${spot.city}&locality=${spot.locality}`} key={i} className="relative h-64 rounded-2xl overflow-hidden group">
                <img src={`https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80`} alt={spot.locality} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-6">
                  <h3 className="text-white font-bold text-xl">{spot.locality}</h3>
                  <p className="text-white/80 text-sm">{spot.city}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Top Builders */}
      <div className="py-20 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900">Top Trusted Builders</h2>
          <p className="text-slate-500 mt-2">Partnering with the finest real estate developers.</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {!Array.isArray(builders) || builders.length === 0 ? (
             <div className="col-span-full py-10 text-center text-slate-500">No builder profiles found.</div>
          ) : builders.map(builder => (
            <Link href={`/builders/${builder._id}`} key={builder._id} className="border border-slate-200 rounded-2xl p-6 text-center hover:shadow-xl transition-all hover:-translate-y-1 bg-white">
              <div className="w-20 h-20 mx-auto bg-slate-100 rounded-full flex items-center justify-center mb-4 overflow-hidden border border-slate-200">
                {builder.logo ? (
                  <img src={builder.logo} alt={builder.name} className="w-full h-full object-contain p-2" />
                ) : (
                  <span className="text-2xl font-bold text-slate-400">{builder.name?.[0]}</span>
                )}
              </div>
              <h3 className="font-bold text-slate-900 text-lg mb-1">{builder.name}</h3>
              <p className="text-sm text-slate-500 mb-3">{builder.projectsCount || 0} Projects</p>
              <div className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-1 rounded text-xs font-bold">
                <FiStar className="fill-amber-500" /> {builder.rating || '4.8'}
              </div>
            </Link>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}
