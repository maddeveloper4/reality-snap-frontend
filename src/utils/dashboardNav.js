import { FiBarChart2, FiPlus, FiList, FiUsers, FiCreditCard, FiSettings, FiMessageSquare, FiHelpCircle, FiGlobe, FiDollarSign, FiBriefcase, FiShield, FiFileText, FiStar, FiCpu, FiTrendingUp, FiHeart } from 'react-icons/fi';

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
      { href: '/dashboard', label: 'Overview', icon: FiBarChart2 },
      { href: '/dashboard/project', label: 'Create Project', icon: FiPlus },
      { href: '/dashboard/projects', label: 'My Projects', icon: FiList },
      { href: '/dashboard/leads', label: 'Leads & Inquiries', icon: FiUsers },
      // { href: '/dashboard/chat', label: 'Messages', icon: FiMessageSquare },
      { href: '/dashboard/reviews', label: 'Customer Reviews', icon: FiStar },
      { href: '/dashboard/qa', label: 'Q&A', icon: FiHelpCircle },
      { href: '/dashboard/ai', label: 'AI Analytics', icon: FiCpu },
      { href: '/dashboard/builder-profile', label: 'Builder Profile', icon: FiBriefcase },
      { href: '/dashboard/subscription', label: 'Subscription', icon: FiCreditCard },
      { href: '/dashboard/support', label: 'Help & Support', icon: FiHelpCircle },
      { href: '/dashboard/settings', label: 'Settings', icon: FiSettings },
    ];
  }

  if (role === 'vendor') {
    return [
      { href: '/dashboard', label: 'Overview', icon: FiBarChart2 },
      { href: '/dashboard/vendor-listing', label: 'Create Listing', icon: FiPlus },
      { href: '/dashboard/vendor-listings', label: 'My Listings', icon: FiList },
      { href: '/dashboard/leads', label: 'Leads & Inquiries', icon: FiUsers },
      // { href: '/dashboard/chat', label: 'Messages', icon: FiMessageSquare },
      { href: '/dashboard/reviews', label: 'Customer Reviews', icon: FiStar },
      { href: '/dashboard/qa', label: 'Q&A', icon: FiHelpCircle },
      { href: '/dashboard/vendor-verification', label: 'Verification', icon: FiShield },
      { href: '/dashboard/subscription', label: 'Subscription', icon: FiCreditCard },
      // { href: '/dashboard/webhooks', label: 'Webhooks', icon: FiGlobe },
      { href: '/dashboard/support', label: 'Help & Support', icon: FiHelpCircle },
      { href: '/dashboard/settings', label: 'Settings', icon: FiSettings },
    ];
  }
  if (role === 'buyer') {
    return [
      { href: '/dashboard', label: 'Overview', icon: FiBarChart2 },
      { href: '/dashboard/leads', label: 'My Leads & Inquiries', icon: FiUsers },
      // { href: '/dashboard/chat', label: 'Messages', icon: FiMessageSquare },
      { href: '/dashboard/reviews', label: 'My Reviews', icon: FiStar },
      { href: '/dashboard/saved-properties', label: 'Saved Properties', icon: FiHeart },
      { href: '/dashboard/saved-vendors', label: 'Saved Vendors', icon: FiStar },
      { href: '/dashboard/saved-searches', label: 'Saved Searches', icon: FiList },
      { href: '/dashboard/auctions', label: 'My Registered Auctions', icon: FiDollarSign },
      { href: '/dashboard/won-auctions', label: 'Won Auctions', icon: FiTrendingUp },
      { href: '/notifications', label: 'Notifications', icon: FiFileText },
      { href: '/dashboard/buyer-verification', label: 'KYC Verification', icon: FiShield },
      { href: '/dashboard/subscription', label: 'Subscription', icon: FiCreditCard },
      { href: '/dashboard/support', label: 'Help & Support', icon: FiHelpCircle },
      { href: '/dashboard/settings', label: 'Settings', icon: FiSettings },
    ];
  }

  // owner and agent get the standard property management dashboard
  return [
    { href: '/dashboard', label: 'Overview', icon: FiBarChart2 },
    { href: '/dashboard/create-listing', label: 'Create Listing', icon: FiPlus },
    { href: '/dashboard/listings', label: 'My Listings', icon: FiList },
    { href: '/dashboard/auctions', label: 'My Auctions', icon: FiDollarSign },
    { href: '/dashboard/leads', label: 'Leads & Inquiries', icon: FiUsers },
    // { href: '/dashboard/chat', label: 'Messages', icon: FiMessageSquare },
    { href: '/dashboard/reviews', label: 'My Reviews', icon: FiStar },
    ...(role === 'agent' ? [{ href: '/dashboard/qa', label: 'Q&A', icon: FiHelpCircle }] : []),
    { href: '/dashboard/ai', label: 'AI Analytics', icon: FiCpu },
    ...(role === 'agent' ? [{ href: '/dashboard/agent-profile', label: 'Agent Profile', icon: FiShield }] : []),
    { href: '/dashboard/subscription', label: 'Subscription', icon: FiCreditCard },
    { href: '/dashboard/support', label: 'Help & Support', icon: FiHelpCircle },
    { href: '/dashboard/settings', label: 'Settings', icon: FiSettings },
    ...(role === 'admin' ? [{ href: '/dashboard/magazine', label: 'Magazine CMS', icon: FiFileText }] : []),
  ];
}

export const VENDOR_CATEGORIES = [
  { id: 'interior_design', name: 'Interior Design' },
  { id: 'legal_advisory', name: 'Legal Advisory' },
  { id: 'architecture', name: 'Architecture' },
  { id: 'home_loans', name: 'Home Loans' },
  { id: 'cleaning', name: 'Cleaning' },
  { id: 'packers_movers', name: 'Packers & Movers' },
  { id: 'general_maintenance', name: 'General Maintenance' },
  { id: 'home_vastu', name: 'Home Vastu' },
  { id: 'property_management', name: 'Property Management' },
  { id: 'interiors', name: 'Interiors' },
  { id: 'legal_analysis', name: 'Legal Analysis' },
  { id: 'furniture', name: 'Furniture' },
  { id: 'electrical', name: 'Electrical' },
  { id: 'decor', name: 'Decor' },
  { id: 'flooring_tiles', name: 'Flooring & Tiles' },
];

export const VENDOR_PRICING_TYPES = [
  { id: 'per_project', name: 'Per Project' },
  { id: 'per_sqft', name: 'Per Sq. Ft.' },
  { id: 'per_day', name: 'Per Day' },
  { id: 'hourly', name: 'Hourly' },
  { id: 'custom', name: 'Custom' },
];
