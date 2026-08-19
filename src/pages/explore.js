import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { propertyAPI } from '@/services/api';
import PropertyCard from '@/components/property/PropertyCard';
import { formatPrice } from '@/utils/cn';
import { FiTrendingUp, FiStar, FiMapPin, FiActivity, FiArrowRight, FiCheckCircle } from 'react-icons/fi';
import { FaGavel } from 'react-icons/fa';

export default function ExplorePage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBundle();
  }, []);

  const fetchBundle = async () => {
    try {
      setLoading(true);
      const res = await propertyAPI.getExploreBundle();
      setData(res.data.data);
    } catch (err) {
      console.error('Failed to fetch explore bundle:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6F9]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-[#F4F6F9] pb-24">
      <Head>
        <title>Explore Real Estate · Reality Snap</title>
      </Head>

      {/* Hero Banners */}
      {data.heroBanners?.length > 0 && (
        <div className="relative w-full h-[400px] md:h-[500px] bg-slate-900 overflow-hidden">
          <img src={data.heroBanners[0].imageUrl} alt={data.heroBanners[0].title} className="w-full h-full object-cover opacity-60" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 drop-shadow-lg">{data.heroBanners[0].title}</h1>
            <Link href={data.heroBanners[0].targetUrl || '/properties'} className="px-8 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-lg transition-all transform hover:scale-105">
              Explore Now
            </Link>
          </div>
        </div>
      )}

      <div className="max-w-[1200px] mx-auto px-4 -mt-10 relative z-10">
        
        {/* Platform Stats */}
        {data.stats && (
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-10 mb-16 flex flex-wrap justify-between items-center gap-6">
            <div className="text-center flex-1">
              <div className="text-3xl font-black text-slate-800">{data.stats.totalProperties}+</div>
              <div className="text-sm font-medium text-slate-500 uppercase tracking-wider mt-1">Properties</div>
            </div>
            <div className="hidden md:block w-px h-12 bg-slate-200"></div>
            <div className="text-center flex-1">
              <div className="text-3xl font-black text-slate-800">{data.stats.totalProjects}+</div>
              <div className="text-sm font-medium text-slate-500 uppercase tracking-wider mt-1">Projects</div>
            </div>
            <div className="hidden md:block w-px h-12 bg-slate-200"></div>
            <div className="text-center flex-1">
              <div className="text-3xl font-black text-slate-800">{data.stats.verifiedBuilders}+</div>
              <div className="text-sm font-medium text-slate-500 uppercase tracking-wider mt-1">Verified Builders</div>
            </div>
          </div>
        )}

        {/* Featured Properties */}
        {data.featuredProperties?.length > 0 && (
          <section className="mb-16">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2"><FiStar className="text-amber-500" /> Featured Properties</h2>
              <Link href="/properties?tier=featured" className="text-brand-600 font-bold text-sm hover:underline flex items-center gap-1">View All <FiArrowRight /></Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {data.featuredProperties.map(property => (
                <PropertyCard key={property._id} property={property} />
              ))}
            </div>
          </section>
        )}

        {/* Hot Locations */}
        {data.hotLocations?.length > 0 && (
          <section className="mb-16">
            <div className="flex items-center mb-8">
              <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2"><FiTrendingUp className="text-rose-500" /> Hot Localities in {data.hotLocations[0].city}</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {data.hotLocations.map((loc, i) => (
                <Link key={i} href={`/properties?locality=${encodeURIComponent(loc.locality)}`} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-shadow group flex flex-col items-center text-center">
                  <div className="w-12 h-12 bg-brand-50 rounded-full flex items-center justify-center text-brand-600 mb-3 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                    <FiMapPin size={20} />
                  </div>
                  <h3 className="font-bold text-slate-800 mb-1">{loc.locality}</h3>
                  <p className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md">{loc.count} Properties</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* Top Builders */}
          {data.topBuilders?.length > 0 && (
            <section className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2"><FiCheckCircle className="text-blue-500" /> Top Verified Builders</h2>
              <div className="space-y-4">
                {data.topBuilders.map(builder => (
                  <Link key={builder._id} href={`/builders`} className="flex items-center justify-between p-4 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200">
                    <div>
                      <h4 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                        {builder.name}
                        {builder.isVerified && <FiCheckCircle className="text-blue-500" size={16} />}
                      </h4>
                      <p className="text-sm text-slate-500">{builder.totalProjects} active projects</p>
                    </div>
                    <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-1 rounded-lg text-sm font-bold">
                      <FiStar className="fill-amber-500 text-amber-500" size={14} /> {builder.rating?.toFixed(1)}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Live Auctions */}
          {data.liveAuctions?.length > 0 && (
            <section className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
              <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2"><FaGavel className="text-brand-600" /> Live Auctions</h2>
              <div className="space-y-4">
                {data.liveAuctions.map(auction => (
                  <Link key={auction._id} href={`/auction`} className="block p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-brand-300 transition-colors relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-2 h-full bg-brand-500"></div>
                    <h4 className="font-bold text-slate-800 truncate pr-4">{auction.property?.title || 'Premium Property'}</h4>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="text-sm text-slate-500 flex items-center gap-1"><FiActivity className="text-green-500 animate-pulse" /> Live Now</div>
                      <div className="font-black text-brand-700">{formatPrice(auction.currentBid)}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
