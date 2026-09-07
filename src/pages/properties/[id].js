import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { propertyAPI, aiAPI, leadAPI, analyticsAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { formatPrice, formatArea } from '@/utils/cn';
import toast from 'react-hot-toast';
import {
  FiMapPin, FiHeart, FiPhone, FiCheck, FiHome, FiCheckCircle, FiMap, FiX,
  FiBox, FiCompass, FiArrowLeft, FiFileText, FiDownload, FiCopy
} from 'react-icons/fi';
import { FaBed, FaBath, FaCar } from 'react-icons/fa';
import { IoDiamondOutline, IoBedOutline, IoLocationOutline, IoCarOutline } from 'react-icons/io5';
import { BsBank } from 'react-icons/bs';

import PropertyCard from '@/components/property/PropertyCard';
import PropertyMediaGallery from '@/components/property/PropertyMediaGallery';
import PropertyContactCard from '@/components/property/PropertyContactCard';
import PropertyAmenities from '@/components/property/PropertyAmenities';

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-100 dark:bg-slate-800 animate-pulse" />,
});

export default function PropertyDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();

  const [property, setProperty] = useState(null);
  const [similarProperties, setSimilarProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: "I'm interested in this property..." });
  const [formInitialized, setFormInitialized] = useState(false);
  const [sending, setSending] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeMediaTab, setActiveMediaTab] = useState('photos');
  const [downloadingBrochure, setDownloadingBrochure] = useState(false);

  useEffect(() => {
    if (id) { fetchProperty(); fetchSimilarProperties(); }
  }, [id]);

  useEffect(() => {
    if (user && !formInitialized) {
      setContactForm((prev) => ({
        ...prev,
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      }));
      setFormInitialized(true);
    }
  }, [user, formInitialized]);

  const fetchProperty = async () => {
    try {
      const { data } = await propertyAPI.getOne(id);
      setProperty(data.data);
    } catch (err) {
      toast.error('Property not found');
    } finally {
      setLoading(false);
    }
  };

  const fetchSimilarProperties = async () => {
    try {
      const { data } = await propertyAPI.getAll({ limit: 3 });
      setSimilarProperties(data.data || []);
    } catch (err) {}
  };

  const handleDownloadBrochure = async () => {
    try {
      setDownloadingBrochure(true);
      const res = await propertyAPI.getBrochure(id);
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${property.title || 'property'}-brochure.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toast.error('Brochure not available for this property');
    } finally {
      setDownloadingBrochure(false);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    if (!user) return router.push('/auth/login');
    if (!contactForm.phone || contactForm.phone.trim().length < 5) {
      toast.error('Please enter a valid phone number (min 5 digits)');
      return;
    }
    setSending(true);
    try {
      await leadAPI.create({
        property: property._id,
        seller: property.owner?._id || null,
        type: 'property_inquiry',
        name: contactForm.name,
        email: contactForm.email,
        phone: contactForm.phone,
        message: contactForm.message,
        contactMethod: 'in_app',
      });
      toast.success('Message sent successfully!');
      setContactForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  if (loading) return (
    <div className="max-w-[1024px] mx-auto px-4 md:px-8 py-12">
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
        <div className="h-[450px] bg-slate-200 dark:bg-slate-700 rounded-2xl" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4"><div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-xl" /></div>
          <div className="h-96 bg-slate-200 dark:bg-slate-700 rounded-xl" />
        </div>
      </div>
    </div>
  );

  if (!property) return <div className="text-center py-32"><h2 className="text-xl font-bold text-slate-500 dark:text-slate-400">Property not found</h2></div>;

  const isLand = property.propertyType === 'land' || property.propertyType === 'plot';
  const mapCenter = property.location?.coordinates
    ? { lng: property.location.coordinates[0], lat: property.location.coordinates[1] }
    : { lat: 17.3850, lng: 78.4867 };

  return (
    <>
      <Head>
        <title>{`${property.title} · Reality Snap`}</title>
      </Head>

      <div className="bg-white dark:bg-slate-950 min-h-screen pb-20">
        <div className="w-full px-6 pt-8">
          {/* Header */}
          <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <button onClick={() => router.back()} className="flex items-center gap-2 text-sm font-bold text-[#1D293D] hover:text-[#0E9B00] transition-colors mb-4">
                <FiArrowLeft size={16} /> Back
              </button>
              <h1 className="text-3xl font-bold text-[#1D293D] flex items-center gap-2">
                {property.title}
                {property.isVerified && <FiCheckCircle className="text-[#0E9B00] shrink-0" size={24} title="Verified Property" />}
              </h1>
            </div>
          </div>

          {/* Media Gallery */}
          <PropertyMediaGallery
            property={property}
            activeImageIndex={activeImageIndex}
            setActiveImageIndex={setActiveImageIndex}
            activeMediaTab={activeMediaTab}
            setActiveMediaTab={setActiveMediaTab}
          />

          {/* Main 2-Column Layout */}
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-8">
              {/* Description & Quick Specs */}
              <div className="bg-white dark:bg-slate-900 rounded-[20px] p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-slate-800/50">
                <h2 className="text-xl font-bold text-[#1D293D] mb-4">Description</h2>
                {property.description && <p className="text-sm text-[#626A78] leading-relaxed mb-6">{property.description}</p>}

                {(property.features?.bedrooms || property.features?.bathrooms || property.features?.areaSqFt || property.features?.facing) && (
                  <div className="flex items-stretch overflow-x-auto scrollbar-hide border-t border-slate-200 dark:border-slate-700 pt-5 pb-2 -mb-2 divide-x divide-slate-200 dark:divide-slate-700">
                    {property.features?.bedrooms && (
                      <div className="flex-1 flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 shrink-0 first:pl-0">
                        <FaBed size={18} className="text-[#1D293D] dark:text-slate-300 shrink-0" />
                        <span className="font-extrabold text-[#1D293D] dark:text-white text-[14px] sm:text-[15px] whitespace-nowrap">{property.features.bedrooms}</span>
                      </div>
                    )}
                    {property.features?.bathrooms && (
                      <div className="flex-1 flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 shrink-0">
                        <FaBath size={18} className="text-[#1D293D] dark:text-slate-300 shrink-0" />
                        <span className="font-extrabold text-[#1D293D] dark:text-white text-[14px] sm:text-[15px] whitespace-nowrap">{property.features.bathrooms}</span>
                      </div>
                    )}
                    {property.features?.areaSqFt && (
                      <div className="flex-1 flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 shrink-0">
                        <FiBox size={18} className="text-[#1D293D] dark:text-slate-300 shrink-0" />
                        <span className="font-extrabold text-[#1D293D] dark:text-white text-[14px] sm:text-[15px] whitespace-nowrap">{formatArea(property.features.areaSqFt, property.sizeUnit || 'Sq.ft')}</span>
                      </div>
                    )}
                    {property.features?.facing && (
                      <div className="flex-1 flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 shrink-0 last:pr-0">
                        <FiCompass size={18} className="text-[#1D293D] dark:text-slate-300 shrink-0" />
                        <span className="font-extrabold text-[#1D293D] dark:text-white text-[14px] sm:text-[15px] capitalize whitespace-nowrap">{property.features.facing.replace(/_/g, ' ')}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Price & Call CTA */}
              <div className="bg-[#F6FCF6] dark:bg-[#0E9B00]/10 rounded-[20px] px-6 py-5 flex items-center justify-between shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-[#0E9B00]/10">
                <div>
                  <p className="text-[11px] font-bold text-[#626A78] dark:text-slate-400 mb-0.5">Price:</p>
                  <p className="text-[22px] font-extrabold text-[#1D293D] dark:text-white leading-tight">{formatPrice(property.price)}</p>
                </div>
                {user?.role !== 'vendor' && user?.role !== 'admin' && (
                  property.owner?.phone ? (
                    <a href={`tel:${property.owner.phone}`} className="px-8 py-3.5 bg-[#0E9B00] text-white font-bold text-sm rounded-full shadow-[0_4px_14px_rgba(14,155,0,0.25)] hover:bg-[#0c8a00] transition-colors inline-block">
                      Call Owner
                    </a>
                  ) : (
                    <button disabled className="px-8 py-3.5 bg-[#0E9B00] opacity-50 text-white font-bold text-sm rounded-full cursor-not-allowed">
                      Call Owner
                    </button>
                  )
                )}
              </div>

              {/* Specifications Table */}
              <div className="py-2">
                <h3 className="text-[22px] font-bold text-[#1D293D] dark:text-white mb-4">Specifications</h3>
                <div>
                  {[
                    { label: 'Bedrooms', value: property.features?.bedrooms ? `${property.features.bedrooms} BHK` : null },
                    { label: 'Bathrooms', value: property.features?.bathrooms },
                    { label: 'Balconies', value: property.features?.balconies },
                    { label: 'Built-up Area', value: property.features?.areaSqFt ? `${property.features.areaSqFt?.toLocaleString('en-IN')} Sq.ft` : null },
                    { label: 'Floor', value: property.features?.floor },
                    { label: 'Total Floors', value: property.features?.totalFloors },
                    { label: 'Facing', value: property.features?.facing?.replace(/_/g, ' ') },
                    { label: 'Car Parking', value: property.features?.parking != null ? `${property.features.parking} Covered` : null },
                    { label: 'Furnishing', value: property.features?.furnishing?.replace(/_/g, ' ') },
                    { label: 'Property Age', value: property.features?.age?.replace(/_/g, ' ') },
                    { label: 'Possession Status', value: property.features?.possessionStatus?.replace(/_/g, ' ') },
                    { label: 'Property Type', value: property.propertyType },
                    { label: 'Listed By', value: property.owner?.role },
                    { label: 'RERA ID', value: property.reraNumber },
                  ].filter(({ value }) => value != null).map(({ label, value }) => (
                    <div key={label} className="flex items-center py-4 border-b border-slate-200 dark:border-slate-700">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">{label}</span>
                      <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white capitalize">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Location Section */}
              <div className="pt-4">
                <h3 className="text-[15px] font-extrabold text-[#1D293D] mb-4">Location:</h3>
                {property.address && (
                  <p className="text-sm text-[#626A78] leading-relaxed mb-6">
                    {[property.address.street, property.address.locality, property.address.city, property.address.state, property.address.pincode].filter(Boolean).join(', ')}
                  </p>
                )}
                <div className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden shadow-sm border border-slate-100 dark:border-slate-800/50 p-2 relative">
                  <div className="h-64 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 relative z-0 pointer-events-none">
                    <PropertyMap properties={[{ ...property, coords: mapCenter }]} center={mapCenter} zoom={16} interactive={false} />
                  </div>
                  <div className="mt-4">
                    <button onClick={() => setShowMapModal(true)} className="w-full py-3.5 bg-[#0E9B00] text-white font-bold text-sm rounded-xl shadow-[0_4px_14px_rgba(14,155,0,0.25)] hover:bg-[#0c8a00] transition-colors flex items-center justify-center gap-2">
                      <FiMap /> Open full map
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column (Sidebar) */}
            <div className="space-y-6 sticky top-24 self-start">
              {user?.role !== 'vendor' && user?.role !== 'admin' && (
                <PropertyContactCard
                  property={property}
                  contactForm={contactForm}
                  setContactForm={setContactForm}
                  onSubmit={handleContactSubmit}
                  sending={sending}
                />
              )}
              {!isLand && <PropertyAmenities amenities={property.amenities} />}

              {/* Download Brochure Button */}
              <button
                onClick={handleDownloadBrochure}
                disabled={downloadingBrochure}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-white dark:bg-slate-900 border-2 border-[#0E9B00] text-[#0E9B00] font-bold text-sm rounded-xl hover:bg-[#ECFCE6] transition-colors disabled:opacity-60"
              >
                {downloadingBrochure ? (
                  <><span className="w-4 h-4 border-2 border-[#0E9B00]/30 border-t-[#0E9B00] rounded-full animate-spin" /> Downloading...</>
                ) : (
                  <><FiDownload size={16} /> Download Brochure</>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full Screen Map Modal */}
      {showMapModal && (
        <div className="fixed inset-0 z-[500] flex items-center justify-center bg-slate-900/80 p-4 sm:p-8 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 w-full h-full max-w-6xl rounded-2xl overflow-hidden shadow-2xl relative flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-slate-800/50">
              <h3 className="font-bold text-lg">Location Map</h3>
              <button onClick={() => setShowMapModal(false)} className="p-2 hover:bg-slate-100 dark:bg-slate-800 rounded-full transition-colors">
                <FiX size={24} />
              </button>
            </div>
            <div className="flex-1 relative z-0">
              <PropertyMap properties={[{ ...property, coords: mapCenter }]} center={mapCenter} zoom={16} interactive={true} />
            </div>
          </div>
        </div>
      )}

      {/* Similar Properties */}
      {similarProperties.length > 0 && (
        <section className="bg-white dark:bg-slate-900 py-20 border-t border-slate-100 dark:border-slate-800/50">
          <div className="pl-6 pr-6">
            <h2 className="text-3xl font-bold text-[#344186] text-center mb-12">You might be interested in</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {similarProperties.map((prop) => (
                <PropertyCard key={prop._id} property={{ ...prop, area: prop.area ?? prop.size, approvalLabel: prop.isVerified ? 'RERA' : undefined }} cta="View Property Details" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
