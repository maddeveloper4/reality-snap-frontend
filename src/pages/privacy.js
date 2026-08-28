import Head from 'next/head';
import Link from 'next/link';

const LAST_UPDATED = 'June 1, 2026';

const sections = [
  {
    title: '1. Introduction',
    body: [
      'Reality Snap ("we", "us", "our") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our Platform.',
      'By using Reality Snap, you consent to the practices described in this policy.',
    ],
  },
  {
    title: '2. Information We Collect',
    body: [
      'Account information: name, email address, phone number, password, and role (buyer, seller, agent, builder, vendor).',
      'Profile and listing data: property details, photographs, documents, preferences, and saved searches you provide.',
      'Usage data: pages visited, searches performed, properties viewed or saved, and interactions with listings.',
      'Device and technical data: IP address, browser type, device identifiers, and cookies.',
    ],
  },
  {
    title: '3. How We Use Your Information',
    body: [
      'To provide and operate the Platform, including connecting buyers, sellers, tenants, and service providers.',
      'To personalise your experience, deliver relevant listings, and power AI investment insights and recommendations.',
      'To process subscriptions and payments, send transactional notifications, and provide customer support.',
      'To detect, prevent, and address fraud, security issues, and violations of our terms.',
    ],
  },
  {
    title: '4. How We Share Your Information',
    body: [
      'With other users when you choose to make an enquiry, post a listing, or contact an agent — limited contact details may be shared to facilitate the interaction.',
      'With trusted service providers (payment processors, cloud hosting, communication tools) who process data on our behalf under confidentiality obligations.',
      'When required by law, regulation, legal process, or to protect the rights, property, or safety of Reality Snap and its users.',
      'We do not sell your personal information to third parties.',
    ],
  },
  {
    title: '5. Cookies & Tracking',
    body: [
      'We use cookies and similar technologies to keep you signed in, remember your preferences, and analyse usage. You can control cookies through your browser settings. For details, see our Cookie Policy.',
    ],
  },
  {
    title: '6. Data Security',
    body: [
      'We implement reasonable technical and organisational measures to protect your information, including encrypted connections and access controls. However, no method of transmission over the internet is completely secure, and we cannot guarantee absolute security.',
    ],
  },
  {
    title: '7. Data Retention',
    body: [
      'We retain your personal information for as long as your account is active or as needed to provide our services, comply with legal obligations, resolve disputes, and enforce our agreements.',
    ],
  },
  {
    title: '8. Your Rights',
    body: [
      'You have the right to access, correct, or delete your personal information, and to object to or restrict certain processing. You can update most information directly from your account settings or by contacting us.',
      'You may also opt out of marketing communications at any time using the unsubscribe link or by adjusting your notification preferences.',
    ],
  },
  {
    title: '9. Children’s Privacy',
    body: [
      'The Platform is not intended for individuals under 18 years of age. We do not knowingly collect personal information from children.',
    ],
  },
  {
    title: '10. Changes to This Policy',
    body: [
      'We may update this Privacy Policy periodically. We will notify you of material changes by posting the updated policy on this page with a revised "last updated" date.',
    ],
  },
  {
    title: '11. Contact Us',
    body: [
      'If you have questions or requests regarding this Privacy Policy or your data, please contact us at info@realitysnap.com.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <Head><title>Privacy Policy · Reality Snap</title></Head>
      <div className="max-w-3xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Privacy Policy</h1>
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
          See also our <Link href="/terms" className="text-brand-600 hover:underline">Terms of Service</Link> and <Link href="/cookies" className="text-brand-600 hover:underline">Cookie Policy</Link>.
        </div>
      </div>
    </>
  );
}
