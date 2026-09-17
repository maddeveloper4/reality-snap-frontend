import Link from 'next/link';
import { FiStar, FiArrowRight } from 'react-icons/fi';
import PropertyCard from '@/components/property/PropertyCard';

export default function RecommendedForYouSection({ recommendations }) {
  if (!recommendations || recommendations.length === 0) return null;

  return (
    <section className="py-16 bg-gradient-to-b from-brand-50 to-white relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-brand-200/40 rounded-full blur-3xl z-0 pointer-events-none"></div>
      
      <div className="max-w-[1440px] mx-auto px-4 lg:px-20 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-600">
                <FiStar size={16} className="fill-brand-500" />
              </div>
              <span className="text-sm font-bold text-brand-600 uppercase tracking-wider">AI Powered</span>
            </div>
            <h2 className="text-3xl font-bold text-slate-900 dark:text-[#0D1931] dark:text-[#B8CDF4] mb-2">Recommended For You</h2>
            <p className="text-slate-600 dark:text-[#0D1931] dark:text-[#B8CDF4] max-w-2xl">Based on your search history and preferences, our AI suggests these properties might be a perfect match.</p>
          </div>
          <Link href="/properties" className="mt-4 md:mt-0 text-brand-600 font-bold hover:text-brand-700 flex items-center gap-1 group text-sm">
            See all matches <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendations.slice(0, 3).map(property => (
            <PropertyCard key={property._id} property={property} />
          ))}
        </div>
      </div>
    </section>
  );
}
