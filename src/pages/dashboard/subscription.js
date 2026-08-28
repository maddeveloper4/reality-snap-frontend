import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { paymentAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import { FiBarChart2, FiUsers, FiSettings, FiList, FiDollarSign, FiPlus, FiEdit2, FiTrash2, FiEye, FiHome, FiHeart, FiPhone, FiMail, FiDownload, FiFilter, FiCheck, FiStar, FiZap, FiAward, FiLock, FiBell, FiMoreVertical, FiMapPin, FiCheckCircle, FiClock, FiSearch, FiChevronDown, FiUploadCloud } from 'react-icons/fi';
import toast from 'react-hot-toast';

const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const planIcons = { free: FiStar, silver: FiZap, gold: FiAward, platinum: FiAward };
const planColors = {
  free: { icon: 'text-slate-500', border: 'border-slate-500' },
  silver: { icon: 'text-ink-500', border: 'border-ink-500' },
  gold: { icon: 'text-gold-500', border: 'border-gold-500' },
  platinum: { icon: 'text-brand-500', border: 'border-brand-500' },
};

const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function DashboardSubscription() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [subscription, setSubscription] = useState(null);
  const [plans, setPlans] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refundId, setRefundId] = useState(null);
  const [refundReason, setRefundReason] = useState('');

  useEffect(() => { 
    if (!authLoading && !user) router.push('/auth/login'); 
    else if (user) fetchData(); 
  }, [user, authLoading]);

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
    const toastId = toast.loading('Initializing payment...');
    try {
      const res = await loadRazorpay();
      if (!res) {
        toast.error('Razorpay SDK failed to load. Are you offline?', { id: toastId });
        return;
      }

      const { data } = await paymentAPI.createOrder({ 
        plan: (plan || '').toLowerCase(), 
        billingCycle: 'monthly',
        state: user?.state || undefined
      });
      const order = data?.data || data;
      
      const options = {
        key: order.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: (order.amount || 0) * 100, // Amount in paise
        currency: order.currency || 'INR',
        name: 'Reality Snap',
        description: `Subscription to ${plan} Plan`,
        order_id: order.orderId || order.id,
        handler: async (response) => {
          try {
            toast.loading('Verifying payment...', { id: toastId });
            await paymentAPI.verify({ ...response, plan });
            toast.success(`Successfully upgraded to ${plan} plan!`, { id: toastId });
            fetchData();
          } catch (err) {
            toast.error('Payment verification failed.', { id: toastId });
            console.error(err);
          }
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone || ''
        },
        theme: {
          color: '#0E9B00'
        }
      };
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', function (response) {
        toast.error(`Payment failed: ${response.error.description}`, { id: toastId });
      });
      toast.dismiss(toastId);
      rzp.open();
    } catch (err) { 
      toast.error('Failed to initialize payment.', { id: toastId });
      console.error(err); 
    }
  };

  const handleRefund = async (e) => {
    e.preventDefault();
    if (!refundReason.trim()) return;
    try {
      await paymentAPI.requestRefund(refundId, { reason: refundReason });
      setHistory(history.map(h => h._id === refundId ? { ...h, status: 'refund_requested' } : h));
      setRefundId(null);
      setRefundReason('');
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelSubscription = async () => {
    if (!window.confirm('Are you sure you want to cancel your subscription?')) return;
    try {
      await paymentAPI.cancelSubscription(subscription._id);
      fetchData(); 
    } catch (err) {
      console.error('Failed to cancel subscription:', err);
    }
  };

  const downloadInvoice = async (transactionId) => {
    try {
      const res = await paymentAPI.getInvoice(transactionId);
      const invoice = res.data.data;
      
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      
      doc.setFontSize(22);
      doc.text('TAX INVOICE', 105, 20, { align: 'center' });
      
      doc.setFontSize(12);
      doc.text(`Invoice Number: ${invoice.invoiceNumber}`, 20, 40);
      doc.text(`Date: ${new Date(invoice.invoiceDate).toLocaleDateString()}`, 20, 48);
      doc.text(`Payment Gateway: ${invoice.paymentGateway?.toUpperCase() || 'N/A'}`, 20, 56);
      doc.text(`Status: ${invoice.status?.toUpperCase() || 'N/A'}`, 20, 64);
      
      doc.setFontSize(14);
      doc.text('Seller Details:', 20, 80);
      doc.setFontSize(11);
      doc.text(invoice.sellerDetails?.companyName || 'Reality Snap', 20, 88);
      doc.text(`GSTIN: ${invoice.sellerDetails?.gstin || 'N/A'}`, 20, 96);
      const addressLines = doc.splitTextToSize(invoice.sellerDetails?.registeredAddress || '', 80);
      doc.text(addressLines, 20, 104);
      
      doc.setFontSize(14);
      doc.text('Bill To:', 120, 80);
      doc.setFontSize(11);
      doc.text(invoice.buyerDetails?.name || 'Customer', 120, 88);
      doc.text(invoice.buyerDetails?.email || '', 120, 96);
      
      doc.line(20, 125, 190, 125);
      
      let y = 132;
      doc.setFontSize(12);
      doc.text('Description', 20, y);
      doc.text('Amount', 170, y);
      
      doc.line(20, 137, 190, 137);
      
      y = 145;
      doc.setFontSize(10);
      if (invoice.lineItems && invoice.lineItems.length > 0) {
        invoice.lineItems.forEach(item => {
          const textLines = doc.splitTextToSize(item.description, 140);
          doc.text(textLines, 20, y);
          doc.text(`INR ${item.totalAmount}`, 170, y);
          y += (textLines.length * 6) + 4;
        });
      }
      
      doc.line(20, y, 190, y);
      
      y += 10;
      doc.setFontSize(12);
      doc.text('Summary', 120, y);
      y += 8;
      doc.setFontSize(10);
      if (invoice.financialSummary) {
        doc.text('Base Amount:', 120, y); doc.text(`INR ${invoice.financialSummary.baseAmount}`, 170, y); y += 6;
        if (invoice.financialSummary.discountAmount > 0) {
          doc.text('Discount:', 120, y); doc.text(`- INR ${invoice.financialSummary.discountAmount}`, 170, y); y += 6;
        }
        doc.text('Total Tax:', 120, y); doc.text(`INR ${invoice.financialSummary.totalTax}`, 170, y); y += 8;
        doc.setFontSize(12);
        doc.text('Grand Total:', 120, y); doc.text(`INR ${invoice.financialSummary.grandTotal}`, 170, y);
      }
      
      doc.save(`${invoice.invoiceNumber}.pdf`);
    } catch (err) {
      console.error('Failed to download invoice:', err);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
        
        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Subscription</h1>

          {subscription && (
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6 mb-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-500">Current Plan</p>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white capitalize">{subscription.plan} Plan</h2>
                  {subscription.endDate && <p className="text-sm text-slate-500 mt-1">Valid until {new Date(subscription.endDate).toLocaleDateString('en-IN')}</p>}
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-3 py-1 text-xs rounded-full font-medium ${subscription.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'}`}>{subscription.status}</span>
                  {subscription.status === 'active' && (
                    <button onClick={handleCancelSubscription} className="text-xs text-red-600 hover:text-red-700 font-medium px-3 py-1 hover:bg-red-50 rounded-full transition-colors">
                      Cancel Subscription
                    </button>
                  )}
                </div>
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
                  {subscription?.plan === plan.name && (
                    <div className="mt-4 w-full py-2.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-500 rounded-lg text-sm font-bold text-center border border-green-200 dark:border-green-900/50">
                      Current Plan
                    </div>
                  )}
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
                  <th className="text-left py-2 text-slate-500 font-medium">Details</th>
                  <th className="text-left py-2 text-slate-500 font-medium">Amount</th>
                  <th className="text-left py-2 text-slate-500 font-medium">Status</th>
                  <th className="text-right py-2 text-slate-500 font-medium">Action</th>
                </tr></thead>
                <tbody>
                  {history.map((h) => (
                    <tr key={h._id} className="border-b border-slate-100 dark:border-slate-700/50">
                      <td className="py-3 text-slate-600 dark:text-slate-300">{new Date(h.createdAt).toLocaleDateString('en-IN')}</td>
                      <td className="py-3">
                        <div className="text-slate-900 dark:text-white capitalize">{h.purpose?.replace(/_/g, ' ') || 'Subscription'}</div>
                        {h.invoiceNumber && <div className="text-xs text-slate-500 font-mono mt-0.5">{h.invoiceNumber}</div>}
                      </td>
                      <td className="py-3 font-medium text-slate-900 dark:text-white">{formatPrice(h.amount)}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 text-xs rounded-full ${(h.status === 'captured' || h.status === 'success') ? 'bg-green-100 text-green-700' : h.status === 'refund_requested' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'}`}>
                          {h.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-3">
                          {(h.status === 'captured' || h.status === 'success') && (
                            <button onClick={() => setRefundId(h._id)} className="text-xs text-brand-600 hover:text-brand-700 font-medium whitespace-nowrap">
                              Request Refund
                            </button>
                          )}
                          {(h.status === 'captured' || h.status === 'success' || h.status === 'refund_requested' || h.status === 'refunded') && (
                            <button onClick={() => downloadInvoice(h._id)} className="text-slate-500 hover:text-brand-600 transition-colors" title="Download Invoice">
                              <FiDownload size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {refundId && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Request Refund</h3>
            <p className="text-sm text-slate-500 mb-4">Are you sure you want to request a refund for this subscription payment?</p>
            <form onSubmit={handleRefund}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Reason for Refund</label>
                <textarea
                  required
                  rows="3"
                  className="w-full px-3 py-2 border rounded-lg dark:bg-slate-900 dark:border-slate-700 focus:outline-none focus:border-brand-500 text-sm"
                  placeholder="Tell us why you are requesting a refund..."
                  value={refundReason}
                  onChange={e => setRefundReason(e.target.value)}
                ></textarea>
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setRefundId(null)} className="px-4 py-2 border rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 text-sm">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 text-sm">Submit Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
