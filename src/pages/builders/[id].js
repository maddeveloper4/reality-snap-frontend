import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { builderAPI, reviewAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { FiStar, FiMapPin, FiArrowLeft, FiCalendar, FiHome, FiCheckCircle, FiPhone, FiMail, FiGlobe, FiShield, FiAward } from 'react-icons/fi';

export default function BuilderDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const [builder, setBuilder] = useState(null);
  const [projects, setProjects] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (id) fetchBuilder(); }, [id]);

  const fetchBuilder = async () => {
    try {
      const [builderRes, projectRes, reviewRes] = await Promise.all([
        builderAPI.getById(id),
        builderAPI.getProjects(id),
        reviewAPI.getAll({ entityType: 'builder', entity: id })
      ]);
      setBuilder(builderRes.data.data);
      setProjects(projectRes.data.data || []);
      setReviews(reviewRes.data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="h-48 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse mb-6"></div>
      <div className="h-8 w-72 bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
    </div>
  );

  if (!builder) return <div className="text-center py-20"><p className="text-slate-500">Builder not found.</p></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"><FiArrowLeft /> Back to Builders</button>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
        <div className="flex items-start gap-4">
          <div className="w-20 h-20 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center text-3xl font-bold">
            {builder.companyName?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{builder.companyName}</h1>
              {builder.isVerified && <FiCheckCircle className="text-brand-500" />}
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-slate-500">
              {builder.establishedYear && <span className="flex items-center gap-1"><FiCalendar size={12} /> Est. {builder.establishedYear}</span>}
              {builder.operatingCities?.length > 0 && <span className="flex items-center gap-1"><FiMapPin size={12} /> {builder.operatingCities.join(', ')}</span>}
              {builder.rating > 0 && <span className="flex items-center gap-1"><FiStar className="text-gold-500 fill-gold-500" size={12} /> {builder.rating?.toFixed(1)} ({builder.totalReviews} reviews)</span>}
            </div>
          </div>
        </div>
        <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mt-4">{builder.description}</p>
      </div>

      <div className="grid sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-center">
          <FiHome className="mx-auto text-brand-500 mb-2" size={20} />
          <div className="text-xl font-bold text-slate-900 dark:text-white">{builder.completedProjects?.length || 0}</div>
          <div className="text-xs text-slate-500">Completed</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-center">
          <FiAward className="mx-auto text-brand-500 mb-2" size={20} />
          <div className="text-xl font-bold text-slate-900 dark:text-white">{projects.filter(p => p.status === 'ongoing').length}</div>
          <div className="text-xs text-slate-500">Ongoing</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-center">
          <FiMapPin className="mx-auto text-brand-500 mb-2" size={20} />
          <div className="text-xl font-bold text-slate-900 dark:text-white">{builder.operatingCities?.length || 0}</div>
          <div className="text-xs text-slate-500">Cities</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-center">
          <FiShield className="mx-auto text-gold-500 mb-2" size={20} />
          <div className="text-xl font-bold text-slate-900 dark:text-white">{builder.reraNumbers?.length || 0}</div>
          <div className="text-xs text-slate-500">RERA Registrations</div>
        </div>
      </div>

      {builder.completedProjects?.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Completed Projects</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {builder.completedProjects.map((proj, i) => (
              <div key={i} className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
                <h3 className="font-medium text-slate-900 dark:text-white">{proj.name}</h3>
                <div className="text-sm text-slate-500 mt-1 space-y-0.5">
                  <p className="capitalize">{proj.type} | {proj.units} units</p>
                  <p>{proj.location} | {proj.year}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {projects.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Current Projects</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {projects.map((project) => (
              <Link key={project._id} href={`/projects/${project._id}`} className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4 hover:shadow-md transition">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-medium text-slate-900 dark:text-white">{project.name}</h3>
                  <span className={`px-2 py-0.5 text-xs rounded-full ${project.status === 'ongoing' ? 'bg-brand-100 text-brand-700' : 'bg-amber-100 text-amber-700'}`}>{project.status}</span>
                </div>
                <p className="text-sm text-slate-500">{project.address?.locality}, {project.address?.city}</p>
                {project.configurations?.length > 0 && <p className="text-sm text-brand-600 font-medium mt-1">From {formatPrice(Math.min(...project.configurations.map(c => c.price)))}</p>}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Contact</h2>
          <div className="space-y-3 text-sm">
            {builder.contactInfo?.phone && <a href={`tel:${builder.contactInfo.phone}`} className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-brand-600"><FiPhone size={14} /> {builder.contactInfo.phone}</a>}
            {builder.contactInfo?.email && <a href={`mailto:${builder.contactInfo.email}`} className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-brand-600"><FiMail size={14} /> {builder.contactInfo.email}</a>}
            {builder.contactInfo?.website && <a href={builder.contactInfo.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-slate-600 dark:text-slate-300 hover:text-brand-600"><FiGlobe size={14} /> {builder.contactInfo.website}</a>}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Reviews</h2>
          {reviews.length === 0 ? <p className="text-sm text-slate-500">No reviews yet.</p> : (
            <div className="space-y-3">
              {reviews.slice(0, 5).map((review) => (
                <div key={review._id} className="border-b border-slate-100 dark:border-slate-700/50 pb-3 last:border-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="flex">{[...Array(5)].map((_, i) => <FiStar key={i} size={10} className={i < review.rating ? 'text-gold-500 fill-gold-500' : 'text-slate-300'} />)}</div>
                    <span className="text-xs text-slate-400">{review.user?.name}</span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
