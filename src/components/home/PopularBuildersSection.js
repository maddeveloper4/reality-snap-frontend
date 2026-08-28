
import Link from 'next/link';
import { FiCheckCircle } from 'react-icons/fi';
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
    <div className="py-20 px-4 max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-slate-900 dark:text-white">Popular Builders</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Partnering with the finest real estate developers</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {builders.map((b, i) => (
          <Link key={i} href={`/builders/${b.id}`} className="block border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden bg-white dark:bg-ink-900 hover:shadow-xl transition-all">
            <div className="h-40 relative bg-slate-100 dark:bg-white dark:bg-slate-900/5">
              <ImageWithFallback src={b.bg} className="w-full h-full object-cover" alt="Builder Project" />
              <div className="absolute -bottom-8 left-6 w-16 h-16 bg-white dark:bg-ink-900 rounded-xl shadow border border-slate-100 dark:border-white/5 overflow-hidden p-1">
                <ImageWithFallback src={b.logo} className="w-full h-full object-cover rounded-lg" alt="Logo" />
              </div>
            </div>
            <div className="pt-10 p-6">
              <h3 className="font-bold text-slate-900 dark:text-white text-lg flex items-center gap-2">
                {b.name} <FiCheckCircle className="text-brand-500 w-4 h-4" />
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{b.location}</p>
              
              <div className="flex justify-between text-sm mb-4">
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Projects</p>
                  <p className="font-bold text-slate-900 dark:text-white">{b.projects}</p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Ongoing</p>
                  <p className="font-bold text-slate-900 dark:text-white">{b.ongoing}</p>
                </div>
                <div>
                  <p className="text-slate-500 dark:text-slate-400">Starting</p>
                  <p className="font-bold text-brand-600">{b.price}</p>
                </div>
              </div>
              
              <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-white/5 pt-4">
                <span className="bg-slate-100 dark:bg-white dark:bg-slate-900/5 px-2 py-1 rounded">RERA Registered</span>
                <span>3 days ago</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
