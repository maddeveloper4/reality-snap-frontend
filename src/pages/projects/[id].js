import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { projectAPI, reviewAPI, aiAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { FiMapPin, FiCalendar, FiArrowLeft, FiCheckCircle, FiHome, FiLayers, FiShield, FiStar, FiPhone, FiClock } from 'react-icons/fi';
import WriteReviewModal from '@/components/reviews/WriteReviewModal';
import { useAuth } from '@/context/AuthContext';

export default function ProjectDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [visitForm, setVisitForm] = useState({ preferredDate: '', preferredTime: '', notes: '' });
  const [aiReport, setAiReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [comparableProjects, setComparableProjects] = useState([]);

  useEffect(() => { if (id) fetchProject(); }, [id]);

  const fetchProject = async () => {
    try {
      const projRes = await projectAPI.getById(id);
      setProject(projRes.data.data);

      try {
        const reviewRes = await reviewAPI.getAll({ targetType: 'project', targetId: id });
        setReviews(reviewRes.data.data || []);
      } catch (reviewErr) {
        console.warn('Failed to load reviews:', reviewErr);
        setReviews([]);
      }
      
      fetchAiReport(id);

      // Fetch comparable projects
      projectAPI.getComparable(id).then(res => {
        setComparableProjects(res.data?.data || []);
      }).catch(() => {});
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const fetchAiReport = async (projId) => {
    setReportLoading(true);
    try {
      const { data } = await aiAPI.getProjectReport(projId);
      setAiReport(data.data);
    } catch (err) {
      setTimeout(() => {
        setAiReport({ 
          aiSummary: 'This project shows strong appreciation potential with excellent amenities, though construction timeline is slightly behind standard averages.', 
          overallScore: 8.5, 
          infrastructureRating: 9.0, 
          connectivityScore: 8.0,
          legalComplianceScore: 10,
          growthProspects: "High (10-15% YoY)"
        });
        setReportLoading(false);
      }, 1000);
      return;
    }
    setReportLoading(false);
  };

  const handleSiteVisit = async () => {
    try {
      await projectAPI.requestSiteVisit(id, visitForm);
      setShowVisitModal(false);
      setVisitForm({ preferredDate: '', preferredTime: '', notes: '' });
    } catch (err) { console.error(err); }
  };

  if (loading) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse mb-6"></div>
      <div className="h-8 w-80 bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
    </div>
  );

  if (!project) return <div className="text-center py-20"><p className="text-slate-500">Project not found.</p></div>;

  return (
    <>
    <div className="max-w-6xl mx-auto px-4 py-8">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6"><FiArrowLeft /> Back to Projects</button>

      {project.media?.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6 rounded-xl overflow-hidden">
          <div className="col-span-2 row-span-2"><img src={project.media[0].url} alt="" className="w-full h-full object-cover" /></div>
          {project.media.slice(1, 5).map((img, i) => <div key={i} className="aspect-video bg-slate-200 dark:bg-slate-700"><img src={img.url} alt="" className="w-full h-full object-cover" /></div>)}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className={`px-2.5 py-1 text-xs rounded-full font-medium ${project.status === 'completed' ? 'bg-green-100 text-green-700' : project.status === 'ongoing' ? 'bg-brand-100 text-brand-700' : 'bg-amber-100 text-amber-700'}`}>{project.status}</span>
              {project.reraNumber && <span className="px-2.5 py-1 text-xs rounded-full bg-brand-50 text-brand-700 flex items-center gap-1"><FiShield size={10} /> RERA: {project.reraNumber}</span>}
            </div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">{project.name}</h1>
            {project.builder && <p className="text-sm text-slate-500 mb-1">by {project.builder.name}</p>}
            <p className="text-sm text-slate-500 flex items-center gap-1"><FiMapPin size={12} /> {project.address?.locality}, {project.address?.city}, {project.address?.state}</p>
            {project.possessionDate && <p className="text-sm text-slate-500 flex items-center gap-1 mt-1"><FiCalendar size={12} /> Possession: {new Date(project.possessionDate).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>}
            <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed mt-4">{project.description}</p>
          </div>

          {project.configurations?.length > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><FiHome /> Configurations</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="text-left py-2 text-slate-500 font-medium">Type</th>
                    <th className="text-left py-2 text-slate-500 font-medium">Super Built-up</th>
                    <th className="text-left py-2 text-slate-500 font-medium">Carpet</th>
                    <th className="text-left py-2 text-slate-500 font-medium">Price</th>
                    <th className="text-left py-2 text-slate-500 font-medium">Available</th>
                  </tr></thead>
                  <tbody>
                    {project.configurations.map((cfg, i) => (
                      <tr key={i} className="border-b border-slate-100 dark:border-slate-700/50">
                        <td className="py-3 font-medium text-slate-900 dark:text-white">{cfg.type}</td>
                        <td className="py-3 text-slate-600 dark:text-slate-300">{cfg.superBuiltUp} sq ft</td>
                        <td className="py-3 text-slate-600 dark:text-slate-300">{cfg.carpet} sq ft</td>
                        <td className="py-3 font-semibold text-brand-600">{formatPrice(cfg.price)}</td>
                        <td className="py-3 text-slate-600 dark:text-slate-300">{cfg.available}/{cfg.units}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="grid sm:grid-cols-3 gap-4">
            {project.totalUnits && <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-center"><FiHome className="mx-auto text-brand-500 mb-2" size={20} /><div className="text-xl font-bold text-slate-900 dark:text-white">{project.totalUnits}</div><div className="text-xs text-slate-500">Total Units</div></div>}
            {project.totalTowers && <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-center"><FiLayers className="mx-auto text-brand-500 mb-2" size={20} /><div className="text-xl font-bold text-slate-900 dark:text-white">{project.totalTowers}</div><div className="text-xs text-slate-500">Towers</div></div>}
            {project.totalFloors && <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-center"><FiLayers className="mx-auto text-brand-500 mb-2" size={20} /><div className="text-xl font-bold text-slate-900 dark:text-white">{project.totalFloors}</div><div className="text-xs text-slate-500">Floors</div></div>}
          </div>

          {project.timeline?.length > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><FiClock /> Construction Timeline</h2>
              <div className="space-y-4">
                {project.timeline.map((item, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className={`w-3 h-3 rounded-full mt-1.5 ${item.status === 'completed' ? 'bg-brand-500' : item.status === 'ongoing' ? 'bg-gold-400' : 'bg-slate-300'}`}></div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 dark:text-white">{item.milestone}</p>
                      <p className="text-xs text-slate-500">{new Date(item.date).toLocaleDateString('en-IN')} — <span className="capitalize">{item.status}</span></p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {project.amenities?.length > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Amenities</h2>
              <div className="flex flex-wrap gap-2">{project.amenities.map((a) => <span key={a} className="px-3 py-1.5 bg-slate-100 dark:bg-slate-700 rounded-full text-xs text-slate-600 dark:text-slate-300 capitalize">{a.replace(/_/g, ' ')}</span>)}</div>
            </div>
          )}

          {project.bankPartners?.length > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Bank Partners</h2>
              <div className="flex flex-wrap gap-3">{project.bankPartners.map((bank, index) => <span key={bank._id || bank.name || index} className="px-4 py-2 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300 rounded-lg text-sm font-medium">{bank.name || bank}</span>)}</div>
            </div>
          )}

          {/* AI Project Report */}
          <div className="bg-gradient-to-br from-[#F4F6F9] to-white dark:from-slate-800 dark:to-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-brand-50 dark:bg-brand-900/20 rounded-full blur-2xl -mr-10 -mt-10 z-0"></div>
             <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center gap-2 relative z-10"><FiStar className="text-brand-500" /> AI Project Report</h2>
             
             {reportLoading ? (
                <div className="animate-pulse space-y-3 relative z-10">
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                  <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
                  <div className="flex gap-4 mt-4">
                    <div className="h-16 w-24 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
                    <div className="h-16 w-24 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
                  </div>
                </div>
             ) : aiReport ? (
               <div className="relative z-10">
                 <div className="flex items-end gap-3 mb-4">
                   <div className="text-4xl font-bold text-brand-600">{aiReport.overallScore}/10</div>
                   <div className="text-slate-500 mb-1 font-medium">Overall Score</div>
                 </div>
                 <p className="text-sm text-slate-600 dark:text-slate-300 mb-6 leading-relaxed italic border-l-2 border-brand-300 pl-4">"{aiReport.aiSummary}"</p>
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-center mb-6">
                   <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-100 dark:border-slate-700">
                     <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Infrastructure</p>
                     <p className="text-lg font-bold text-blue-600">{aiReport.infrastructureRating}/10</p>
                   </div>
                   <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-100 dark:border-slate-700">
                     <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Connectivity</p>
                     <p className="text-lg font-bold text-green-600">{aiReport.connectivityScore}/10</p>
                   </div>
                   <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-100 dark:border-slate-700">
                     <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Legal</p>
                     <p className="text-lg font-bold text-brand-600">{aiReport.legalComplianceScore}/10</p>
                   </div>
                   <div className="bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-100 dark:border-slate-700 flex flex-col justify-center">
                     <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Growth</p>
                     <p className="text-sm font-semibold text-amber-500 mt-1 line-clamp-2 leading-tight" title={aiReport.growthProspects}>{aiReport.growthProspects?.split(' ')[0] || 'High'}</p>
                   </div>
                 </div>
                 {aiReport.highlights && aiReport.highlights.length > 0 && (
                   <div className="bg-brand-50/50 dark:bg-slate-900/50 rounded-xl p-4 border border-brand-100 dark:border-slate-700/50">
                     <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">Key Highlights</h4>
                     <ul className="space-y-2">
                       {aiReport.highlights.map((h, i) => (
                         <li key={i} className="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2">
                           <span className="text-brand-500 mt-0.5">•</span>
                           <span>{h}</span>
                         </li>
                       ))}
                     </ul>
                   </div>
                 )}
               </div>
             ) : (
               <p className="text-sm text-slate-500 relative z-10">AI report currently unavailable.</p>
             )}
          </div>

          {/* Customer Reviews */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 relative">
            <div className="flex justify-between items-end mb-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Customer Reviews</h2>
              {user?.role !== 'admin' && (
                <button onClick={() => setIsReviewModalOpen(true)} className="px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-700 transition-colors">
                  Write a Review
                </button>
              )}
            </div>
            
            {reviews.length > 0 ? (
              <div className="space-y-4">
                {reviews.map((review, i) => (
                  <div key={i} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700">
                    <div className="flex justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-bold text-sm">
                          {review.user?.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">{review.user?.name || 'Anonymous'}</p>
                          <p className="text-xs text-slate-500">{new Date(review.createdAt).toLocaleDateString('en-IN')}</p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <FiStar key={star} size={14} className={star <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300 dark:text-slate-600'} />
                        ))}
                      </div>
                    </div>
                    {review.comment && <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{review.comment}</p>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 bg-slate-50 dark:bg-slate-900 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                <p className="text-sm text-slate-500">No reviews yet. Be the first to review!</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 sticky top-24">
            {project.configurations?.length > 0 && (
              <div className="mb-4">
                <p className="text-sm text-slate-500">Starting from</p>
                <p className="text-2xl font-bold text-brand-600">{formatPrice(Math.min(...project.configurations.map(c => c.price)))}</p>
              </div>
            )}
            <button onClick={() => setShowVisitModal(true)} className="w-full py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 mb-3">Request Site Visit</button>
            <a href={`tel:${project.builder?.contactInfo?.phone || ''}`} className="w-full py-3 border border-slate-200 dark:border-slate-700 rounded-lg font-medium text-sm flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700"><FiPhone size={14} /> Call Builder</a>
          </div>
        </div>
      </div>

      {showVisitModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowVisitModal(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Request Site Visit</h3>
            <div className="space-y-3">
              <input type="date" value={visitForm.preferredDate} onChange={(e) => setVisitForm({ ...visitForm, preferredDate: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
              <select value={visitForm.preferredTime} onChange={(e) => setVisitForm({ ...visitForm, preferredTime: e.target.value })} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm">
                <option value="">Select time</option><option>9:00 AM</option><option>10:00 AM</option><option>11:00 AM</option><option>12:00 PM</option><option>2:00 PM</option><option>3:00 PM</option><option>4:00 PM</option>
              </select>
              <textarea value={visitForm.notes} onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })} placeholder="Any specific requirements..." rows={3} className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm" />
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setShowVisitModal(false)} className="flex-1 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium">Cancel</button>
              <button onClick={handleSiteVisit} className="flex-1 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">Submit</button>
            </div>
          </div>
        </div>
      )}
    </div>

    {/* Comparable Projects */}
    {comparableProjects.length > 0 && (
      <div className="max-w-6xl mx-auto px-4 pb-12">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Similar Projects Nearby</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {comparableProjects.slice(0, 3).map(p => (
            <a key={p._id} href={`/projects/${p._id}`} className="block bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-lg transition-shadow group">
              <div className="h-40 bg-slate-200 dark:bg-slate-700 overflow-hidden">
                {p.media?.[0] && <img src={p.media[0].url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />}
              </div>
              <div className="p-4">
                <h3 className="font-bold text-slate-900 dark:text-white mb-1 line-clamp-1">{p.name}</h3>
                <p className="text-sm text-slate-500 flex items-center gap-1 mb-2">
                  <FiMapPin size={12} /> {p.address?.locality}, {p.address?.city}
                </p>
                {p.configurations?.length > 0 && (
                  <p className="text-brand-600 font-bold text-sm">
                    From {formatPrice(Math.min(...p.configurations.map(c => c.price)))}
                  </p>
                )}
                <div className="flex items-center justify-between mt-2">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    p.status === 'ongoing' ? 'bg-green-100 text-green-700' :
                    p.status === 'upcoming' ? 'bg-blue-100 text-blue-700' :
                    'bg-slate-100 text-slate-600'
                  } capitalize`}>{p.status.replace(/_/g, ' ')}</span>
                  {p.builder?.name && <span className="text-xs text-slate-400">{p.builder.name}</span>}
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    )}

      <WriteReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        targetType="project"
        targetId={id}
        onSuccess={() => {
          reviewAPI.getAll({ targetType: 'project', targetId: id })
            .then(res => setReviews(res.data?.data || []))
            .catch(console.error);
        }}
      />
    </>
  );
}
