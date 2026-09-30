import { Activity, TrendingUp, MousePointer, DollarSign, CheckCircle, XCircle, Trash2, PauseCircle, PlayCircle, Plus, ChevronDown, ExternalLink, Eye } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { adAPI, uploadAPI, propertyAPI, builderAPI, projectAPI } from '@/services/api';
import { formatPrice } from '@/utils/cn';
import toast from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import AdminSidebar from '@/components/layout/AdminSidebar';

export default function AdminAds() {
  const router = useRouter();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  
  const [ads, setAds] = useState([]);
  const [adsLoading, setAdsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newAd, setNewAd] = useState({
    title: '',
    placement: 'hero_banner',
    imageUrl: '',
    targetUrl: '',
    sponsoredType: 'banner',
    propertyId: '',
    projectId: '',
    builderId: '',
    startDate: '',
    endDate: ''
  });
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [availableProperties, setAvailableProperties] = useState([]);
  const [availableBuilders, setAvailableBuilders] = useState([]);
  const [availableProjects, setAvailableProjects] = useState([]);
  const [placementCatalog, setPlacementCatalog] = useState({});

  const PLACEMENT_CATALOG = {
    hero_banner: {
      code: 'hero_banner',
      name: 'Hero Banner',
      allowedSponsoredTypes: ['banner'],
      description: 'Main banner on the homepage above the fold.',
      recommendedDimensions: '1200x400',
      aspectRatio: '3:1',
      basePricePerDay: 500
    },
    search_sidebar: {
      code: 'search_sidebar',
      name: 'Search Sidebar',
      allowedSponsoredTypes: ['banner', 'property', 'project', 'builder'],
      description: 'Sticky banner on the search results sidebar.',
      recommendedDimensions: '300x600',
      aspectRatio: '1:2',
      basePricePerDay: 250
    },
    mobile_interstitial: {
      code: 'mobile_interstitial',
      name: 'Mobile Interstitial',
      allowedSponsoredTypes: ['banner', 'project'],
      description: 'Full screen ad on mobile app startup or section transition.',
      recommendedDimensions: '320x480',
      aspectRatio: '2:3',
      basePricePerDay: 400
    },
    locality_top: {
      code: 'locality_top',
      name: 'Locality Top Banner',
      allowedSponsoredTypes: ['banner', 'builder'],
      description: 'Top banner when browsing specific localities.',
      recommendedDimensions: '800x200',
      aspectRatio: '4:1',
      basePricePerDay: 300
    },
    sponsored_feed: {
      code: 'sponsored_feed',
      name: 'Sponsored Feed Listing',
      allowedSponsoredTypes: ['property', 'project', 'builder'],
      description: 'In-feed native looking advertisement block.',
      recommendedDimensions: '800x600',
      aspectRatio: '4:3',
      basePricePerDay: 200
    },
    commercial_feed: {
      code: 'commercial_feed',
      name: 'Commercial Properties Feed',
      allowedSponsoredTypes: ['property', 'project', 'builder'],
      description: 'Advertisement shown specifically in the commercial properties feed.',
      recommendedDimensions: '800x600',
      aspectRatio: '4:3',
      basePricePerDay: 200
    },
    rent_feed: {
      code: 'rent_feed',
      name: 'Rentals Feed',
      allowedSponsoredTypes: ['property', 'project', 'builder'],
      description: 'Advertisement shown specifically in the rental properties feed.',
      recommendedDimensions: '800x600',
      aspectRatio: '4:3',
      basePricePerDay: 150
    },
    buy_feed: {
      code: 'buy_feed',
      name: 'Buy/Sale Feed',
      allowedSponsoredTypes: ['property', 'project', 'builder'],
      description: 'Advertisement shown specifically in the properties for sale feed.',
      recommendedDimensions: '800x600',
      aspectRatio: '4:3',
      basePricePerDay: 250
    }
  };

  useEffect(() => {
    setPlacementCatalog(PLACEMENT_CATALOG);
  }, []);

  useEffect(() => {
    if (!isCreateModalOpen) return;
    if (newAd.sponsoredType === 'property') {
      propertyAPI.getAll({ limit: 100 }).then(res => {
        let items = res.data?.data || res.data || [];
        if (Array.isArray(items)) setAvailableProperties(items);
      }).catch(console.error);
    } else if (newAd.sponsoredType === 'project') {
      projectAPI.getAll({ limit: 100 }).then(res => {
        let items = res.data?.data || res.data || [];
        if (Array.isArray(items)) setAvailableProjects(items);
      }).catch(console.error);
    } else if (newAd.sponsoredType === 'builder') {
      builderAPI.getAll({ limit: 100 }).then(res => {
        let items = res.data?.data || res.data || [];
        if (Array.isArray(items)) setAvailableBuilders(items);
      }).catch(console.error);
    }
  }, [isCreateModalOpen, newAd.sponsoredType]);

  const openCreateModal = (type) => {
    setNewAd({ 
      ...newAd, 
      sponsoredType: type,
      placement: type === 'property' ? 'sponsored_feed' : type === 'builder' ? 'sponsored_feed' : type === 'project' ? 'sponsored_feed' : 'hero_banner',
      propertyId: '',
      title: '',
      imageUrl: '',
      targetUrl: ''
    });
    setIsCreateModalOpen(true);
    setIsDropdownOpen(false);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploadingImage(true);
    const formData = new FormData();
    formData.append('images', file); // API expects 'images'
    
    try {
      const res = await uploadAPI.propertyImages(formData);
      const url = res.data?.data?.url || res.data?.url || res.data?.fileUrl || (res.data?.data && res.data.data[0]?.url) || (Array.isArray(res.data?.data) && res.data.data[0]) || (typeof res.data === 'string' ? res.data : null);
      if (url) {
        setNewAd({ ...newAd, imageUrl: url });
      } else {
        toast.error('Failed to get uploaded image URL from server.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to upload image. Please try again.');
    } finally {
      setUploadingImage(false);
    }
  };

  useEffect(() => {
    if (router.isReady) {
      fetchAds(1, router.query.type);
      fetchOverview();
    }
  }, [router.isReady, router.query.type]);

  const getPageTitle = () => {
    switch (router.query.type) {
      case 'banner': return 'Banner Advertisements';
      case 'property': return 'Sponsored Properties';
      case 'project': return 'Promotional Campaigns';
      case 'builder': return 'Featured Listings';
      default: return 'Advertisement Monetization';
    }
  };

  const getAdDisplayUrl = (ad) => {
    // Base URL depending on the sponsored entity
    const base = ad.sponsoredType === 'builder' ? '/builders' : 
                 ad.sponsoredType === 'project' ? '/projects' : 
                 '/properties';

    const hash = `#ad-${ad.placement}`;

    // Tailor the URL based on placement to point precisely to where the ad is shown
    if (ad.placement === 'commercial_feed') return `${base}?propertyType=commercial${hash}`;
    if (ad.placement === 'rent_feed') return `${base}?listingType=rent${hash}`;
    if (ad.placement === 'buy_feed') return `${base}?listingType=sale${hash}`;
    if (ad.placement === 'locality_top') return `${base}${hash}`; 
    
    // For generic banners and feeds, fallback to properties (since they are mostly displayed there)
    if (ad.placement?.includes('feed') || ad.placement === 'hero_banner' || ad.placement === 'search_sidebar' || ad.placement === 'mobile_interstitial') {
      return `/properties${hash}`;
    }
    
    return `${base}${hash}`; // Default home page
  };

  const fetchOverview = () => {
    setLoading(true);
    adAPI.getAdminOverview({ type: router.query.type })
      .then(res => setOverview(res.data?.data || res.data))
      .catch(err => console.error('Failed to load ad overview', err))
      .finally(() => setLoading(false));
  };

  const fetchAds = (p = 1, type = null) => {
    setAdsLoading(true);
    const params = { page: p, limit: 50 };
    if (type) params.sponsoredType = type;
    adAPI.getAdminAdsList(params)
      .then(res => {
        setAds(res.data?.data || []);
      })
      .catch(err => console.error('Failed to fetch ads', err))
      .finally(() => setAdsLoading(false));
  };

  const approveAd = async (id) => {
    try {
      await adAPI.approveAd(id, { priority: 1 });
      fetchAds(page, router.query.type);
      fetchOverview();
      toast.success('Ad approved successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to approve ad');
    }
  };

  const rejectAd = async (id) => {
    const reason = window.prompt('Please provide a reason for rejecting this ad:');
    if (!reason) return;
    
    try {
      await adAPI.rejectAd(id, { reason });
      fetchAds(page, router.query.type);
      fetchOverview();
      toast.success('Ad rejected successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to reject ad');
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await adAPI.updateStatus(id, status);
      fetchAds(page, router.query.type);
      fetchOverview();
      toast.success(`Ad status updated to ${status}`);
    } catch (err) {
      console.error(err);
      toast.error('Failed to update ad status');
    }
  };

  const deleteAd = async (id) => {
    if (!window.confirm('Are you sure you want to delete this ad?')) return;
    try {
      await adAPI.deleteCampaign(id);
      fetchAds(page, router.query.type);
      fetchOverview();
      toast.success('Ad deleted successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete ad');
    }
  };

  const handleCreateAd = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: newAd.title,
        placement: newAd.placement,
        sponsoredType: newAd.sponsoredType,
        imageUrl: newAd.imageUrl,
        targetUrl: newAd.targetUrl,
        startDate: newAd.startDate ? new Date(newAd.startDate) : new Date(),
        endDate: new Date(newAd.endDate)
      };

      if (newAd.sponsoredType === 'property' && newAd.propertyId) payload.property = newAd.propertyId;
      if (newAd.sponsoredType === 'project' && newAd.projectId) payload.project = newAd.projectId;
      if (newAd.sponsoredType === 'builder' && newAd.builderId) payload.builder = newAd.builderId;

      await adAPI.createCampaign(payload);
      setIsCreateModalOpen(false);
      setNewAd({ title: '', placement: 'hero_banner', imageUrl: '', targetUrl: '', sponsoredType: 'banner', propertyId: '', projectId: '', builderId: '', startDate: '', endDate: '' });
      fetchAds(1, router.query.type);
      fetchOverview();
      toast.success('Campaign created successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to create campaign: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <Navbar />
      <div className="flex flex-col lg:flex-row">
        <AdminSidebar />
        <main className="flex-1 p-6 md:p-10">
          <div className="max-w-6xl mx-auto relative">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
              <div>
                <h1 className="text-2xl font-bold text-ink-900 dark:text-[#F5F7F6] mb-2">{getPageTitle()}</h1>
                <p className="text-sm text-ink-400">
                  {router.query.type ? `Manage your ${getPageTitle().toLowerCase()} and view performance metrics.` : 'Platform-wide overview of active advertisements and revenue.'}
                </p>
              </div>
              <div className="relative">
                <button 
                  onClick={() => openCreateModal(router.query.type || 'banner')} 
                  className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 font-medium transition"
                >
                  <Plus size={18} /> Create {router.query.type ? getPageTitle().replace(/s$/, '') : 'New'}
                </button>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-20 text-slate-500 dark:text-[#B4BFBA]">Loading ad statistics...</div>
            ) : overview ? (
              <>
                {!router.query.type && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white dark:bg-[#14223A] p-6 rounded-xl border border-slate-200 dark:border-white/5">
                      <div className="flex items-center gap-3 text-brand-600 mb-2">
                        <Activity size={20} />
                        <span className="font-medium text-slate-600 dark:text-[#B4BFBA]">Total Ads</span>
                      </div>
                      <div className="text-3xl font-bold text-slate-900 dark:text-[#F5F7F6]">
                        {overview.totalAds || 0}
                      </div>
                      <div className="text-sm text-green-600 mt-2">{overview.activeAds || 0} currently active</div>
                    </div>

                    <div className="bg-white dark:bg-[#14223A] p-6 rounded-xl border border-slate-200 dark:border-white/5">
                      <div className="flex items-center gap-3 text-blue-600 mb-2">
                        <TrendingUp size={20} />
                        <span className="font-medium text-slate-600 dark:text-[#B4BFBA]">Total Impressions</span>
                      </div>
                      <div className="text-3xl font-bold text-slate-900 dark:text-[#F5F7F6]">
                        {overview.totalImpressions?.toLocaleString() || 0}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-[#14223A] p-6 rounded-xl border border-slate-200 dark:border-white/5">
                      <div className="flex items-center gap-3 text-purple-600 mb-2">
                        <MousePointer size={20} />
                        <span className="font-medium text-slate-600 dark:text-[#B4BFBA]">Total Clicks</span>
                      </div>
                      <div className="text-3xl font-bold text-slate-900 dark:text-[#F5F7F6]">
                        {overview.totalClicks?.toLocaleString() || 0}
                      </div>
                    </div>

                    <div className="bg-white dark:bg-[#14223A] p-6 rounded-xl border border-slate-200 dark:border-white/5">
                      <div className="flex items-center gap-3 text-emerald-600 mb-2">
                        <DollarSign size={20} />
                        <span className="font-medium text-slate-600 dark:text-[#B4BFBA]">Ad Revenue</span>
                      </div>
                      <div className="text-3xl font-bold text-slate-900 dark:text-[#F5F7F6]">
                        {formatPrice(overview.totalRevenueSpent || 0)}
                      </div>
                    </div>
                  </div>
                )}

                {!router.query.type && overview.typeBreakdown && overview.typeBreakdown.length > 0 && (
                  <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-8">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-6">Category Breakdown</h2>
                    <div className="space-y-4">
                      {overview.typeBreakdown.map((typeObj, idx) => (
                        <div key={idx} className="flex justify-between items-center border-b border-slate-100 dark:border-white/5 pb-4">
                          <div className="capitalize font-medium text-slate-700 dark:text-[#F5F7F6]">
                            {typeObj._id === 'banner' ? 'Banner Advertisements' : 
                             typeObj._id === 'property' ? 'Sponsored Properties' : 
                             typeObj._id === 'project' ? 'Promotional Campaigns' : 
                             typeObj._id === 'builder' ? 'Featured Listings' : 
                             typeObj._id || 'Unknown'}
                          </div>
                          <div className="flex items-center gap-8 text-sm">
                            <div className="text-slate-500 dark:text-[#B4BFBA]">
                              <span className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{typeObj.activeCount}</span> Active
                            </div>
                            <div className="text-slate-500 dark:text-[#B4BFBA]">
                              <span className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{typeObj.count}</span> Total
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {!router.query.type && (
                  <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6 mb-8">
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-6">Placement Breakdown</h2>
                    {overview.placementBreakdown?.length > 0 ? (
                      <div className="space-y-4">
                        {overview.placementBreakdown.map((placement, idx) => (
                          <div key={idx} className="flex justify-between items-center border-b border-slate-100 dark:border-white/5 pb-4">
                            <div className="capitalize font-medium text-slate-700 dark:text-[#F5F7F6]">
                              {placement._id?.replace(/_/g, ' ') || 'Unknown'}
                            </div>
                            <div className="flex items-center gap-8 text-sm">
                              <div className="text-slate-500 dark:text-[#B4BFBA]">
                                <span className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{placement.activeCount}</span> Active
                              </div>
                              <div className="text-slate-500 dark:text-[#B4BFBA] w-24 text-right">
                                <span className="font-semibold text-slate-900 dark:text-[#F5F7F6]">{placement.count}</span> Total
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-slate-500 dark:text-[#B4BFBA] text-sm">No placement data available.</p>
                    )}
                  </div>
                )}

                {/* Ad Moderation Table */}
                <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-[#F5F7F6] mb-6">Manage {router.query.type ? getPageTitle() : 'Advertisements'}</h2>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-white/10 text-sm text-slate-500 dark:text-[#B4BFBA]">
                          <th className="py-3 px-4 font-medium">Advertisement</th>
                          <th className="py-3 px-4 font-medium">Advertiser</th>
                          <th className="py-3 px-4 font-medium">Status</th>
                          <th className="py-3 px-4 font-medium">Performance</th>
                          <th className="py-3 px-4 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adsLoading ? (
                          <tr><td colSpan="5" className="text-center py-8 text-slate-500">Loading advertisements...</td></tr>
                        ) : ads.length === 0 ? (
                          <tr><td colSpan="5" className="text-center py-8 text-slate-500">No advertisements found.</td></tr>
                        ) : (
                          ads.map(ad => (
                            <tr key={ad._id} className="border-b border-slate-100 dark:border-white/5 hover:bg-slate-50 dark:hover:bg-white/5">
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-1.5 font-medium text-slate-900 dark:text-[#F5F7F6]">
                                  {ad.targetUrl ? (
                                    <Link href={ad.targetUrl} className="hover:text-brand-600 dark:hover:text-brand-400 flex items-center gap-1.5 transition">
                                      {ad.title}
                                      <ExternalLink size={14} className="opacity-50" />
                                    </Link>
                                  ) : (
                                    ad.title
                                  )}
                                </div>
                                <div className="text-xs text-slate-500">{ad.placement}</div>
                              </td>
                              <td className="py-3 px-4">
                                <div className="text-sm text-slate-900 dark:text-[#F5F7F6]">{ad.advertiser?.name || 'Unknown'}</div>
                                <div className="text-xs text-slate-500">{ad.advertiser?.email}</div>
                              </td>
                              <td className="py-3 px-4">
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                  ad.status === 'active' ? 'bg-green-100 text-green-700' :
                                  ad.status === 'pending_approval' ? 'bg-yellow-100 text-yellow-700' :
                                  ad.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                  'bg-slate-100 text-slate-700'
                                }`}>
                                  {ad.status}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-sm">
                                <div className="flex gap-4">
                                  <span><strong className="text-slate-700 dark:text-[#F5F7F6]">{ad.impressions || 0}</strong> views</span>
                                  <span><strong className="text-slate-700 dark:text-[#F5F7F6]">{ad.clicks || 0}</strong> clicks</span>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="flex justify-end gap-2">
                                  <Link href={getAdDisplayUrl(ad)} target="_blank" className="p-1.5 bg-slate-50 text-slate-600 rounded hover:bg-slate-100 flex items-center justify-center transition-colors" title="View Page Displaying Ad">
                                    <Eye size={16} />
                                  </Link>
                                  {ad.status === 'pending_approval' && (
                                    <>
                                      <button onClick={() => approveAd(ad._id)} className="p-1.5 bg-green-50 text-green-600 rounded hover:bg-green-100" title="Approve">
                                        <CheckCircle size={16} />
                                      </button>
                                      <button onClick={() => rejectAd(ad._id)} className="p-1.5 bg-red-50 text-red-600 rounded hover:bg-red-100" title="Reject">
                                        <XCircle size={16} />
                                      </button>
                                    </>
                                  )}
                                  {ad.status === 'active' && (
                                    <button onClick={() => updateStatus(ad._id, 'paused')} className="p-1.5 bg-yellow-50 text-yellow-600 rounded hover:bg-yellow-100" title="Pause">
                                      <PauseCircle size={16} />
                                    </button>
                                  )}
                                  {ad.status === 'paused' && (
                                    <button onClick={() => updateStatus(ad._id, 'active')} className="p-1.5 bg-blue-50 text-blue-600 rounded hover:bg-blue-100" title="Resume">
                                      <PlayCircle size={16} />
                                    </button>
                                  )}
                                  <button onClick={() => deleteAd(ad._id)} className="p-1.5 bg-red-50 text-red-600 rounded hover:bg-red-100" title="Delete">
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </>
            ) : (
              <div className="text-center py-20 text-slate-500 dark:text-[#B4BFBA]">Failed to load overview data.</div>
            )}

            {isCreateModalOpen && (
              <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/50 p-4">
                <div className="bg-white dark:bg-[#14223A] rounded-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                      Create {newAd.sponsoredType === 'banner' ? 'Banner Advertisement' : newAd.sponsoredType === 'property' ? 'Sponsored Property' : newAd.sponsoredType === 'project' ? 'Promotional Campaign' : newAd.sponsoredType === 'builder' ? 'Featured Listing' : 'New Advertisement'}
                    </h2>
                    <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-500 hover:text-slate-700"><XCircle size={24} /></button>
                  </div>
                  <form onSubmit={handleCreateAd} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Title</label>
                      <input required type="text" value={newAd.title} onChange={e => setNewAd({...newAd, title: e.target.value})} className="w-full border rounded-lg p-2.5 dark:bg-[#101D33] dark:border-white/10 dark:text-white focus:outline-brand-500" placeholder="e.g. Summer Sale Promo" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Placement</label>
                      <select required value={newAd.placement} onChange={e => setNewAd({...newAd, placement: e.target.value})} className="w-full border rounded-lg p-2.5 dark:bg-[#101D33] dark:border-white/10 dark:text-white focus:outline-brand-500">
                        {Object.values(placementCatalog)
                          .filter(p => p.allowedSponsoredTypes?.includes(newAd.sponsoredType))
                          .map(p => (
                            <option key={p.code} value={p.code}>{p.name}</option>
                          ))}
                      </select>
                      {placementCatalog[newAd.placement] && (
                        <div className="mt-2 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg text-xs text-slate-600 dark:text-slate-300 flex flex-col gap-1">
                          <p><strong>Info:</strong> {placementCatalog[newAd.placement].description}</p>
                          <div className="flex gap-4 mt-1">
                            <span><strong>Size:</strong> {placementCatalog[newAd.placement].recommendedDimensions} ({placementCatalog[newAd.placement].aspectRatio})</span>
                            <span><strong>Base Price:</strong> ₹{placementCatalog[newAd.placement].basePricePerDay}/day</span>
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 flex justify-between">
                        <span>Image URL</span>
                        <span className="text-xs text-brand-600 dark:text-brand-400 font-medium cursor-pointer relative overflow-hidden group">
                          {uploadingImage ? 'Uploading...' : 'Upload from device instead'}
                          <input type="file" accept="image/*" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" disabled={uploadingImage} />
                        </span>
                      </label>
                      <input required type="url" value={newAd.imageUrl} onChange={e => setNewAd({...newAd, imageUrl: e.target.value})} className={`w-full border rounded-lg p-2.5 dark:bg-[#101D33] dark:border-white/10 dark:text-white focus:outline-brand-500 ${newAd.imageUrl ? 'mb-2' : ''}`} placeholder={uploadingImage ? "Uploading image..." : "https://example.com/banner.jpg"} disabled={uploadingImage} />
                      {newAd.imageUrl && (
                        <div className="relative w-full h-32 bg-slate-100 dark:bg-[#0B1426] rounded-lg border border-slate-200 dark:border-white/10 overflow-hidden group flex items-center justify-center">
                          <img src={newAd.imageUrl} alt="Ad Preview" className="w-full h-full object-contain" onError={(e) => e.target.style.display = 'none'} onLoad={(e) => e.target.style.display = 'block'} />
                          <button type="button" onClick={() => setNewAd({...newAd, imageUrl: ''})} className="absolute top-2 right-2 bg-black/60 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 backdrop-blur-sm shadow-sm" title="Remove Image">
                            <XCircle size={16} />
                          </button>
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Target URL (On Click)</label>
                      <input required type="url" value={newAd.targetUrl} onChange={e => setNewAd({...newAd, targetUrl: e.target.value})} className="w-full border rounded-lg p-2.5 dark:bg-[#101D33] dark:border-white/10 dark:text-white focus:outline-brand-500" placeholder="https://example.com/promo" />
                    </div>
                    {newAd.sponsoredType === 'property' && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Property ID (Optional)</label>
                        <input 
                          list="property-list" 
                          type="text" 
                          value={availableProperties.find(p => p._id === newAd.propertyId)?.title || newAd.propertyId} 
                          onChange={e => {
                            const selected = availableProperties.find(p => p.title === e.target.value);
                            setNewAd({...newAd, propertyId: selected ? selected._id : e.target.value});
                          }} 
                          className="w-full border rounded-lg p-2.5 dark:bg-[#101D33] dark:border-white/10 dark:text-white focus:outline-brand-500" 
                          placeholder="Type to search property name or paste ID..." 
                        />
                        <datalist id="property-list">
                          {availableProperties.map(p => (
                            <option key={p._id} value={p.title} />
                          ))}
                        </datalist>
                      </div>
                    )}
                    {newAd.sponsoredType === 'project' && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Project ID (Optional)</label>
                        <input 
                          list="project-list" 
                          type="text" 
                          value={availableProjects.find(p => p._id === newAd.projectId)?.title || newAd.projectId} 
                          onChange={e => {
                            const selected = availableProjects.find(p => p.title === e.target.value);
                            setNewAd({...newAd, projectId: selected ? selected._id : e.target.value});
                          }} 
                          className="w-full border rounded-lg p-2.5 dark:bg-[#101D33] dark:border-white/10 dark:text-white focus:outline-brand-500" 
                          placeholder="Type to search project name or paste ID..." 
                        />
                        <datalist id="project-list">
                          {availableProjects.map(p => (
                            <option key={p._id} value={p.title} />
                          ))}
                        </datalist>
                      </div>
                    )}
                    {newAd.sponsoredType === 'builder' && (
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Builder ID (Optional)</label>
                        <input 
                          list="builder-list" 
                          type="text" 
                          value={availableBuilders.find(b => b._id === newAd.builderId)?.name || newAd.builderId} 
                          onChange={e => {
                            const selected = availableBuilders.find(b => b.name === e.target.value);
                            setNewAd({...newAd, builderId: selected ? selected._id : e.target.value});
                          }} 
                          className="w-full border rounded-lg p-2.5 dark:bg-[#101D33] dark:border-white/10 dark:text-white focus:outline-brand-500" 
                          placeholder="Type to search builder name or paste ID..." 
                        />
                        <datalist id="builder-list">
                          {availableBuilders.map(b => (
                            <option key={b._id} value={b.name} />
                          ))}
                        </datalist>
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Start Date (Optional)</label>
                        <input type="date" value={newAd.startDate} onChange={e => setNewAd({...newAd, startDate: e.target.value})} className="w-full border rounded-lg p-2.5 dark:bg-[#101D33] dark:border-white/10 dark:text-white focus:outline-brand-500" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">End Date</label>
                        <input required type="date" value={newAd.endDate} onChange={e => setNewAd({...newAd, endDate: e.target.value})} className="w-full border rounded-lg p-2.5 dark:bg-[#101D33] dark:border-white/10 dark:text-white focus:outline-brand-500" />
                      </div>
                    </div>
                    <button type="submit" className="w-full bg-green-600 text-white font-medium py-3 rounded-lg hover:bg-green-700 transition mt-6">
                      Create {newAd.sponsoredType === 'banner' ? 'Banner' : newAd.sponsoredType === 'property' ? 'Sponsored Property' : newAd.sponsoredType === 'project' ? 'Promotional Campaign' : newAd.sponsoredType === 'builder' ? 'Featured Listing' : 'Advertisement'}
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
