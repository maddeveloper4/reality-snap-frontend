import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { paymentAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import Navbar from '@/components/layout/Navbar';
import { FiBarChart2, FiUsers, FiSettings, FiList, FiDollarSign, FiCheck, FiStar, FiZap, FiAward } from 'react-icons/fi';

const sidebarLinks = [
  { href: '/dashboard', label: 'Overview', icon: FiBarChart2 },
  { href: '/dashboard/listings', label: 'My Listings', icon: FiList },
  { href: '/dashboard/leads', label: 'Leads', icon: FiUsers },
  { href: '/dashboard/subscription', label: 'Subscription', icon: FiDollarSign },
  { href: '/dashboard/settings', label: 'Settings', icon: FiSettings },
];

const planIcons = { free: FiStar, silver: FiZap, gold: FiAward, platinum: FiAward };
const planColors = {
  free: { icon: 'text-slate-500', border: 'border-slate-500' },
  silver: { icon: 'text-ink-500', border: 'border-ink-500' },
  gold: { icon: 'text-gold-500', border: 'border-gold-500' },
  platinum: { icon: 'text-brand-500', border: 'border-brand-500' },
};

export default function DashboardSubscription() {
  const { user } = useAuth();
  const router = useRouter();
  const [subscription, setSubscription] = useState(null);
  const [plans, setPlans] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { if (!user) router.push('/auth/login'); else fetchData(); }, [user]);

  const fetchData = async () => {
    try {
      const [subRes, planRes, histRes] = await Promise.all([
        paymentAPI.getMySubscription(),
        paymentAPI.getPlans(),
        paymentAPI.getHistory()
      ]);
      setSubscription(subRes.data.data);
      setPlans(planRes.data.data || []);
      setHistory(histRes.data.data || []);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleUpgrade = async (plan) => {
    try {
      const { data } = await paymentAPI.createOrder({ plan, billingCycle: 'monthly' });
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY,
        amount: data.data.amount,
        currency: 'INR',
        name: 'Real Estate Marketplace',
        order_id: data.data.orderId,
        handler: async (response) => {
          await paymentAPI.verify({ ...response, plan });
          fetchData();
        }
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) { console.error(err); }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex">
        <aside className="w-64 min-h-[calc(100vh-64px)] bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700 p-4 hidden lg:block">
          <nav className="space-y-1">
            {sidebarLinks.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${router.pathname === href ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'}`}>
                <Icon size={18} /> {label}
              </Link>
            ))}
          </nav>
        </aside>

        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Subscription</h1>

          {subscription && (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Current Plan</p>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white capitalize">{subscription.plan} Plan</h2>
                  {subscription.endDate && <p className="text-sm text-slate-500 mt-1">Valid until {new Date(subscription.endDate).toLocaleDateString('en-IN')}</p>}
                </div>
                <span className={`px-3 py-1 text-xs rounded-full font-medium ${subscription.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'}`}>{subscription.status}</span>
              </div>
              {subscription.features && (
                <div className="mt-4 grid sm:grid-cols-2 gap-2">
                  {Object.entries(subscription.features).map(([key, val]) => (
                    <div key={key} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                      <FiCheck className="text-green-500" size={14} />
                      <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}: {typeof val === 'boolean' ? (val ? 'Yes' : 'No') : val}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Available Plans</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {plans.map((plan) => {
              const Icon = planIcons[plan.name] || FiStar;
              const color = planColors[plan.name] || { icon: 'text-slate-500', border: 'border-slate-500' };
              return (
                <div key={plan.name} className={`bg-white dark:bg-slate-800 rounded-xl border-2 ${subscription?.plan === plan.name ? color.border : 'border-slate-200 dark:border-slate-700'} p-6`}>
                  <Icon className={`${color.icon} mb-3`} size={24} />
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white capitalize">{plan.name}</h3>
                  <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{plan.price === 0 ? 'Free' : `${formatPrice(plan.price)}/mo`}</p>
                  <ul className="mt-4 space-y-2 text-sm">
                    {plan.features && Object.entries(plan.features).slice(0, 5).map(([key, val]) => (
                      <li key={key} className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                        <FiCheck className="text-green-500 flex-shrink-0" size={12} />
                        <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}: {typeof val === 'boolean' ? (val ? 'Yes' : 'No') : val}</span>
                      </li>
                    ))}
                  </ul>
                  {subscription?.plan !== plan.name && plan.price > 0 && (
                    <button onClick={() => handleUpgrade(plan.name)} className="w-full mt-4 py-2.5 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">Upgrade</button>
                  )}
                  {subscription?.plan === plan.name && <p className="mt-4 text-center text-sm font-medium text-green-600">Current Plan</p>}
                </div>
              );
            })}
          </div>

          {history.length > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Payment History</h2>
              <table className="w-full text-sm">
                <thead><tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="text-left py-2 text-slate-500 font-medium">Date</th>
                  <th className="text-left py-2 text-slate-500 font-medium">Plan</th>
                  <th className="text-left py-2 text-slate-500 font-medium">Amount</th>
                  <th className="text-left py-2 text-slate-500 font-medium">Status</th>
                </tr></thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h._id} className="border-b border-slate-100 dark:border-slate-700/50">
                      <td className="py-3 text-slate-600 dark:text-slate-300">{new Date(h.createdAt).toLocaleDateString('en-IN')}</td>
                      <td className="py-3 text-slate-900 dark:text-white capitalize">{h.plan}</td>
                      <td className="py-3 font-medium text-slate-900 dark:text-white">{formatPrice(h.amount)}</td>
                      <td className="py-3"><span className={`px-2 py-0.5 text-xs rounded-full ${h.status === 'captured' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'}`}>{h.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
