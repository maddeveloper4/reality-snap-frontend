import Head from 'next/head';
import Link from 'next/link';

const LAST_UPDATED = 'June 1, 2026';

const sections = [
  {
    title: '1. Acceptance of Terms',
    body: [
      'By accessing or using Reality Snap ("the Platform"), you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree with any part of these terms, you must not use the Platform.',
      'These terms apply to all visitors, registered users, agents, builders, vendors, and anyone else who accesses or uses the Platform.',
    ],
  },
  {
    title: '2. Eligibility',
    body: [
      'You must be at least 18 years of age and capable of entering into a legally binding contract to use the Platform. By using Reality Snap, you represent and warrant that you meet these requirements.',
    ],
  },
  {
    title: '3. Accounts & Registration',
    body: [
      'When you create an account, you must provide accurate and complete information. You are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account.',
      'Notify us immediately of any unauthorised use of your account. We are not liable for any loss arising from your failure to safeguard your credentials.',
    ],
  },
  {
    title: '4. Listings & Content',
    body: [
      'Users who post property listings, projects, or vendor profiles are solely responsible for the accuracy, legality, and completeness of the information they provide. Reality Snap does not guarantee the accuracy of any user-generated content.',
      'You agree not to post content that is false, misleading, fraudulent, infringing, or that violates any applicable law including RERA regulations.',
      'We reserve the right to review, moderate, edit, or remove any listing or content that violates these terms, without prior notice.',
    ],
  },
  {
    title: '5. Property Transactions',
    body: [
      'Reality Snap is a marketplace that connects buyers, sellers, tenants, landlords, and service providers. We are not a party to any transaction between users and do not act as a broker, agent, or legal advisor unless explicitly stated.',
      'You are responsible for conducting your own due diligence, verifying legal documents, and obtaining independent professional advice before entering into any property transaction or auction.',
    ],
  },
  {
    title: '6. Auctions',
    body: [
      'Auction listings, including bank and Debt Recovery Tribunal (DRT) auctions, are provided for informational purposes. Always verify reserve prices, EMD requirements, and legal documents independently with the relevant authority before bidding.',
      'Reality Snap is not responsible for the outcome of any auction or the conduct of any auctioning authority.',
    ],
  },
  {
    title: '7. Subscriptions & Payments',
    body: [
      'Certain features are available through paid subscription plans. Fees are charged in advance and are non-refundable except where required by law. We may change subscription pricing with reasonable notice.',
      'You authorise us and our payment partners to charge the applicable fees to your selected payment method.',
    ],
  },
  {
    title: '8. Prohibited Conduct',
    body: [
      'You agree not to: (a) use the Platform for any unlawful purpose; (b) scrape, copy, or harvest data without permission; (c) attempt to gain unauthorised access to our systems; (d) post spam, malware, or harmful content; or (e) impersonate any person or entity.',
    ],
  },
  {
    title: '9. Intellectual Property',
    body: [
      'All content on the Platform, excluding user-generated content, including the Reality Snap name, logo, design, and software, is owned by us or our licensors and is protected by intellectual property laws. You may not use it without our prior written consent.',
    ],
  },
  {
    title: '10. Disclaimers & Limitation of Liability',
    body: [
      'The Platform is provided "as is" without warranties of any kind. To the maximum extent permitted by law, Reality Snap disclaims all liability for any indirect, incidental, or consequential damages arising from your use of the Platform.',
      'AI-powered insights, investment scores, and predictions are estimates for informational purposes only and should not be treated as financial or legal advice.',
    ],
  },
  {
    title: '11. Termination',
    body: [
      'We may suspend or terminate your access to the Platform at any time for violation of these terms or for any other reason at our discretion.',
    ],
  },
  {
    title: '12. Governing Law',
    body: [
      'These terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts of Hyderabad, Telangana.',
    ],
  },
  {
    title: '13. Changes to These Terms',
    body: [
      'We may update these Terms of Service from time to time. Continued use of the Platform after changes become effective constitutes acceptance of the revised terms.',
    ],
  },
  {
    title: '14. Contact Us',
    body: [
      'If you have questions about these Terms, please contact us at info@realitysnap.com.',
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <Head><title>Terms of Service · Reality Snap</title></Head>
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Terms of Service</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-10">Last updated: {LAST_UPDATED}</p>

        <div className="space-y-8">
          {sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-3">{s.title}</h2>
              {s.body.map((p, i) => (
                <p key={i} className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-3">{p}</p>
              ))}
            </section>
          ))}
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-700 text-sm text-slate-500 dark:text-slate-400">
          See also our <Link href="/privacy" className="text-brand-600 hover:underline">Privacy Policy</Link> and <Link href="/cookies" className="text-brand-600 hover:underline">Cookie Policy</Link>.
        </div>
      </div>
    </>
  );
}
