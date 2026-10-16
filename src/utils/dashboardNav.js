import { BarChart2, Plus, List, Users, CreditCard, Settings, MessageSquare, HelpCircle, Globe, DollarSign, Briefcase, Shield, FileText, Star, Cpu, TrendingUp, Heart } from 'lucide-react';

/**
 * Role-aware dashboard sidebar links.
 *
 * Vendors are service providers, so their "listings" are Vendor profiles managed
 * via /dashboard/vendor-listing(s) + vendorAPI, while agents/owners manage Property
 * listings via /dashboard/create-listing + /dashboard/listings. Both flows are
 * intentionally identical in shape (Overview, Create Listing, My Listings, Leads,
 * Subscription, Settings) so the experience is the same across roles.
 */
export function getDashboardLinks(role) {
  // Builders manage Projects, not Properties — pointing them at
  // /dashboard/listings showed an always-empty property table.
  if (role === 'builder') {
    return [
      { href: '/dashboard', label: 'Overview', icon: BarChart2 },
      { href: '/dashboard/project', label: 'Create Project', icon: Plus },
      { href: '/dashboard/projects', label: 'My Projects', icon: List },
      { href: '/dashboard/buyer-requirements', label: 'Buyer Requirements', icon: Users },
      { href: '/dashboard/leads', label: 'Leads & Inquiries', icon: Users },
      { href: '/dashboard/chat', label: 'Messages', icon: MessageSquare },
      { href: '/dashboard/reviews', label: 'Customer Reviews', icon: Star },
      { href: '/dashboard/qa', label: 'Q&A', icon: HelpCircle },
      { href: '/dashboard/ai', label: 'AI Analytics', icon: Cpu },
      { href: '/dashboard/builder-profile', label: 'Builder Profile', icon: Briefcase },
      { href: '/dashboard/subscription', label: 'Subscription', icon: CreditCard },
      { href: '/dashboard/support', label: 'Help & Support', icon: HelpCircle },
      { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    ];
  }

  if (role === 'vendor') {
    return [
      { href: '/dashboard', label: 'Overview', icon: BarChart2 },
      { href: '/dashboard/vendor-listing', label: 'Create Listing', icon: Plus },
      { href: '/dashboard/vendor-listings', label: 'My Listings', icon: List },
      { href: '/dashboard/buyer-requirements', label: 'Buyer Requirements', icon: Users },
      { href: '/dashboard/leads', label: 'Leads & Inquiries', icon: Users },
      { href: '/dashboard/chat', label: 'Messages', icon: MessageSquare },
      { href: '/dashboard/reviews', label: 'Customer Reviews', icon: Star },
      { href: '/dashboard/qa', label: 'Q&A', icon: HelpCircle },
      { href: '/dashboard/vendor-verification', label: 'Verification', icon: Shield },
      { href: '/dashboard/subscription', label: 'Subscription', icon: CreditCard },
      // { href: '/dashboard/webhooks', label: 'Webhooks', icon: Globe },
      { href: '/dashboard/support', label: 'Help & Support', icon: HelpCircle },
      { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    ];
  }
  if (role === 'buyer') {
    return [
      { href: '/dashboard', label: 'Overview', icon: BarChart2 },
      { href: '/dashboard/post-requirement', label: 'Post Requirement', icon: Plus },
      { href: '/dashboard/buyer-requirements', label: 'My Requirements', icon: List },
      { href: '/dashboard/leads', label: 'My Leads & Inquiries', icon: Users },
      { href: '/dashboard/chat', label: 'Messages', icon: MessageSquare },
      { href: '/dashboard/reviews', label: 'My Reviews', icon: Star },
      { href: '/dashboard/saved-properties', label: 'Saved Properties', icon: Heart },
      { href: '/dashboard/saved-vendors', label: 'Saved Vendors', icon: Star },
      { href: '/dashboard/saved-searches', label: 'Saved Searches', icon: List },
      { href: '/dashboard/auctions', label: 'My Registered Auctions', icon: DollarSign },
      { href: '/dashboard/won-auctions', label: 'Won Auctions', icon: TrendingUp },
      { href: '/notifications', label: 'Notifications', icon: FileText },
      { href: '/dashboard/buyer-verification', label: 'KYC Verification', icon: Shield },
      { href: '/dashboard/subscription', label: 'Subscription', icon: CreditCard },
      { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    ];
  }

  // owner and agent get the standard property management dashboard
  return [
    { href: '/dashboard', label: 'Overview', icon: BarChart2 },
    { href: '/dashboard/create-listing', label: 'Create Listing', icon: Plus },
    { href: '/dashboard/listings', label: 'My Listings', icon: List },
    { href: '/dashboard/auctions', label: 'My Auctions', icon: DollarSign },
    { href: '/dashboard/buyer-requirements', label: 'Buyer Requirements', icon: Users },
    { href: '/dashboard/leads', label: 'Leads & Inquiries', icon: Users },
    { href: '/dashboard/chat', label: 'Messages', icon: MessageSquare },
    { href: '/dashboard/reviews', label: 'My Reviews', icon: Star },
    ...(role === 'agent' ? [{ href: '/dashboard/qa', label: 'Q&A', icon: HelpCircle }] : []),
    // { href: '/dashboard/ai', label: 'AI Analytics', icon: Cpu },
    ...(role === 'agent' ? [{ href: '/dashboard/agent-profile', label: 'Agent Profile', icon: Shield }] : []),
    { href: '/dashboard/subscription', label: 'Subscription', icon: CreditCard },
    { href: '/dashboard/support', label: 'Help & Support', icon: HelpCircle },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    ...(role === 'admin' ? [{ href: '/dashboard/magazine', label: 'Magazine CMS', icon: FileText }] : []),
  ];
}

export const VENDOR_CATEGORIES = [
  { id: 'interior_design', name: 'Interiors', alias: 'interiors' },
  { id: 'legal_advisory', name: 'Legal Analysis', alias: 'legal_analysis' },
  { id: 'furniture', name: 'Furniture' },
  { id: 'electrical', name: 'Electrical' },
  { id: 'decor', name: 'Decor' },
  { id: 'flooring_tiles', name: 'Flooring & Tiles' },
  { id: 'home_vastu', name: 'Home Vastu', alias: 'vastu' },
  { id: 'property_management', name: 'Property Management' },
  { id: 'architecture', name: 'Architecture' },
  { id: 'home_loans', name: 'Home Loans' },
  { id: 'cleaning', name: 'Cleaning' },
  { id: 'packers_movers', name: 'Packers & Movers' },
  { id: 'home_essentials', name: 'Home Essentials', alias: 'general_maintenance' },
  { id: 'plumbing', name: 'Plumbing' },
  { id: 'renovation', name: 'Renovation' },
  { id: 'landscaping', name: 'Landscaping' },
];

export const normalizeVendorCategory = (cat) => {
  if (!cat) return '';
  const c = String(cat).toLowerCase().trim().replace(/-/g, '_');
  const aliases = {
    interiors: 'interior_design',
    interior: 'interior_design',
    legal_analysis: 'legal_advisory',
    legal: 'legal_advisory',
    vastu: 'home_vastu',
    vaastu: 'home_vastu',
    home_vaastu: 'home_vastu',
    loans: 'home_loans',
    loan: 'home_loans',
    maintenance: 'home_essentials',
    general_maintenance: 'home_essentials',
    packers: 'packers_movers',
    electrician: 'electrical',
    plumber: 'plumbing',
    tiles: 'flooring_tiles',
    flooring: 'flooring_tiles',
  };
  return aliases[c] || c;
};

export const isVendorCategoryMatch = (cat1, cat2) => {
  if (!cat1 || !cat2) return false;
  return cat1 === cat2 || normalizeVendorCategory(cat1) === normalizeVendorCategory(cat2);
};

export const getCategoryName = (cat) => {
  if (!cat) return '';
  const normalized = normalizeVendorCategory(cat);
  const found = VENDOR_CATEGORIES.find((c) => c.id === cat || c.id === normalized || c.alias === cat);
  if (found) return found.name;
  return String(cat).replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
};

export const VENDOR_PRICING_TYPES = [
  { id: 'per_project', name: 'Per Project' },
  { id: 'per_sqft', name: 'Per Sq. Ft.' },
  { id: 'per_day', name: 'Per Day' },
  { id: 'hourly', name: 'Hourly' },
  { id: 'custom', name: 'Custom' },
];

