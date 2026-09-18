import { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { paymentAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { FiCheck, FiStar, FiTag, FiX } from 'react-icons/fi';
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

export default function PricingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponResult, setCouponResult] = useState(null); // { valid, discountAmount, finalAmount, description }
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);

  useEffect(() => {
    paymentAPI.getPlans()
      .then(res => setPlans(res.data?.data || []))
      .catch(err => console.warn('Failed to fetch plans', err))
      .finally(() => setLoading(false));
  }, []);

  // Reset coupon result when billing cycle changes
  useEffect(() => { setCouponResult(null); }, [billingCycle]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setIsApplyingCoupon(true);
    try {
      const { data } = await paymentAPI.applyCoupon({
        couponCode,
        plan: plans[1]?.name?.toLowerCase() || 'gold', // validate against a mid-tier plan
        billingCycle,
      });
      const result = data?.data;
      if (result?.valid) {
        setCouponResult(result);
        toast.success(`Coupon applied! You save ₹${result.discountAmount}`);
      } else {
        setCouponResult(null);
        toast.error('Invalid or expired coupon code.');
      }
    } catch (err) {
      setCouponResult(null);
      toast.error(err?.response?.data?.message || 'Invalid coupon code.');
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const clearCoupon = () => {
    setCouponCode('');
    setCouponResult(null);
  };

  const handleSubscribe = async (plan) => {
    const planId = plan.id || plan._id;
    if (plan.monthlyPrice === 0) {
      toast.success('Free plan activated!');
      return router.push('/dashboard');
    }

    if (!user) {
      toast.error('Please log in to subscribe.');
      return router.push('/auth/login');
    }
    
    setIsProcessing(true);
    try {
      const res = await loadRazorpay();
      if (!res) {
        toast.error('Razorpay SDK failed to load. Are you offline?');
        setIsProcessing(false);
        return;
      }
      const { data } = await paymentAPI.createOrder({ 
        plan: (plan.name || '').toLowerCase(), 
        billingCycle, 
        couponCode: couponCode || undefined,
        state: user?.state || undefined
      });
      const order = data?.data || data;
      
      if (!order || !order.orderId) {
         toast.error('Failed to initialize order');
         setIsProcessing(false);
         return;
      }

      const options = {
        key: order.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: (order.amount || plan.monthlyPrice) * 100, // Amount in paise
        currency: order.currency || 'INR',
        name: 'Realto',
        description: `Subscription to ${plan.name} Plan`,
        order_id: order.orderId || order.id,
        handler: async function (response) {
          try {
            toast.loading('Verifying payment...', { id: 'payment-verify' });
            await paymentAPI.verify({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });
            toast.success(`Successfully subscribed to ${plan.name}!`, { id: 'payment-verify' });
            router.push('/dashboard');
          } catch (err) {
            toast.error('Payment verification failed.', { id: 'payment-verify' });
          }
        },
        prefill: {
          name: user.name || '',
          email: user.email || '',
          contact: user.phone || ''
        },
        theme: {
          color: '#0E9B00'
        }
      };
      
      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        toast.error(`Payment failed: ${response.error.description}`);
      });
      paymentObject.open();
    } catch (err) {
      console.error(err);
      toast.error('Failed to initiate payment.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <>
      <Head>
        <title>Pricing & Subscriptions - Realto</title>
      </Head>
      <Navbar />
      
      <main className="min-h-screen bg-slate-50 dark:bg-[#112240]/50 pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-6">
              Simple, transparent pricing
            </h1>
            <p className="text-xl text-slate-600 dark:text-[#B8CDF4] mb-8">
              Choose the perfect plan to accelerate your property search journey.
            </p>
            
            <div className="flex items-center justify-center gap-4">
              <span className={`text-sm font-medium ${billingCycle === 'monthly' ? 'text-slate-900 dark:text-[#F5F7F6]' : 'text-slate-500 dark:text-[#B8CDF4]'}`}>Monthly</span>
              <button 
                onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
                className="relative inline-flex h-6 w-11 items-center rounded-full bg-brand-600 transition-colors focus:outline-none"
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white dark:bg-[#112240] transition-transform ${billingCycle === 'yearly' ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
              <span className={`text-sm font-medium ${billingCycle === 'yearly' ? 'text-slate-900 dark:text-[#F5F7F6]' : 'text-slate-500 dark:text-[#B8CDF4]'}`}>
                Annually <span className="ml-1.5 inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Save 20%</span>
              </span>
            </div>
            
            <div className="mt-6 flex justify-center max-w-sm mx-auto gap-2">
              <input 
                type="text" 
                placeholder="Got a promo code? (e.g. REALITY50)"
                value={couponCode}
                onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponResult(null); }}
                disabled={isApplyingCoupon}
                className="flex-1 px-4 py-2 text-sm border border-slate-300 dark:border-white/5 rounded-lg focus:ring-brand-500 focus:border-brand-500 shadow-sm disabled:opacity-60"
              />
              {couponResult ? (
                <button onClick={clearCoupon} className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-[#112240] text-slate-600 dark:text-[#B8CDF4] hover:bg-slate-200 dark:bg-slate-700 transition text-sm">
                  <FiX size={16} />
                </button>
              ) : (
                <button
                  onClick={handleApplyCoupon}
                  disabled={!couponCode.trim() || isApplyingCoupon}
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50 transition"
                >
                  {isApplyingCoupon ? '...' : 'Apply'}
                </button>
              )}
            </div>
            {couponResult?.valid && (
              <div className="mt-3 flex items-center justify-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-2 max-w-sm mx-auto">
                <FiTag size={14} className="shrink-0" />
                <span><strong>{couponCode}</strong> — {couponResult.description} &nbsp;·&nbsp; You save <strong>₹{couponResult.discountAmount}</strong></span>
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center p-12">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand-500 border-t-transparent"></div>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {plans.map((plan) => (
                <div 
                  key={plan.id || plan._id}
                  className={`relative flex flex-col rounded-2xl bg-white dark:bg-[#112240] p-8 shadow-sm border ${plan.popular ? 'border-brand-500 shadow-md ring-1 ring-brand-500' : 'border-slate-200 dark:border-white/5'}`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-0 right-0 mx-auto w-32 rounded-full bg-brand-500 px-3 py-1 text-center text-sm font-medium text-white flex items-center justify-center gap-1">
                      <FiStar size={14} /> Most Popular
                    </div>
                  )}
                  
                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-2">{plan.name}</h3>
                    <p className="text-slate-500 dark:text-[#B8CDF4] text-sm h-10">{plan.description}</p>
                  </div>
                  
                  <div className="mb-8 flex items-baseline text-slate-900 dark:text-[#F5F7F6]">
                    <span className="text-5xl font-extrabold tracking-tight">
                      ₹{billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice}
                    </span>
                    <span className="text-slate-500 dark:text-[#B8CDF4] ml-1 font-medium">/{billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                  </div>
                  
                  <ul className="mb-8 space-y-4 flex-1">
                    {(Array.isArray(plan.features) ? plan.features : []).map((feature, i) => (
                      <li key={i} className="flex items-start">
                        <FiCheck className="h-5 w-5 text-brand-500 shrink-0 mr-3" />
                        <span className="text-sm text-slate-700 dark:text-[#B8CDF4]">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <button
                    onClick={() => handleSubscribe(plan)}
                    disabled={isProcessing}
                    className={`mt-auto w-full rounded-lg px-4 py-3 text-center text-sm font-bold transition-colors disabled:opacity-50 ${
                      plan.popular 
                        ? 'bg-brand-600 text-white hover:bg-brand-700' 
                        : 'bg-slate-100 dark:bg-[#112240] text-slate-900 dark:text-[#F5F7F6] hover:bg-slate-200 dark:bg-slate-700'
                    }`}
                  >
                    {isProcessing ? 'Processing...' : (plan.monthlyPrice === 0 ? 'Get Started' : 'Subscribe Now')}
                  </button>
                </div>
              ))}
            </div>
          )}
          
          
        </div>
      </main>
      
      <Footer />
    </>
  );
}
