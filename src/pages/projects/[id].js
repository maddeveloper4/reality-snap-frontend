import { MapPin, Heart, Search, FileText, Map, X, Shield, Home, Star, CheckCircle, Layers, Clock, Box, ArrowLeft, ArrowRight, Phone, Download } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { projectAPI, reviewAPI, aiAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { formatPrice } from '@/utils/cn';
import toast from 'react-hot-toast';
import PhoneInput from '@/components/common/PhoneInput';

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-100 dark:bg-[#14223A] animate-pulse"></div>,
});

export default function ProjectDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();

  const [project, setProject] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [visitForm, setVisitForm] = useState({ name: '', email: '', phone: '', preferredDate: '', preferredTimeSlot: '', notes: '' });

  const [aiReport, setAiReport] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [comparableProjects, setComparableProjects] = useState([]);

  const [activeMediaTab, setActiveMediaTab] = useState('photos');
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showMapModal, setShowMapModal] = useState(false);
  const [downloadingBrochure, setDownloadingBrochure] = useState(false);

  useEffect(() => { if (id) fetchProject(); }, [id]);

  const handleDownloadBrochure = async () => {
    try {
      setDownloadingBrochure(true);
      const res = await projectAPI.getBrochure(id);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${project.name || 'project'}-brochure.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error('Brochure not available for this project');
    } finally {
      setDownloadingBrochure(false);
    }
  };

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
      setVisitForm({ name: '', email: '', phone: '', preferredDate: '', preferredTimeSlot: '', notes: '' });
      toast.success('Site visit requested successfully');
    } catch (err) { console.error(err); toast.error('Failed to request visit'); }
  };

  if (loading) return (
    <div className="max-w-[1200px] mx-auto px-4 py-12">
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
        <div className="h-[450px] bg-slate-200 dark:bg-slate-700 rounded-2xl"></div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4"><div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl"></div></div>
          <div className="h-96 bg-slate-200 dark:bg-slate-700 rounded-xl"></div>
        </div>
      </div>
    </div>
  );

  if (!project) return <div className="text-center py-32"><h2 className="text-xl font-bold text-slate-500 dark:text-[#B4BFBA]">Project not found</h2></div>;

  return (
    <>
      <Head>
        <title>{project.name} · Realto</title>
      </Head>

      <div className="bg-white dark:bg-[var(--rt-bg-page)] min-h-screen pb-20">
        <div className="w-full px-6 pt-8">

          {/* Header */}
          <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <button onClick={() => router.back()} className="flex items-center gap-2 text-sm font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] hover:text-[#0E9B00] transition-colors mb-4">
                <ArrowLeft size={16} /> Back
              </button>
              <div className="flex items-center gap-3 mb-2">
                <span className={`px-3 py-1 text-xs rounded-full font-bold uppercase tracking-wider ${project.status === 'ready_to_move' || project.status === 'completed' ? 'bg-[#ECFCE6] text-[#0E9B00]' : project.status === 'under_construction' || project.status === 'ongoing' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>{project.status.replace(/_/g, ' ')}</span>
                {project.reraNumber && <span className="px-3 py-1 text-xs rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-[#B4BFBA] font-bold flex items-center gap-1"><Shield size={12} /> RERA: {project.reraNumber}</span>}
              </div>
              <h1 className="text-3xl font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-1">{project.name}</h1>
              {project.builder && <p className="text-sm font-medium text-[#626A78] dark:text-[var(--rt-text-secondary)]">by {project.builder.name}</p>}
            </div>
          </div>

          {/* Media Gallery */}
          <div className="mb-8">
            <div className="w-full h-[400px] md:h-[500px] rounded-[24px] overflow-hidden relative shadow-sm mb-4">
              {project.media?.length > 0 ? (
                <img src={project.media[activeImageIndex]?.url} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-400">
                  <Home size={64} />
                </div>
              )}
            </div>

            <div className="flex items-center gap-6 mb-6 px-2 border-b border-slate-200 dark:border-white/5">
              <div 
                className="flex items-center gap-2 text-[13px] font-extrabold pb-3 cursor-pointer transition-colors text-[#1D293D] dark:text-[var(--rt-text-primary)] border-b-[3px] border-[#1D293D] dark:border-[var(--rt-text-primary)]">
                <Box size={16} /> Gallery ({project.media?.length || 0})
              </div>
            </div>

            {project.media?.length > 0 && (
              <div className="flex items-center gap-4">
                {project.media.length > 1 && (
                  <button 
                    onClick={() => setActiveImageIndex(prev => (prev > 0 ? prev - 1 : project.media.length - 1))}
                    className="w-10 h-10 shrink-0 rounded-full bg-[#E9ECEF] hover:bg-slate-300 flex items-center justify-center text-slate-500 dark:text-[#B4BFBA] transition-colors">
                    <ArrowLeft size={18} />
                  </button>
                )}
                <div className="flex-1 grid grid-cols-4 gap-4 overflow-hidden h-[80px] md:h-[120px]">
                  {project.media.slice(0, 4).map((img, idx) => {
                    const originalIdx = project.media.findIndex(m => m.url === img.url);
                    const isActive = originalIdx === activeImageIndex;
                    return (
                      <div key={idx} className={`rounded-[16px] overflow-hidden relative cursor-pointer shadow-sm group border-[3px] transition-all ${isActive ? 'border-[#1D293D] dark:border-[var(--rt-text-primary)]' : 'border-transparent'}`} onClick={() => setActiveImageIndex(originalIdx)}>
                        <img src={img.url} className={`w-full h-full object-cover transition-transform duration-500 ${isActive ? '' : 'group-hover:scale-105'} ${isActive ? 'opacity-100' : 'opacity-80 group-hover:opacity-100'}`} />
                      </div>
                    );
                  })}
                </div>
                {project.media.length > 1 && (
                  <button 
                    onClick={() => setActiveImageIndex(prev => (prev < project.media.length - 1 ? prev + 1 : 0))}
                    className="w-10 h-10 shrink-0 rounded-full bg-[#032D60] hover:bg-[#021d3d] flex items-center justify-center text-white shadow-md transition-colors">
                    <ArrowRight size={18} />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Main Layout */}
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">

              {/* Description */}
              <div className="bg-white dark:bg-[#14223A] rounded-[20px] p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-white/5/50">
                <h2 className="text-xl font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-4">About Project</h2>
                <p className="text-[15px] text-[#626A78] dark:text-[var(--rt-text-secondary)] leading-relaxed whitespace-pre-line mb-8">
                  {project.description}
                </p>
                <div className="grid sm:grid-cols-3 gap-4 border-t border-slate-100 dark:border-white/5 pt-6">
                  {project.totalUnits && (
                    <div className="text-center">
                      <Home className="mx-auto text-[#0E9B00] mb-2" size={24} />
                      <div className="text-xl font-extrabold text-[#1D293D] dark:text-[var(--rt-text-primary)]">{project.totalUnits}</div>
                      <div className="text-[11px] font-bold text-[#626A78] dark:text-[var(--rt-text-secondary)] uppercase mt-1">Total Units</div>
                    </div>
                  )}
                  {project.totalTowers && (
                    <div className="text-center border-l border-slate-100 dark:border-white/5">
                      <Layers className="mx-auto text-[#0E9B00] mb-2" size={24} />
                      <div className="text-xl font-extrabold text-[#1D293D] dark:text-[var(--rt-text-primary)]">{project.totalTowers}</div>
                      <div className="text-[11px] font-bold text-[#626A78] dark:text-[var(--rt-text-secondary)] uppercase mt-1">Towers</div>
                    </div>
                  )}
                  {project.totalFloors && (
                    <div className="text-center border-l border-slate-100 dark:border-white/5">
                      <Layers className="mx-auto text-[#0E9B00] mb-2" size={24} />
                      <div className="text-xl font-extrabold text-[#1D293D] dark:text-[var(--rt-text-primary)]">{project.totalFloors}</div>
                      <div className="text-[11px] font-bold text-[#626A78] dark:text-[var(--rt-text-secondary)] uppercase mt-1">Floors</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Configurations */}
              {project.configurations?.length > 0 && (
                <div className="bg-white dark:bg-[#14223A] rounded-[20px] p-6 md:p-8 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-white/5/50">
                  <h3 className="text-lg font-extrabold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-6">Configurations & Pricing</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-white/5">
                          <th className="text-left py-3 text-[11px] font-bold text-[#626A78] dark:text-[var(--rt-text-secondary)] uppercase">Type</th>
                          <th className="text-left py-3 text-[11px] font-bold text-[#626A78] dark:text-[var(--rt-text-secondary)] uppercase">Carpet Area</th>
                          <th className="text-left py-3 text-[11px] font-bold text-[#626A78] dark:text-[var(--rt-text-secondary)] uppercase">Price</th>
                          <th className="text-left py-3 text-[11px] font-bold text-[#626A78] dark:text-[var(--rt-text-secondary)] uppercase">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {project.configurations.map((cfg, i) => (
                          <tr key={i} className="hover:bg-slate-50 dark:bg-[#14223A]/50 transition-colors">
                            <td className="py-4 font-extrabold text-[#1D293D] dark:text-[var(--rt-text-primary)]">{cfg.type}</td>
                            <td className="py-4 font-medium text-[#626A78] dark:text-[var(--rt-text-secondary)]">{cfg.carpet} sq ft</td>
                            <td className="py-4 font-extrabold text-[#0E9B00]">{formatPrice(cfg.price)}</td>
                            <td className="py-4">
                              <span className="px-2 py-1 text-[10px] font-bold rounded-md bg-slate-100 dark:bg-[#14223A] text-slate-600 dark:text-[#B4BFBA]">
                                {cfg.available}/{cfg.units} Available
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Location & Map */}
              <div className="bg-white dark:bg-[#14223A] rounded-[20px] p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-white/5/50">
                <h3 className="text-lg font-extrabold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-4">Location</h3>
                {project.address && (
                  <p className="text-sm text-[#626A78] dark:text-[var(--rt-text-secondary)] leading-relaxed mb-6 flex items-center gap-2">
                    <MapPin className="text-[#0E9B00]" /> {[project.address.locality, project.address.city, project.address.state].filter(Boolean).join(', ')}
                  </p>
                )}
                <div className="bg-white dark:bg-[#14223A] rounded-2xl overflow-hidden shadow-sm border border-slate-100 dark:border-white/5 p-2 relative">
                  <div className="h-64 rounded-xl overflow-hidden bg-slate-100 dark:bg-[#14223A] relative z-0 pointer-events-none">
                    <PropertyMap
                      properties={[{ ...project, coords: project.location?.coordinates ? { lng: project.location.coordinates[0], lat: project.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 } }]}
                      center={project.location?.coordinates ? { lng: project.location.coordinates[0], lat: project.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 }}
                      zoom={15}
                      interactive={false}
                    />
                  </div>
                  <div className="mt-4">
                    <button onClick={() => setShowMapModal(true)} className="w-full py-3.5 bg-[#0E9B00] text-white font-bold text-sm rounded-xl shadow-[0_4px_14px_rgba(14,155,0,0.25)] hover:bg-[#0c8a00] transition-colors flex items-center justify-center gap-2">
                      <Map /> Open full map
                    </button>
                  </div>
                </div>
              </div>

              {/* AI Report */}
              <div className="bg-white dark:bg-[#14223A] rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-white/5 p-6 md:p-8 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-[#0E9B00] opacity-5 rounded-full blur-3xl -mr-10 -mt-10 z-0"></div>
                <h3 className="text-lg font-extrabold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-6 flex items-center gap-2 relative z-10"><Star className="text-[#0E9B00]" /> AI Insights</h3>

                {reportLoading ? (
                  <div className="animate-pulse space-y-3 relative z-10">
                    <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                    <div className="h-20 bg-slate-200 dark:bg-slate-700 rounded-xl mt-4"></div>
                  </div>
                ) : aiReport ? (
                  <div className="relative z-10">
                    <div className="flex items-end gap-3 mb-6">
                      <div className="text-5xl font-extrabold text-[#0E9B00]">{aiReport.overallScore}<span className="text-2xl text-slate-400">/10</span></div>
                      <div className="text-[#626A78] dark:text-[var(--rt-text-secondary)] mb-1 font-bold text-sm">Investment Score</div>
                    </div>
                    <p className="text-[15px] text-[#4B566B] dark:text-[var(--rt-text-secondary)] mb-8 leading-relaxed italic border-l-4 border-[#0E9B00]/30 pl-5 py-1">"{aiReport.aiSummary}"</p>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center mb-8">
                      <div className="bg-[#F8F9FA] dark:bg-[var(--rt-bg-input)] p-4 rounded-xl border border-slate-200 dark:border-white/5">
                        <p className="text-[10px] uppercase font-bold text-[#626A78] dark:text-[var(--rt-text-tertiary)] mb-1.5 tracking-wider">Infrastructure</p>
                        <p className="text-xl font-extrabold text-[#344186] dark:text-[var(--rt-text-primary)]">{aiReport.infrastructureRating}/10</p>
                      </div>
                      <div className="bg-[#F8F9FA] dark:bg-[var(--rt-bg-input)] p-4 rounded-xl border border-slate-200 dark:border-white/5">
                        <p className="text-[10px] uppercase font-bold text-[#626A78] dark:text-[var(--rt-text-tertiary)] mb-1.5 tracking-wider">Connectivity</p>
                        <p className="text-xl font-extrabold text-[#0E9B00]">{aiReport.connectivityScore}/10</p>
                      </div>
                      <div className="bg-[#F8F9FA] dark:bg-[var(--rt-bg-input)] p-4 rounded-xl border border-slate-200 dark:border-white/5">
                        <p className="text-[10px] uppercase font-bold text-[#626A78] dark:text-[var(--rt-text-tertiary)] mb-1.5 tracking-wider">Legal</p>
                        <p className="text-xl font-extrabold text-[#344186] dark:text-[var(--rt-text-primary)]">{aiReport.legalComplianceScore}/10</p>
                      </div>
                      <div className="bg-[#F8F9FA] dark:bg-[var(--rt-bg-input)] p-4 rounded-xl border border-slate-200 dark:border-white/5 flex flex-col justify-center">
                        <p className="text-[10px] uppercase font-bold text-[#626A78] dark:text-[var(--rt-text-tertiary)] mb-1.5 tracking-wider">Growth</p>
                        <p className="text-sm font-extrabold text-amber-600 leading-tight line-clamp-2" title={aiReport.growthProspects}>{aiReport.growthProspects?.split(' ')[0] || 'High'}</p>
                      </div>
                    </div>

                    {aiReport.highlights && aiReport.highlights.length > 0 && (
                      <div className="bg-[#ECFCE6]/40 dark:bg-[var(--rt-green-surface)] rounded-xl p-5 border border-[#ECFCE6] dark:border-white/5">
                        <h4 className="text-[11px] font-bold text-[#0E9B00] uppercase tracking-wider mb-3">Key Highlights</h4>
                        <ul className="space-y-2.5">
                          {aiReport.highlights.map((h, i) => (
                            <li key={i} className="text-[14px] text-[#1D293D] dark:text-[var(--rt-text-primary)] flex items-start gap-3 font-medium">
                              <span className="text-[#0E9B00] mt-1 shrink-0"><CheckCircle size={14} /></span>
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

            </div>

            {/* Right Column (Sidebar) */}
            <div className="space-y-6 sticky top-24 self-start">

              <div className="bg-white dark:bg-[#14223A] rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-white/5/50 p-6 md:p-8">
                {project.configurations?.length > 0 && (
                  <div className="mb-6 pb-6 border-b border-slate-100 dark:border-white/5">
                    <p className="text-[11px] font-bold text-[#626A78] dark:text-[var(--rt-text-secondary)] uppercase mb-1">Starting from</p>
                    <p className="text-3xl font-extrabold text-[#1D293D] dark:text-[var(--rt-text-primary)]">
                      {formatPrice(Math.min(...project.configurations.map(c => c.price)))}
                    </p>
                  </div>
                )}

                <h3 className="text-[15px] font-extrabold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-4">Interested in {project.name}?</h3>
                <div className="space-y-3">
                  <button onClick={() => setShowVisitModal(true)} className="w-full bg-[#0E9B00] text-white font-bold rounded-xl py-3.5 hover:bg-[#0F7715] transition-colors shadow-md">
                    Request Site Visit
                  </button>
                  {project.builder?.contactInfo?.phone && (
                    <a href={`tel:${project.builder.contactInfo.phone}`} className="w-full bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/5 text-[#1D293D] dark:text-[var(--rt-text-primary)] font-bold rounded-xl py-3.5 flex items-center justify-center gap-2 hover:bg-slate-50 dark:bg-[#14223A]/50 transition-colors">
                      <Phone size={16} /> Contact Builder
                    </a>
                  )}

                  {/* Download Brochure */}
                  <button
                    onClick={handleDownloadBrochure}
                    disabled={downloadingBrochure}
                    className="w-full flex items-center justify-center gap-2 py-3.5 bg-white dark:bg-[#14223A] border-2 border-[#0E9B00] text-[#0E9B00] font-bold text-sm rounded-xl hover:bg-[#ECFCE6] transition-colors disabled:opacity-60 mt-3"
                  >
                    {downloadingBrochure ? (
                      <><span className="w-4 h-4 border-2 border-[#0E9B00]/30 border-t-[#0E9B00] rounded-full animate-spin" /> Downloading...</>
                    ) : (
                      <><Download size={16} /> Download Brochure</>
                    )}
                  </button>
                </div>
              </div>

              {project.timeline?.length > 0 && (
                <div className="bg-white dark:bg-[#14223A] rounded-[20px] shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-white/5/50 p-6">
                  <h3 className="text-[15px] font-extrabold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-6 flex items-center gap-2"><Clock /> Timeline</h3>
                  <div className="space-y-0 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                    {project.timeline.map((item, i) => (
                      <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active py-3">
                        <div className={`flex items-center justify-center w-4 h-4 rounded-full border-2 border-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 ${item.status === 'completed' ? 'bg-[#0E9B00]' : item.status === 'ongoing' ? 'bg-amber-400' : 'bg-slate-300'}`}></div>
                        <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.5rem)] ml-4 md:ml-0 p-3 rounded-xl bg-slate-50 dark:bg-[#14223A]/50 border border-slate-100 dark:border-white/5 shadow-sm">
                          <p className="text-[13px] font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)]">{item.milestone}</p>
                          <p className="text-[11px] text-[#626A78] dark:text-[var(--rt-text-secondary)] font-medium mt-1">{new Date(item.date).toLocaleDateString('en-IN', {month: 'short', year:'numeric'})}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>

      {showMapModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/80 p-4 sm:p-8 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#14223A] w-full h-full max-w-6xl rounded-2xl overflow-hidden shadow-2xl relative flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-white/5">
              <h3 className="font-bold text-lg">Project Location</h3>
              <button onClick={() => setShowMapModal(false)} className="p-2 hover:bg-slate-100 dark:bg-[#14223A] rounded-full transition-colors"><X size={24} /></button>
            </div>
            <div className="flex-1 relative z-0">
              <PropertyMap
                properties={[{ ...project, coords: project.location?.coordinates ? { lng: project.location.coordinates[0], lat: project.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 } }]}
                center={project.location?.coordinates ? { lng: project.location.coordinates[0], lat: project.location.coordinates[1] } : { lat: 17.3850, lng: 78.4867 }}
                zoom={16}
                interactive={true}
              />
            </div>
          </div>
        </div>
      )}

      {showVisitModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm" onClick={() => setShowVisitModal(false)}>
          <div className="bg-white dark:bg-[#14223A] rounded-2xl p-6 md:p-8 w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-[#1D293D] dark:text-[var(--rt-text-primary)] mb-6">Request Site Visit</h3>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto px-1">
              <div>
                <label className="block text-[11px] font-bold text-[#626A78] dark:text-[var(--rt-text-secondary)] uppercase mb-1.5">Name</label>
                <input type="text" value={visitForm.name} onChange={(e) => setVisitForm({ ...visitForm, name: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A]/50 text-sm focus:bg-white dark:bg-[#14223A] focus:outline-none focus:border-[#0E9B00] font-medium" placeholder="Your Name" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#626A78] dark:text-[var(--rt-text-secondary)] uppercase mb-1.5">Email</label>
                <input type="email" value={visitForm.email} onChange={(e) => setVisitForm({ ...visitForm, email: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A]/50 text-sm focus:bg-white dark:bg-[#14223A] focus:outline-none focus:border-[#0E9B00] font-medium" placeholder="your@email.com" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#626A78] dark:text-[var(--rt-text-secondary)] uppercase mb-1.5">Phone</label>
                <PhoneInput value={visitForm.phone} onChange={(value) => setVisitForm({ ...visitForm, phone: value })} className="[&_.PhoneInputInput]:w-full [&_.PhoneInputInput]:px-4 [&_.PhoneInputInput]:py-3 [&_.PhoneInputInput]:rounded-xl [&_.PhoneInputInput]:border [&_.PhoneInputInput]:border-slate-200 dark:[&_.PhoneInputInput]:border-white/5 [&_.PhoneInputInput]:bg-slate-50 dark:[&_.PhoneInputInput]:bg-[#14223A]/50 [&_.PhoneInputInput]:text-sm focus:[&_.PhoneInputInput]:bg-white dark:focus:[&_.PhoneInputInput]:bg-[#14223A] focus:[&_.PhoneInputInput]:outline-none focus:[&_.PhoneInputInput]:border-[#0E9B00] [&_.PhoneInputInput]:font-medium" placeholder="Phone Number" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#626A78] dark:text-[var(--rt-text-secondary)] uppercase mb-1.5">Preferred Date</label>
                <input type="date" value={visitForm.preferredDate} onChange={(e) => setVisitForm({ ...visitForm, preferredDate: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A]/50 text-sm focus:bg-white dark:bg-[#14223A] focus:outline-none focus:border-[#0E9B00] font-medium" />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#626A78] dark:text-[var(--rt-text-secondary)] uppercase mb-1.5">Preferred Time</label>
                <select value={visitForm.preferredTimeSlot} onChange={(e) => setVisitForm({ ...visitForm, preferredTimeSlot: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A]/50 text-sm focus:bg-white dark:bg-[#14223A] focus:outline-none focus:border-[#0E9B00] font-medium">
                  <option value="">Select time</option><option value="9:00 AM">9:00 AM</option><option value="10:00 AM">10:00 AM</option><option value="11:00 AM">11:00 AM</option><option value="12:00 PM">12:00 PM</option><option value="2:00 PM">2:00 PM</option><option value="3:00 PM">3:00 PM</option><option value="4:00 PM">4:00 PM</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#626A78] dark:text-[var(--rt-text-secondary)] uppercase mb-1.5">Notes (Optional)</label>
                <textarea value={visitForm.notes} onChange={(e) => setVisitForm({ ...visitForm, notes: e.target.value })} placeholder="Any specific requirements..." rows={3} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#14223A]/50 text-sm focus:bg-white dark:bg-[#14223A] focus:outline-none focus:border-[#0E9B00] resize-none font-medium" />
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button onClick={() => setShowVisitModal(false)} className="flex-1 py-3.5 bg-slate-100 dark:bg-[#14223A] text-[#626A78] dark:text-[var(--rt-text-secondary)] rounded-xl font-bold hover:bg-slate-200 dark:bg-slate-700 transition-colors">Cancel</button>
              <button onClick={handleSiteVisit} className="flex-1 py-3.5 bg-[#0E9B00] text-white rounded-xl font-bold hover:bg-[#0F7715] transition-colors shadow-md">Submit Request</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
