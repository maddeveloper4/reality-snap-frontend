import Head from 'next/head';
import { FiTrendingUp, FiHeart, FiZap, FiGlobe, FiCoffee, FiAward, FiMapPin, FiClock, FiArrowRight } from 'react-icons/fi';

const CAREERS_EMAIL = 'careers@realitysnap.com';

const perks = [
  { icon: FiTrendingUp, title: 'Growth & Ownership', desc: 'Take real ownership of features that reach buyers and sellers across Hyderabad.' },
  { icon: FiZap, title: 'Move Fast', desc: 'A small, focused team that ships quickly and values impact over process.' },
  { icon: FiHeart, title: 'Health & Wellbeing', desc: 'Comprehensive health cover for you and your family, plus wellness support.' },
  { icon: FiGlobe, title: 'Hybrid Flexibility', desc: 'Work from our Hyderabad office or remotely — we care about outcomes.' },
  { icon: FiCoffee, title: 'Learning Budget', desc: 'Annual budget for courses, books, and conferences to keep growing.' },
  { icon: FiAward, title: 'Meaningful Equity', desc: 'Share in the success you help build with competitive ESOPs.' },
];

const openings = [
  { role: 'Senior Full-Stack Engineer', team: 'Engineering', type: 'Full-time', location: 'Hyderabad / Remote' },
  { role: 'Product Designer', team: 'Design', type: 'Full-time', location: 'Hyderabad / Remote' },
  { role: 'Machine Learning Engineer', team: 'AI & Data', type: 'Full-time', location: 'Hyderabad' },
  { role: 'Customer Success Associate', team: 'Operations', type: 'Full-time', location: 'Hyderabad' },
  { role: 'Growth Marketing Manager', team: 'Marketing', type: 'Full-time', location: 'Hyderabad / Remote' },
];

export default function CareersPage() {
  return (
    <>
      <Head><title>Careers · Realto</title></Head>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero */}
        <div className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl p-8 md:p-12 text-white mb-12">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Build the future of real estate</h1>
          <p className="text-brand-50 max-w-2xl text-lg leading-relaxed">
            We&apos;re on a mission to make property decisions transparent and simple for every home-seeker in Hyderabad.
            Join a passionate team building the tools that get people home.
          </p>
        </div>

        {/* Why join */}
        <h2 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-6 text-center">Why Join Us</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {perks.map((p) => (
            <div key={p.title} className="bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-6">
              <div className="w-12 h-12 rounded-xl bg-brand-50 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center mb-4">
                <p.icon size={22} />
              </div>
              <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6] mb-2">{p.title}</h3>
              <p className="text-sm text-slate-500 dark:text-[#B8CDF4] leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>

        {/* Open roles */}
        <h2 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-6 text-center">Open Positions</h2>
        <div className="max-w-3xl mx-auto space-y-3 mb-12">
          {openings.map((o) => {
            const subject = encodeURIComponent(`Application: ${o.role}`);
            const body = encodeURIComponent(`Hi Realto team,\n\nI'd like to apply for the ${o.role} role (${o.team}).\n\n`);
            return (
              <a
                key={o.role}
                href={`mailto:${CAREERS_EMAIL}?subject=${subject}&body=${body}`}
                className="flex items-center justify-between gap-4 bg-white dark:bg-[#112240] rounded-xl border border-slate-200 dark:border-white/5 p-5 hover:shadow-md hover:border-brand-300 transition group"
              >
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{o.role}</h3>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-slate-500 dark:text-[#B8CDF4]">
                    <span>{o.team}</span>
                    <span className="flex items-center gap-1"><FiClock size={12} /> {o.type}</span>
                    <span className="flex items-center gap-1"><FiMapPin size={12} /> {o.location}</span>
                  </div>
                </div>
                <span className="flex items-center gap-1 text-sm font-medium text-brand-600 whitespace-nowrap">
                  Apply <FiArrowRight size={14} className="group-hover:translate-x-0.5 transition" />
                </span>
              </a>
            );
          })}
        </div>

        {/* CTA */}
        <div className="bg-slate-50 dark:bg-[#112240]/50 rounded-2xl p-8 md:p-12 text-center border border-slate-200 dark:border-white/5">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-3">Don&apos;t see your role?</h2>
          <p className="text-slate-500 dark:text-[#B8CDF4] mb-6 max-w-xl mx-auto">We&apos;re always looking for talented people. Send us your resume and tell us how you&apos;d like to contribute.</p>
          <a href={`mailto:${CAREERS_EMAIL}?subject=${encodeURIComponent('General Application')}`} className="inline-block px-6 py-3 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition">
            Get in Touch
          </a>
        </div>
      </div>
    </>
  );
}
