import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { getDashboardLinks } from '@/utils/dashboardNav';
import CircularProgress from '@/components/common/CircularProgress';
import { agentAPI, builderAPI } from '@/services/api';

export default function DashboardSidebar() {
  const { user } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();

  if (!user) return null;

  const sidebarLinks = getDashboardLinks(user.role);

  const [fetchedCompletion, setFetchedCompletion] = useState(null);

  useEffect(() => {
    const fetchCompletionData = async () => {
      try {
        if (user?.role === 'agent') {
          const res = await agentAPI.getAll({ user: user._id || user.id });
          const agents = res.data?.data || [];
          const agentData = agents.find(a => (a.user?._id || a.user) === (user._id || user.id)) || agents[0];
          if (agentData) {
            const fields = [
              agentData.agencyName,
              agentData.licenseNumber,
              agentData.city,
              (agentData.experienceYears !== undefined && agentData.experienceYears !== null) ? true : false,
              agentData.description,
              agentData.serviceAreas?.length > 0 ? true : false,
              agentData.languages?.length > 0 ? true : false,
              agentData.socialLinks?.linkedin,
              agentData.socialLinks?.facebook,
              agentData.logo,
              agentData.coverImage,
              agentData.teamMembers?.length > 0 ? true : false
            ];
            const filled = fields.filter(f => {
              if (typeof f === 'string') return f.trim().length > 0;
              return !!f;
            }).length;
            setFetchedCompletion(Math.round((filled / 12) * 100));
          }
        } else if (user?.role === 'builder') {
          const res = await builderAPI.getMyProfile();
          if (res.data?.data?._id) {
            const compRes = await builderAPI.getCompletion(res.data.data._id);
            setFetchedCompletion(compRes.data?.data?.percentage || 0);
          }
        }
      } catch (err) {
        console.error('Failed to fetch profile completion', err);
      }
    };

    fetchCompletionData();
    
    window.addEventListener('agentProfileUpdated', fetchCompletionData);
    window.addEventListener('builderProfileUpdated', fetchCompletionData);
    return () => {
      window.removeEventListener('agentProfileUpdated', fetchCompletionData);
      window.removeEventListener('builderProfileUpdated', fetchCompletionData);
    };
  }, [user]);

  const calculateProfileCompletion = (u) => {
    if (u.role === 'agent' || u.role === 'builder') {
      return fetchedCompletion !== null ? fetchedCompletion : 0;
    }
    if (!u) return 0;
    const fields = ['name', 'email', 'phone'];
    if (u.role === 'vendor') {
      fields.push('companyName', 'description', 'address');
    }
    const completed = fields.filter(f => u[f]).length;
    return Math.round((completed / fields.length) * 100);
  };
  const completionPercent = calculateProfileCompletion(user);

  return (
    <aside className="w-64 flex-shrink-0 hidden lg:block ml-0 lg:ml-6 mt-6 lg:mt-0">
      <div className="bg-[var(--rt-bg-card)] dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 py-6 sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto custom-scrollbar">
        <div className="flex flex-col gap-4 px-6 mb-6 pb-6 border-b border-slate-100 dark:border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-lg shrink-0">
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="font-bold text-slate-900 dark:text-[#F5F7F6] truncate">{user.name}</div>
                {user.customId && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand-100 text-brand-700 font-bold">{user.customId}</span>
                )}
              </div>
              <div className="text-xs text-slate-500 dark:text-[#B4BFBA] capitalize">{user.role}</div>
            </div>
          </div>
          {(user.role === 'vendor' || user.role === 'builder' || user.role === 'agent') && (
            <Link 
              href={user.role === 'agent' ? '/dashboard/agent-profile' : user.role === 'builder' ? '/dashboard/builder-profile' : '/dashboard/settings'}
              className="flex items-center gap-3 bg-slate-50 dark:bg-[#101D33] p-3 rounded-lg border border-slate-100 dark:border-white/5 hover:bg-slate-100 dark:hover:bg-[#1A2C49] transition-colors cursor-pointer"
            >
              <div className="shrink-0">
                <CircularProgress percentage={completionPercent} size={40} strokeWidth={4} showLabel={false} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-slate-700 dark:text-[#B4BFBA]">Profile Completion</div>
                <div className="text-[10px] text-slate-500 truncate">Complete to get more leads.</div>
              </div>
            </Link>
          )}
        </div>
        <nav className="flex flex-col gap-1.5 px-3">
          {sidebarLinks.map(({ href, label, icon: Icon }) => (
            <Link 
              key={href} 
              href={href} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                router.pathname === href 
                  ? 'bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400' 
                  : 'text-slate-600 dark:text-[#B4BFBA] hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon size={18} className={router.pathname === href ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'} /> {t(label)}
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}
