import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { getDashboardLinks } from '@/utils/dashboardNav';

export default function DashboardSidebar() {
  const { user } = useAuth();
  const router = useRouter();
  const { t } = useLanguage();

  if (!user) return null;

  const sidebarLinks = getDashboardLinks(user.role);

  return (
    <aside className="w-64 flex-shrink-0 hidden lg:block ml-0 lg:ml-6 mt-6 lg:mt-0">
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 py-6 sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto custom-scrollbar">
        <div className="flex items-center gap-3 px-6 mb-6 pb-6 border-b border-slate-100 dark:border-slate-700">
          <div className="w-12 h-12 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold text-lg">
            {user.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <div className="font-bold text-slate-900 dark:text-white">{user.name}</div>
              {user.customId && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand-100 text-brand-700 font-bold">{user.customId}</span>
              )}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user.role}</div>
          </div>
        </div>
        <nav className="flex flex-col gap-1.5 px-3">
          {sidebarLinks.map(({ href, label, icon: Icon }) => (
            <Link 
              key={href} 
              href={href} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                router.pathname === href 
                  ? 'bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'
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
