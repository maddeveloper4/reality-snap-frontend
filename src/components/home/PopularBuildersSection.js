
import Link from 'next/link';
import { FiCheckCircle, FiMapPin } from 'react-icons/fi';
import ImageWithFallback from '@/components/common/ImageWithFallback';

export default function PopularBuildersSection({ builders: apiBuilders = [] }) {
  // Ensure apiBuilders is an array
  const safeBuilders = Array.isArray(apiBuilders) ? apiBuilders : [];
  
  // Use real data from API, fallback to some defaults if missing fields
  const builders = safeBuilders.map(b => {
    // If the backend returns a 'media' array instead of direct fields
    const logoMedia = b.media?.find(m => m.type === 'logo' || m.role === 'logo') || b.media?.[0];
    const bgMedia = b.media?.find(m => m.type === 'cover' || m.role === 'cover') || b.media?.[1];

    return {
      id: b._id || b.id,
      name: b.name,
      location: b.address?.city || b.city || 'Location unavailable',
      projects: b.projectsCount || b.totalProjects || 0,
      ongoing: b.ongoingProjects || 0,
      price: b.startingPrice ? `₹${b.startingPrice}` : 'Price on request',
      logo: b.logo || logoMedia?.url || logoMedia?.path || `https://ui-avatars.com/api/?name=${encodeURIComponent(b.name || 'B')}&background=0D8ABC&color=fff`,
      bg: b.coverImage || b.banner || bgMedia?.url || bgMedia?.path || `https://via.placeholder.com/400x200?text=${encodeURIComponent(b.name || 'Builder')}+Cover`,
      rating: b.rating || '4.8'
    };
  });

  return (
    <div className="py-12 px-4 max-w-7xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl md:text-[28px] font-bold text-[#1a2b4b] dark:text-white tracking-tight">Popular Builders</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {builders.map((b, i) => (
          <Link key={i} href={`/builders/${b.id}`} className="block border border-slate-200 dark:border-white/10 rounded-[20px] overflow-hidden bg-white dark:bg-ink-900 hover:shadow-lg transition-all p-3">
            <div className="h-[180px] relative bg-slate-100 dark:bg-slate-800 rounded-[12px] overflow-hidden">
              <ImageWithFallback src={b.bg} className="w-full h-full object-cover" alt="Builder Project" />
              <div className="absolute bottom-3 left-3 w-12 h-12 bg-white dark:bg-ink-900 rounded-lg shadow-sm border border-slate-100 dark:border-white/5 overflow-hidden p-1.5 flex items-center justify-center">
                <ImageWithFallback src={b.logo} className="max-w-full max-h-full object-contain" alt="Logo" />
              </div>
            </div>
            
            <div className="pt-4 pb-2 px-1">
              <h3 className="font-bold text-[#1a2b4b] dark:text-white text-[17px]">
                {b.name}
              </h3>
              
              <div className="flex items-center gap-1.5 mt-2 text-[13px] text-slate-600 dark:text-slate-400">
                <FiMapPin className="text-[#00B14F]" size={14} />
                <span>{b.location}</span>
              </div>
              
              <div className="flex items-center gap-5 mt-4 text-[13px] font-medium text-slate-700 dark:text-slate-300">
                <div className="flex items-center gap-1.5">
                  <FiCheckCircle className="text-slate-800 dark:text-white" size={14} />
                  <span>Projects: {b.projects}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <FiCheckCircle className="text-slate-800 dark:text-white" size={14} />
                  <span>Ongoing: {b.ongoing}</span>
                </div>
              </div>
              
              <div className="mt-4">
                <span className="inline-block bg-[#00B14F]/10 text-[#00B14F] px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wide">
                  RERA Registered
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
