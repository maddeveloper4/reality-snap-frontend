import { useState } from 'react';
import Head from 'next/head';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { paymentAPI } from '@/services/api';
import { FiCheck, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    paymentAPI.getPlans()
      .then(res => setPlans(res.data?.data || []))
      .catch(err => console.warn('Failed to fetch plans', err))
      .finally(() => setLoading(false));
  }, []);

  const handleSubscribe = (planId) => {
    // Dummy handler for now
    toast.success(`Successfully subscribed to ${planId} plan!`);
  };

  return (
    <>
      <Head>
        <title>Pricing & Subscriptions - Reality Snap</title>
      </Head>
      <Navbar />
      
      <main className="min-h-screen bg-slate-50 pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
              Simple, transparent pricing
            </h1>
            <p className="text-xl text-slate-600 mb-8">
              Choose the perfect plan to accelerate your property search journey.
            </p>
            
            <div className="flex items-center justify-center gap-4">
              <span className={`text-sm font-medium ${billingCycle === 'monthly' ? 'text-slate-900' : 'text-slate-500'}`}>Monthly</span>
              <button 
                onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'annual' : 'monthly')}
                className="relative inline-flex h-6 w-11 items-center rounded-full bg-brand-600 transition-colors focus:outline-none"
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${billingCycle === 'annual' ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
              <span className={`text-sm font-medium ${billingCycle === 'annual' ? 'text-slate-900' : 'text-slate-500'}`}>
                Annually <span className="ml-1.5 inline-flex items-center rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-800">Save 20%</span>
              </span>
            </div>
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
                  className={`relative flex flex-col rounded-2xl bg-white p-8 shadow-sm border ${plan.popular ? 'border-brand-500 shadow-md ring-1 ring-brand-500' : 'border-slate-200'}`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 left-0 right-0 mx-auto w-32 rounded-full bg-brand-500 px-3 py-1 text-center text-sm font-medium text-white flex items-center justify-center gap-1">
                      <FiStar size={14} /> Most Popular
                    </div>
                  )}
                  
                  <div className="mb-8">
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{plan.name}</h3>
                    <p className="text-slate-500 text-sm h-10">{plan.description}</p>
                  </div>
                  
                  <div className="mb-8 flex items-baseline text-slate-900">
                    <span className="text-5xl font-extrabold tracking-tight">
                      ₹{billingCycle === 'monthly' ? plan.monthlyPrice : plan.annualPrice}
                    </span>
                    <span className="text-slate-500 ml-1 font-medium">/{billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                  </div>
                  
                  <ul className="mb-8 space-y-4 flex-1">
                    {(plan.features || []).map((feature, i) => (
                      <li key={i} className="flex items-start">
                        <FiCheck className="h-5 w-5 text-brand-500 shrink-0 mr-3" />
                        <span className="text-sm text-slate-700">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  
                  <button
                    onClick={() => handleSubscribe(plan.id || plan._id)}
                    className={`mt-auto w-full rounded-lg px-4 py-3 text-center text-sm font-bold transition-colors ${
                      plan.popular 
                        ? 'bg-brand-600 text-white hover:bg-brand-700' 
                        : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                    }`}
                  >
                    {plan.monthlyPrice === 0 ? 'Get Started' : 'Subscribe Now'}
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
