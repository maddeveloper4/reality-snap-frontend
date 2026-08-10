import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { getDashboardLinks } from '@/utils/dashboardNav';

export default function DashboardSidebar() {
  const { user } = useAuth();
  const router = useRouter();

  if (!user) return null;

  const sidebarLinks = getDashboardLinks(user.role);

  return (
    <aside className="w-64 flex-shrink-0 hidden lg:block">
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4 sticky top-24 min-h-[calc(100vh-120px)]">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-700">
          <div className="w-10 h-10 rounded-full bg-brand-600 text-white flex items-center justify-center font-bold">
            {user.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <div className="font-medium text-slate-900 dark:text-white text-sm">{user.name}</div>
            <div className="text-xs text-slate-500 capitalize">{user.role}</div>
          </div>
        </div>
        <nav className="space-y-1">
          {sidebarLinks.map(({ href, label, icon: Icon }) => (
            <Link 
              key={href} 
              href={href} 
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                router.pathname === href 
                  ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600' 
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              <Icon size={18} /> {label}
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}
