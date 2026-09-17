import React from 'react';
import { FiMapPin, FiGrid, FiGlobe, FiX } from 'react-icons/fi';
import { getImageUrl } from '@/utils/media';

export default function VendorProjects({ vendor, featuredProjects, onSelectProject, onViewAll }) {
  return (
    <div className="w-full">
      <div className="flex justify-between items-end mb-6">
        <h2 className="text-xl font-bold text-[#1D293D] dark:text-white">Featured Projects</h2>
        {vendor.portfolio && vendor.portfolio.length > 3 && (
          <button onClick={onViewAll} className="text-[13px] font-bold text-[#0E9B00] hover:underline">View All Projects</button>
        )}
      </div>

      {featuredProjects.length > 0 ? (
        <div className="grid md:grid-cols-3 gap-6">
          {featuredProjects.map((project, idx) => (
            <div key={idx} onClick={() => onSelectProject(project)} className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/50 rounded-2xl p-3 cursor-pointer group hover:shadow-md transition-shadow">
              <div className="h-[200px] rounded-xl relative overflow-hidden mb-4 bg-slate-100 dark:bg-slate-800">
                {project.images?.[0] ? (
                  <img src={getImageUrl(project.images[0])} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : project.videoUrls?.[0] ? (
                  <video src={getImageUrl(project.videoUrls[0])} className="w-full h-full object-cover opacity-80" muted />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400"><FiGrid size={24} /></div>
                )}
                <span className="absolute top-3 left-3 px-3 py-1 bg-white/90 backdrop-blur text-[#1D293D] text-[10px] font-bold rounded-full shadow-sm capitalize">
                  {vendor.category?.replace(/_/g, ' ') || 'Project'}
                </span>
              </div>
              <div className="px-1 pb-1">
                <h3 className="font-bold text-[#1D293D] dark:text-white text-[15px] mb-1.5 truncate">{project.title}</h3>
                <p className="text-[11px] font-medium text-[#626A78] dark:text-slate-400 flex items-center gap-1.5 truncate">
                  <FiMapPin className="text-[#0E9B00] shrink-0" size={12} />
                  {project.location || vendor.address?.city || 'Mega Hills, Madhapur, Hyderabad'}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
          <p className="text-sm text-slate-500 dark:text-slate-400">No featured projects available.</p>
        </div>
      )}
    </div>
  );
}

export function ProjectDetailModal({ project, vendor, onClose }) {
  const [selectedMedia, setSelectedMedia] = React.useState(null);

  if (!project) return null;
  return (
    <>
      <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
        <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl relative" onClick={e => e.stopPropagation()}>
          <button className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-slate-200 z-10 transition-colors" onClick={onClose}>
            <FiX size={20} />
          </button>
          <div className="p-6 md:p-8 border-b border-slate-100 dark:border-slate-800/50 shrink-0">
            <span className="px-3 py-1 bg-[#ECFCE6] text-[#0E9B00] text-xs font-bold rounded-full mb-3 inline-block capitalize">
              {vendor.category?.replace(/_/g, ' ') || 'Project'}
            </span>
            <h2 className="text-2xl font-bold text-[#1D293D] dark:text-white mb-2">{project.title}</h2>
            {project.description && <p className="text-sm text-[#4B566B] dark:text-slate-400 leading-relaxed max-w-2xl">{project.description}</p>}
            {project.virtualTourUrl && (
              <a href={project.virtualTourUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-brand-600 text-white text-sm font-bold rounded-lg hover:bg-brand-700 transition-colors">
                <FiGlobe /> View Virtual 3D Tour
              </a>
            )}
          </div>
          <div className="p-6 md:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-800/50 flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.images?.map((img, idx) => (
                <div key={`img-${idx}`} className="rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-sm border border-slate-200 cursor-pointer" onClick={() => setSelectedMedia({ type: 'image', url: getImageUrl(img) })}>
                  <img src={getImageUrl(img)} alt={`Project image ${idx + 1}`} className="w-full h-64 object-cover hover:scale-105 transition-transform" />
                </div>
              ))}
              {project.videoUrls?.map((vid, idx) => (
                <div key={`vid-${idx}`} className="rounded-xl overflow-hidden bg-black shadow-sm border border-slate-200 cursor-pointer relative group" onClick={() => setSelectedMedia({ type: 'video', url: getImageUrl(vid) })}>
                  <video src={getImageUrl(vid)} className="w-full h-64 object-cover opacity-80" muted />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-12 h-12 bg-black/50 group-hover:bg-black/70 rounded-full flex items-center justify-center transition-colors">
                      <div className="w-0 h-0 border-t-[8px] border-t-transparent border-l-[12px] border-l-white border-b-[8px] border-b-transparent ml-1" />
                    </div>
                  </div>
                </div>
              ))}
              {!project.images?.length && !project.videoUrls?.length && (
                <div className="col-span-full py-12 text-center text-slate-500 text-sm">No media available for this project.</div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {selectedMedia && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm" onClick={() => setSelectedMedia(null)}>
          <button className="absolute top-6 right-6 text-white hover:text-red-500 transition-colors" onClick={() => setSelectedMedia(null)}><FiX size={32} /></button>
          <div className="max-w-5xl w-full max-h-[90vh] flex items-center justify-center" onClick={e => e.stopPropagation()}>
            {selectedMedia.type === 'video' ? (
              <video src={selectedMedia.url} controls autoPlay className="max-w-full max-h-[85vh] rounded-xl shadow-2xl bg-black" />
            ) : (
              <img src={selectedMedia.url} className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl" alt="Gallery preview" />
            )}
          </div>
        </div>
      )}
    </>
  );
}

export function AllProjectsModal({ show, vendor, onClose, onSelectProject }) {
  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-5xl h-[85vh] overflow-hidden flex flex-col shadow-2xl relative" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-slate-100 dark:border-slate-800/50 flex items-center justify-between shrink-0 sticky top-0 bg-white dark:bg-slate-900 z-10">
          <div>
            <h2 className="text-xl font-bold text-[#1D293D] dark:text-white">{vendor.name}'s Portfolio</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{vendor.portfolio?.length || 0} projects</p>
          </div>
          <button className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-slate-200 transition-colors" onClick={onClose}>
            <FiX size={20} />
          </button>
        </div>
        <div className="p-6 md:p-8 overflow-y-auto bg-slate-50 dark:bg-slate-800/50 flex-1">
          <div className="grid md:grid-cols-3 gap-6">
            {vendor.portfolio?.map((project, idx) => (
              <div key={idx} onClick={() => { onClose(); onSelectProject(project); }} className="bg-white dark:bg-slate-900 border border-slate-200 rounded-xl overflow-hidden hover:shadow-lg hover:border-[#0E9B00]/30 transition-all cursor-pointer group">
                <div className="h-40 bg-slate-200 relative overflow-hidden">
                  {project.images?.[0] ? (
                    <img src={getImageUrl(project.images[0])} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : project.videoUrls?.[0] ? (
                    <video src={getImageUrl(project.videoUrls[0])} className="w-full h-full object-cover opacity-80" muted />
                  ) : (
                    <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400"><FiGrid size={24} /></div>
                  )}
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-white backdrop-blur-sm text-[#1D293D] text-[10px] font-bold rounded-full shadow-sm capitalize">
                    {vendor.category?.replace(/_/g, ' ') || 'Project'}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-[#1D293D] dark:text-white text-base mb-1.5 truncate group-hover:text-[#0E9B00] transition-colors">{project.title}</h3>
                  {project.description && <p className="text-[12px] text-[#626A78] line-clamp-2 leading-relaxed">{project.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
