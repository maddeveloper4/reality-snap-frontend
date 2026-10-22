import { MapPin, Heart, Phone, Check, Home, CheckCircle, Map, X, Box, Compass, ArrowLeft, FileText, Download, Copy, Command, Star, Shield, Zap, Share2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { propertyAPI, aiAPI, leadAPI, analyticsAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { formatPrice, formatArea } from '@/utils/cn';
import toast from 'react-hot-toast';
import { formatS3DocUrl } from '@/utils/media';

import { HighlightLocationIcon, HighlightLayoutIcon, HighlightLuxuryIcon, HighlightCheckIcon, HighlightShieldIcon, HighlightZapIcon } from '@/components/property/HighlightIcons';

import PropertyCard from '@/components/property/PropertyCard';
import PropertyMediaGallery from '@/components/property/PropertyMediaGallery';
import PropertyContactCard from '@/components/property/PropertyContactCard';
import PropertyAmenities from '@/components/property/PropertyAmenities';
import PropertyQA from '@/components/property/PropertyQA';

// AI Components
import AiInvestmentScore from '@/components/ai/AiInvestmentScore';
import AiGrowthPrediction from '@/components/ai/AiGrowthPrediction';
import AiLegalRiskAnalysis from '@/components/ai/AiLegalRiskAnalysis';
import AiPropertyValuation from '@/components/ai/AiPropertyValuation';
import AiMarketTrends from '@/components/ai/AiMarketTrends';
import AiEmiCalculator from '@/components/ai/AiEmiCalculator';
import AiAffordabilityCalculator from '@/components/ai/AiAffordabilityCalculator';
import AiRecommendedProperties from '@/components/ai/AiRecommendedProperties';
import AiChatAssistant from '@/components/ai/AiChatAssistant';
import AiVastuAnalysis from '@/components/ai/AiVastuAnalysis';
import AiRentalForecast from '@/components/ai/AiRentalForecast';
import AiNegotiationInsights from '@/components/ai/AiNegotiationInsights';
import AiNeighborhoodScore from '@/components/ai/AiNeighborhoodScore';

const DescBedIcon = ({ className }) => (
  <svg className={className} width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip0_2867_20689)">
      <path d="M13.0119 20.4599C10.0137 20.4599 7.01627 20.4599 4.01806 20.4599C3.71493 20.4599 3.57479 20.5987 3.57479 20.8979C3.57479 20.9754 3.57872 21.053 3.574 21.1297C3.5677 21.2227 3.55825 21.3157 3.54093 21.4064C3.47637 21.7374 3.15907 22.0026 2.77957 21.9987C2.39849 21.9948 2.08277 21.7119 2.02529 21.3483C2.01191 21.263 2.00482 21.1754 2.00482 21.0894C2.00403 19.3281 1.99222 17.5661 2.00876 15.8049C2.0182 14.7785 2.39771 13.8855 3.12521 13.1421C3.56691 12.6909 4.09207 12.37 4.69282 12.1654C5.16522 12.0049 5.65338 11.9561 6.15098 11.9561C10.7625 11.9576 15.3739 11.9537 19.9854 11.9592C21.3365 11.9607 22.4309 12.4971 23.2419 13.5638C23.6403 14.0886 23.8781 14.6847 23.9592 15.3359C23.9867 15.5553 23.9985 15.7785 23.9993 16.0002C24.0025 17.7103 24.0017 19.4204 24.0009 21.1305C24.0009 21.3979 23.934 21.6413 23.7104 21.8181C23.4741 22.0049 23.2104 22.0537 22.9293 21.9398C22.66 21.8297 22.49 21.6274 22.4514 21.3382C22.4317 21.1925 22.4341 21.0429 22.4301 20.8956C22.4238 20.6576 22.3238 20.5142 22.1239 20.47C22.0798 20.4599 22.0333 20.4607 21.9876 20.4607C18.9965 20.4607 16.0054 20.4607 13.0135 20.4607L13.0119 20.4599Z" fill="currentColor" />
      <path d="M12.903 5C14.8477 5 16.7916 5 18.7356 5C19.3867 5 19.9954 5.14341 20.5205 5.53953C21.1961 6.04884 21.5905 6.71938 21.6236 7.56124C21.6519 8.27519 21.6393 8.9907 21.6425 9.70543C21.6448 10.1659 21.6425 10.6264 21.6425 11.0868C21.6425 11.1279 21.6401 11.1713 21.6291 11.2109C21.5952 11.3357 21.5267 11.3853 21.3976 11.3612C21.2567 11.3349 21.1205 11.2783 20.9795 11.2628C20.6481 11.2271 20.3158 11.2023 19.9828 11.1853C19.7607 11.1736 19.6922 11.1341 19.6607 10.9194C19.56 10.2388 18.9198 9.62636 18.101 9.63566C17.1877 9.64574 16.2744 9.63798 15.3618 9.63798C14.6824 9.63798 14.1021 10.0364 13.8714 10.6643C13.8383 10.7543 13.8257 10.8519 13.8084 10.9465C13.7761 11.1163 13.7123 11.1798 13.5407 11.1822C13.1809 11.186 12.8203 11.186 12.4605 11.1822C12.2951 11.1806 12.2298 11.1163 12.1999 10.9279C12.1581 10.6636 12.0542 10.4279 11.8841 10.2209C11.5763 9.84574 11.1779 9.64186 10.6866 9.63953C9.74412 9.63488 8.80167 9.63721 7.85843 9.63876C7.06636 9.63953 6.44672 10.2488 6.34594 10.9178C6.31366 11.1341 6.24831 11.1721 6.02628 11.186C5.65859 11.2101 5.2909 11.2442 4.924 11.2829C4.8114 11.2946 4.70354 11.3426 4.59174 11.3612C4.47127 11.3806 4.41537 11.3403 4.38151 11.224C4.36813 11.1783 4.36183 11.1295 4.36183 11.0814C4.36104 9.97674 4.34608 8.87209 4.36498 7.76744C4.38466 6.61163 4.92714 5.76202 5.98849 5.24806C6.40893 5.04574 6.8648 5 7.32618 5C9.18511 5 11.044 5 12.903 5Z" fill="currentColor" />
    </g>
    <defs>
      <clipPath id="clip0_2867_20689">
        <rect width="22" height="17" fill="white" transform="translate(2 5)" />
      </clipPath>
    </defs>
  </svg>
);

const DescBathIcon = ({ className }) => (
  <svg className={className} width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip0_2867_20698)">
      <path d="M3.27043 16.7617H13.111V18.5698H19.2625V16.7657H21.7064C21.8646 18.916 21.8771 20.8305 19.6716 22.2899C19.6447 22.3076 19.623 22.3319 19.5633 22.3851C19.8345 22.6104 20.1018 22.833 20.3665 23.0531C20.0092 23.3946 19.7222 23.6691 19.3932 23.9844C19.1029 23.6849 18.7889 23.3374 18.4467 23.0209C18.3462 22.9276 18.1683 22.8895 18.0224 22.8803C17.784 22.8659 17.5423 22.9046 17.302 22.9053C14.1067 22.9072 10.9115 22.9066 7.71554 22.9066C7.56251 22.9066 7.39897 22.9361 7.25777 22.8935C6.83151 22.7654 6.56092 22.9631 6.3074 23.2685C6.09132 23.5286 5.84502 23.763 5.61975 24.0008C5.31566 23.6809 5.04046 23.3919 4.73572 23.0708C4.93998 22.8902 5.19941 22.6603 5.49102 22.4015C5.29004 22.2577 5.13964 22.1579 4.99712 22.0475C3.92919 21.2246 3.35187 20.133 3.27634 18.7925C3.23891 18.1285 3.26977 17.4605 3.26977 16.7617H3.27043Z" fill="currentColor" />
      <path d="M3.27554 11.7872C3.27029 11.6683 3.26109 11.5613 3.26109 11.4542C3.26044 9.71375 3.25847 7.97393 3.26109 6.23345C3.26372 4.3209 4.59108 2.98631 6.50101 3.00011C7.14203 3.0047 7.80275 2.99157 8.41882 3.13672C9.5117 3.39483 10.2 4.15276 10.5323 5.22069C10.5967 5.42824 10.6801 5.52872 10.908 5.59046C12.194 5.93921 13.0964 7.14113 13.1128 8.48228C13.1155 8.69836 13.1128 8.91444 13.1128 9.14891H7.02578C6.73548 7.61401 7.56959 6.02985 9.31335 5.53529C9.15573 4.85027 8.48121 4.2723 7.7732 4.24734C7.23792 4.22829 6.70067 4.22632 6.16539 4.24734C5.24261 4.28346 4.50044 5.13071 4.4965 6.14676C4.48994 7.89774 4.49453 9.64938 4.49453 11.4004C4.49453 11.5199 4.49453 11.6394 4.49453 11.7866H3.27423L3.27554 11.7872Z" fill="currentColor" />
      <path d="M13.0936 15.5328C12.9648 15.5328 12.8683 15.5328 12.7718 15.5328C9.64415 15.5328 6.51589 15.5335 3.38828 15.5321C2.71508 15.5321 2.23103 15.2136 2.06092 14.6698C1.80478 13.8514 2.38472 13.0633 3.26875 13.0515C4.20926 13.039 5.14978 13.0482 6.09029 13.0482C8.29971 13.0482 10.5085 13.0482 12.7179 13.0482C12.8361 13.0482 12.9543 13.0482 13.0936 13.0482V15.5321V15.5328Z" fill="currentColor" />
      <path d="M18.0227 17.3712H14.3625C14.3565 17.2556 14.3467 17.1506 14.3467 17.0455C14.3454 15.7772 14.3454 14.5083 14.3467 13.2401C14.3473 12.3225 14.8485 11.8181 15.7621 11.8142C16.101 11.8129 16.4399 11.8057 16.7788 11.8162C17.54 11.8405 18.0372 12.3521 18.0391 13.1153C18.0431 14.4387 18.0404 15.7615 18.0391 17.0849C18.0391 17.1709 18.0299 17.2563 18.0227 17.3712Z" fill="currentColor" />
      <path d="M19.2832 15.5208V13.048C19.8782 13.048 20.4648 13.046 21.0506 13.0486C21.356 13.0499 21.668 13.025 21.9668 13.0742C22.619 13.182 23.0433 13.7159 23.0164 14.3392C22.9901 14.9507 22.5389 15.4754 21.8985 15.5089C21.0394 15.5543 20.1764 15.5201 19.2839 15.5201L19.2832 15.5208Z" fill="currentColor" />
    </g>
    <defs>
      <clipPath id="clip0_2867_20698">
        <rect width="21.0171" height="21" fill="white" transform="translate(2 3)" />
      </clipPath>
    </defs>
  </svg>
);

const DescAreaIcon = ({ className }) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip0_2867_20709)">
      <path d="M5.13476 23.4799H17.8213C20.3667 23.4799 22.4345 21.4121 22.4345 18.8667V18.0978C22.4345 17.6743 22.0891 17.3289 21.6656 17.3289C21.2422 17.3289 20.8968 17.6743 20.8968 18.0978V18.8667C20.8968 20.5621 19.5167 21.9422 17.8213 21.9422H5.13476C3.4393 21.9422 2.05924 20.5621 2.05924 18.8667V6.18017C2.05924 4.48471 3.4393 3.10465 5.13476 3.10465H5.90364C6.32713 3.10465 6.67251 2.75926 6.67251 2.33577C6.67251 1.91229 6.32712 1.56689 5.90364 1.56689H5.13476C2.58935 1.56689 0.521484 3.63476 0.521484 6.18017V18.8667C0.521484 21.4121 2.58935 23.4799 5.13476 23.4799Z" fill="currentColor" stroke="currentColor" strokeWidth="0.6" />
      <path d="M23.4788 6.21158C23.4788 5.75216 23.0653 5.3846 22.591 5.46462C22.2191 5.52538 21.9612 5.87809 21.9612 6.25749V9.98333C21.9612 10.1582 21.7522 10.2412 21.6307 10.1197L13.8826 2.37154C13.7611 2.25001 13.8485 2.04104 14.0189 2.04104H17.7447C18.1241 2.04104 18.4739 1.78317 18.5332 1.41116C18.6132 0.936909 18.2442 0.523438 17.7862 0.523438H13.9922C12.3146 0.523438 10.957 1.88097 10.957 3.55865V7.31116C10.957 7.69056 11.2149 8.04033 11.5869 8.10403C12.0612 8.18407 12.4746 7.81504 12.4746 7.35707V3.58528C12.4746 3.4104 12.6836 3.32741 12.8051 3.44894L20.5532 11.1971C20.6747 11.3186 20.5873 11.5276 20.4169 11.5276H16.6911C16.3117 11.5276 15.9619 11.7854 15.9026 12.1575C15.8226 12.6317 16.1916 13.0452 16.6496 13.0452H20.4436C22.1212 13.0452 23.4788 11.6876 23.4788 10.01L23.4788 6.21158Z" fill="currentColor" stroke="currentColor" strokeWidth="0.6" />
    </g>
    <defs>
      <clipPath id="clip0_2867_20709">
        <rect width="24" height="24" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

const DescCompassIcon = ({ className }) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip0_2867_20718)">
      <path d="M11.9994 1.06348C9.19933 1.06348 6.39621 2.1303 4.26274 4.26376C-0.00424552 8.53071 -0.00424552 15.47 4.26274 19.737C8.52972 24.004 15.4691 24.0039 19.736 19.737C24.003 15.47 24.003 8.53071 19.736 4.26376C17.6025 2.1303 14.7995 1.06348 11.9994 1.06348ZM11.9994 2.05774C14.5429 2.05774 17.0856 3.02712 19.0292 4.97063C22.9162 8.85763 22.9162 15.1431 19.0292 19.0301C15.1422 22.9171 8.85663 22.9171 4.96961 19.0301C1.08257 15.1431 1.08259 8.85763 4.96961 4.97063C6.91311 3.02712 9.45588 2.05774 11.9994 2.05774ZM17.7553 6.08918C17.7036 6.09216 17.6358 6.11441 17.5611 6.15132L10.5313 9.66231C10.2296 9.81209 9.8111 10.2307 9.66132 10.5323L6.15031 17.562C6.13937 17.5807 6.13514 17.5983 6.12694 17.6164C6.01595 17.8826 6.15381 17.9857 6.43765 17.8417L13.4752 14.3307C13.774 14.1796 14.1786 13.7673 14.3297 13.4685L17.8407 6.43871C17.9163 6.28835 17.9235 6.18179 17.8717 6.128C17.8458 6.10111 17.807 6.0862 17.7553 6.08918ZM11.9994 10.7575C12.6799 10.7575 13.2422 11.3199 13.2422 12.0004C13.2422 12.6809 12.6799 13.2432 11.9994 13.2432C11.3189 13.2432 10.7566 12.6809 10.7566 12.0004C10.7566 11.3199 11.3189 10.7575 11.9994 10.7575Z" fill="currentColor" stroke="currentColor" strokeWidth="0.3" />
    </g>
    <defs>
      <clipPath id="clip0_2867_20718">
        <rect width="24" height="24" fill="white" />
      </clipPath>
    </defs>
  </svg>
);

const PropertyMap = dynamic(() => import('@/components/map/PropertyMap'), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-slate-100 dark:bg-[#14223A] animate-pulse" />,
});

export default function PropertyDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  const { user } = useAuth();

  const [property, setProperty] = useState(null);
  const [similarProperties, setSimilarProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: "I'm interested in this property..." });
  const [sending, setSending] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [activeMediaTab, setActiveMediaTab] = useState('photos');
  const [downloadingBrochure, setDownloadingBrochure] = useState(false);
  const [brochureError, setBrochureError] = useState(false);

  useEffect(() => {
    if (id) { fetchProperty(); fetchSimilarProperties(); }
  }, [id]);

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
    } catch (err) { }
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
      setBrochureError(false);
    } catch (err) {
      toast.error('Brochure not available for this property');
      setBrochureError(true);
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

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: property.title,
          text: `Check out this property on Realto: ${property.title}`,
          url: window.location.href,
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      copyLink();
    }
  };

  const getHighlightIcon = (iconName) => {
    const props = { className: "w-full h-full" };
    switch (iconName) {
      case 'FiMapPin': return <HighlightLocationIcon {...props} />;
      case 'FiCommand': return <HighlightLayoutIcon {...props} />;
      case 'FiStar': return <HighlightLuxuryIcon {...props} />;
      case 'FiCheckCircle': return <HighlightCheckIcon {...props} />;
      case 'FiShield': return <HighlightShieldIcon {...props} />;
      case 'FiZap': return <HighlightZapIcon {...props} />;
      default: return <HighlightCheckIcon {...props} />;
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

  if (!property) return <div className="text-center py-32"><h2 className="text-xl font-bold text-slate-500 dark:text-[#B4BFBA]">Property not found</h2></div>;

  const isLand = property.propertyType === 'land' || property.propertyType === 'plot';
  const mapCenter = property.location?.coordinates
    ? { lng: property.location.coordinates[0], lat: property.location.coordinates[1] }
    : { lat: 17.3850, lng: 78.4867 };

  return (
    <>
      <Head>
        <title>{`${property.title} · Realto`}</title>
      </Head>

      <div className="bg-white dark:bg-[var(--rt-bg-page)] min-h-screen pb-20">
        <div className="w-full px-6 pt-8">
          {/* Header */}
          <div className="mb-6">
            <button onClick={() => router.back()} className="flex items-center gap-2 text-sm font-bold text-[#1D293D] dark:text-slate-200 hover:text-[#0E9B00] dark:hover:text-[#0E9B00] transition-colors mb-4">
              <ArrowLeft size={16} /> Back
            </button>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h1 className="text-[41.5px] font-bold text-[#1D293D] dark:text-[#F5F7F6] flex items-center gap-2">
                {property.title}
                {property.isVerified && (
                  <CheckCircle className="text-[#0E9B00] flex-shrink-0" size={32} fill="currentColor" stroke="white" title="Verified Property" />
                )}
              </h1>
              <div className="flex gap-3 shrink-0">
                <button onClick={handleShare} className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/10 rounded-lg text-sm font-bold text-[#1D293D] dark:text-[#F5F7F6] hover:bg-slate-50 dark:hover:bg-[#1A2C4A] transition-colors shadow-sm">
                  <Share2 size={16} /> Share
                </button>
              </div>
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
              <div className="bg-white dark:bg-[#14223A] rounded-[20px] p-6 shadow-[0_2px_10px_rgba(0,0,0,0.03)] border border-slate-100 dark:border-white/5">
                <h2 className="text-xl font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-4">Description</h2>
                {property.description && (
                  <div className="text-sm text-[#626A78] dark:text-slate-200 leading-relaxed mb-6 space-y-4">
                    {property.description.split('\n\n').map((paragraph, index) => (
                      <p key={index}>{paragraph}</p>
                    ))}
                  </div>
                )}

                {(property.features?.bedrooms || property.features?.bathrooms || property.features?.areaSqFt || property.features?.facing) && (
                  <div className="flex items-stretch overflow-x-auto scrollbar-hide border-t border-slate-200 dark:border-white/5 pt-5 pb-2 -mb-2 divide-x divide-slate-200 dark:divide-slate-700">
                    {property.features?.bedrooms && (
                      <div className="flex-1 flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 shrink-0 first:pl-0">
                        <DescBedIcon className="text-[#1D293D] dark:text-[#B4BFBA] shrink-0 w-[18px] h-[18px]" />
                        <span className="font-extrabold text-[#1D293D] dark:text-[#F5F7F6] text-[14px] sm:text-[15px] whitespace-nowrap">{property.features.bedrooms}</span>
                      </div>
                    )}
                    {property.features?.bathrooms && (
                      <div className="flex-1 flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 shrink-0">
                        <DescBathIcon className="text-[#1D293D] dark:text-[#B4BFBA] shrink-0 w-[18px] h-[18px]" />
                        <span className="font-extrabold text-[#1D293D] dark:text-[#F5F7F6] text-[14px] sm:text-[15px] whitespace-nowrap">{property.features.bathrooms}</span>
                      </div>
                    )}
                    {property.features?.areaSqFt && (
                      <div className="flex-1 flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 shrink-0">
                        <DescAreaIcon className="text-[#1D293D] dark:text-[#B4BFBA] shrink-0 w-[18px] h-[18px]" />
                        <span className="font-extrabold text-[#1D293D] dark:text-[#F5F7F6] text-[14px] sm:text-[15px] whitespace-nowrap">{formatArea(property.features.areaSqFt, property.sizeUnit || 'Sq.ft')}</span>
                      </div>
                    )}
                    {property.features?.facing && (
                      <div className="flex-1 flex items-center gap-2 sm:gap-2.5 px-3 sm:px-4 shrink-0 last:pr-0">
                        <DescCompassIcon className="text-[#1D293D] dark:text-[#B4BFBA] shrink-0 w-[18px] h-[18px]" />
                        <span className="font-extrabold text-[#1D293D] dark:text-[#F5F7F6] text-[14px] sm:text-[15px] capitalize whitespace-nowrap">{property.features.facing.replace(/_/g, ' ')}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Price & Call CTA */}
              <div className="bg-[#F6FCF6] dark:bg-[#0E9B00]/10 rounded-[20px] px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-[#0E9B00]/10">
                <div>
                  <p className="text-[11px] font-bold text-[#626A78] dark:text-slate-300 mb-0.5">Price:</p>
                  <p className="text-[22px] font-extrabold text-[#1D293D] dark:text-white leading-tight">{formatPrice(property.price)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                  {property.priceSheetUrl && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#626A78] dark:text-slate-300 uppercase tracking-wider whitespace-nowrap">
                        Price Sheet:
                      </span>
                      <a
                        href={formatS3DocUrl(property.priceSheetUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2.5 bg-white dark:bg-[#14223A] border-2 border-[#0E9B00] text-[#0E9B00] hover:bg-[#ECFCE6] dark:hover:bg-[#0E9B00]/20 font-bold text-sm rounded-full transition-colors flex items-center gap-2 shadow-sm"
                        title={property.priceSheetName || 'View Price Sheet PDF'}
                      >
                        <FileText size={16} className="shrink-0" />
                        <span className="truncate max-w-[220px]">{property.priceSheetName || 'View PDF'}</span>
                      </a>
                    </div>
                  )}
                  {user?.role !== 'vendor' && user?.role !== 'admin' && (
                    property.owner?.phone ? (
                      <a href={`tel:${property.owner.phone}`} className="px-8 py-3.5 bg-[#0E9B00] text-white font-bold text-sm rounded-full shadow-[0_4px_14px_rgba(14,155,0,0.25)] hover:bg-[#0c8a00] transition-colors inline-block text-center flex-1 sm:flex-initial">
                        Call Owner
                      </a>
                    ) : (
                      <button disabled className="px-8 py-3.5 bg-[#0E9B00] opacity-50 text-white font-bold text-sm rounded-full cursor-not-allowed flex-1 sm:flex-initial">
                        Call Owner
                      </button>
                    )
                  )}
                </div>
              </div>

              {/* Property Highlights & Briefing */}
              {(property.highlights?.length > 0 || property.briefing) && (
                <div className="pt-2">
                  {property.highlights && property.highlights.length > 0 && (
                    <div className="space-y-6">
                      {property.highlights.map((h, i) => (
                        <div key={i} className="flex items-start gap-4">
                          <div className="w-10 h-10 flex items-center justify-center shrink-0">
                            {getHighlightIcon(h.icon)}
                          </div>
                          <div className="flex-1 pt-0.5">
                            <h4 className="text-[16px] font-bold text-[#1D293D] dark:text-[#F5F7F6] mb-1.5">{h.title}</h4>
                            <p className="text-[14px] text-[#626A78] dark:text-slate-200 leading-[1.6]">{h.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {property.briefing && (
                    <>
                      {property.highlights && property.highlights.length > 0 && (
                        <hr className="border-slate-200 dark:border-white/5 my-8" />
                      )}
                      <div className="text-[14.5px] text-[#626A78] dark:text-slate-200 leading-relaxed space-y-4">
                        {property.briefing.split('\n\n').map((paragraph, index) => (
                          <p key={index}>{paragraph}</p>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Specifications Table */}
              <div className="bg-white dark:bg-[#14223A] rounded-[20px] pt-[24px] px-[20px] pb-[24px] shadow-[0_8px_24px_rgba(149,157,165,0.2)] dark:shadow-none dark:border dark:border-white/5 flex flex-col gap-[16px]">
                <h3 className="text-[22px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">Specifications</h3>
                <div className="flex flex-col">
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
                    { label: 'Price Sheet', value: property.priceSheetUrl ? (property.priceSheetName || 'Download PDF') : null, isPriceSheet: true, url: property.priceSheetUrl },
                  ].filter(({ value }) => value != null).map((item) => (
                    <div key={item.label} className="flex items-center py-4 border-b border-slate-200 dark:border-white/5">
                      <span className="flex-1 text-[14px] text-[#1D293D] dark:text-slate-300">{item.label}</span>
                      {item.isPriceSheet ? (
                        <a
                          href={formatS3DocUrl(item.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 text-[14px] font-bold text-[#0E9B00] hover:underline flex items-center gap-1.5"
                        >
                          <FileText size={15} /> {item.value}
                        </a>
                      ) : (
                        <span className="flex-1 text-[14px] font-bold text-[#1D293D] dark:text-white capitalize">{item.value}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Insights Section */}
              <div className="pt-4 space-y-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[22px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">AI Property Insights</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <AiInvestmentScore propertyId={property._id} />
                  <AiGrowthPrediction propertyId={property._id} />
                  <AiPropertyValuation property={property} />
                  <AiMarketTrends property={property} />
                  <AiRentalForecast propertyId={property._id} />
                  <AiNeighborhoodScore propertyId={property._id} />
                  <AiNegotiationInsights propertyId={property._id} />
                  <AiVastuAnalysis propertyId={property._id} />
                  <div className="md:col-span-2">
                    <AiLegalRiskAnalysis propertyId={property._id} />
                  </div>
                </div>
              </div>

              {/* Location Section */}
              <div className="pt-4">
                <h3 className="text-[15px] font-extrabold text-[#1D293D] dark:text-[#F5F7F6] mb-4">Location:</h3>
                {property.address && (
                  <p className="text-sm text-[#626A78] dark:text-[#B4BFBA] leading-relaxed mb-6">
                    {[property.address.street, property.address.locality, property.address.city, property.address.state, property.address.pincode].filter(Boolean).join(', ')}
                  </p>
                )}
                <div className="bg-white dark:bg-[#14223A] rounded-2xl overflow-hidden shadow-sm border border-slate-100 dark:border-white/5 p-2 relative">
                  <div className="h-64 rounded-xl overflow-hidden bg-slate-100 dark:bg-[#14223A] relative z-0 pointer-events-none">
                    <PropertyMap properties={[{ ...property, coords: mapCenter }]} center={mapCenter} zoom={16} interactive={false} />
                  </div>
                  <div className="mt-4">
                    <button onClick={() => setShowMapModal(true)} className="w-full py-3.5 bg-[#0E9B00] text-white font-bold text-sm rounded-xl shadow-[0_4px_14px_rgba(14,155,0,0.25)] hover:bg-[#0c8a00] transition-colors flex items-center justify-center gap-2">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M15.7511 1.5C12.0011 1.5 9.00109 4.5 9.00109 8.25C9.00109 9.45 9.37609 10.725 10.0511 12H8.25109C8.17609 12 8.02609 12 7.95109 12.075C7.87609 12.15 7.80109 12.15 7.72609 12.225L1.72609 18.225C1.50109 18.45 1.42609 18.75 1.57609 19.05C1.72609 19.35 1.95109 19.5 2.25109 19.5H7.20109L9.97609 22.275C10.1261 22.425 10.2761 22.5 10.5011 22.5H15.7511C15.8261 22.5 15.9761 22.5 16.0511 22.425C16.1261 22.35 16.2011 22.35 16.2761 22.275L22.2761 16.275C22.3511 16.2 22.4261 16.125 22.4261 16.05C22.5011 15.9 22.5011 15.675 22.4261 15.45C22.3511 15.3 22.2011 15.15 22.0511 15.075C21.9761 15 21.8261 15 21.7511 15H19.2761C20.9261 13.125 22.5011 10.725 22.5011 8.25C22.5011 4.5 19.5011 1.5 15.7511 1.5ZM15.7511 3C18.6761 3 21.0011 5.325 21.0011 8.25C21.0011 10.95 18.4511 13.8 16.9511 15.225C16.5011 15.675 16.0511 16.05 15.7511 16.275C14.9261 15.6 13.2761 14.1 12.0761 12.3C11.0261 10.8 10.5011 9.45 10.5011 8.25C10.5011 5.325 12.8261 3 15.7511 3ZM8.02609 18.225C7.87609 18.075 7.72609 18 7.50109 18H4.05109L8.55109 13.5H11.0261C12.8261 15.975 15.1511 17.775 15.3011 17.85C15.4511 17.925 15.6011 18 15.7511 18C15.9011 18 16.0511 17.925 16.2011 17.85C16.2011 17.85 16.8761 17.325 17.7761 16.5H19.9511L15.4511 21H10.8011L8.02609 18.225Z" fill="white" />
                        <path d="M15.75 11.8501C17.85 11.8501 19.5 10.2001 19.5 8.1001C19.5 6.0001 17.85 4.3501 15.75 4.3501C13.65 4.3501 12 6.0001 12 8.1001C12 10.2001 13.65 11.8501 15.75 11.8501ZM15.75 5.8501C17.025 5.8501 18 6.8251 18 8.1001C18 9.3751 17.025 10.3501 15.75 10.3501C14.475 10.3501 13.5 9.3751 13.5 8.1001C13.5 6.8251 14.475 5.8501 15.75 5.8501Z" fill="white" />
                      </svg> Open full map
                    </button>
                  </div>
                </div>
              </div>

              {/* Q&A Section */}
              <PropertyQA propertyId={property._id} questions={property.qa || []} onQuestionAdded={fetchProperty} />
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

              <AiChatAssistant propertyId={property._id} />

              {!isLand && <PropertyAmenities amenities={property.amenities} />}

              <AiEmiCalculator />
              <AiAffordabilityCalculator />

              {/* Price Sheet PDF Download Card in Sidebar */}
              {property.priceSheetUrl && (
                <div className="bg-white dark:bg-[#14223A] rounded-2xl p-4 border border-slate-200 dark:border-white/10 shadow-sm flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-[#0E9B00] flex items-center justify-center shrink-0">
                      <FileText size={20} />
                    </div>
                    <div className="truncate">
                      <h4 className="text-sm font-bold text-[#1D293D] dark:text-[#F5F7F6] truncate">
                        {property.priceSheetName || 'Price Sheet'}
                      </h4>
                      <p className="text-xs text-[#626A78] dark:text-[#B4BFBA]">Official PDF breakdown</p>
                    </div>
                  </div>
                  <a
                    href={formatS3DocUrl(property.priceSheetUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 bg-[#0E9B00] hover:bg-[#0c8a00] text-white text-xs font-bold rounded-lg shrink-0 flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <Download size={14} /> View PDF
                  </a>
                </div>
              )}

              {/* Download Brochure Button */}
              <button
                onClick={handleDownloadBrochure}
                disabled={downloadingBrochure || brochureError}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-white dark:bg-[#14223A] border-2 border-[#0E9B00] text-[#0E9B00] font-bold text-sm rounded-xl hover:bg-[#ECFCE6] transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {downloadingBrochure ? (
                  <><span className="w-4 h-4 border-2 border-[#0E9B00]/30 border-t-[#0E9B00] rounded-full animate-spin" /> Downloading...</>
                ) : (
                  <><Download size={16} /> Download Brochure</>
                )}
              </button>
              {brochureError && (
                <p className="text-red-500 text-xs mt-2 text-center font-medium">*brochure is not available for this property</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Full Screen Map Modal */}
      {showMapModal && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/80 p-4 sm:p-8 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#14223A] w-full h-full max-w-6xl rounded-2xl overflow-hidden shadow-2xl relative flex flex-col">
            <div className="flex justify-between items-center p-4 border-b border-slate-100 dark:border-white/5">
              <h3 className="font-bold text-lg">Location Map</h3>
              <button onClick={() => setShowMapModal(false)} className="p-2 hover:bg-slate-100 dark:bg-[#14223A] rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>
            <div className="flex-1 relative z-0">
              <PropertyMap properties={[{ ...property, coords: mapCenter }]} center={mapCenter} zoom={16} interactive={true} />
            </div>
          </div>
        </div>
      )}

      {/* AI Recommendations */}
      <section className="bg-slate-50 dark:bg-[#0A1324] py-12 border-t border-slate-100 dark:border-white/5">
        <div className="max-w-[1024px] mx-auto px-4 md:px-8">
          <div className="w-full md:w-1/2 mx-auto">
            <AiRecommendedProperties />
          </div>
        </div>
      </section>

      {/* Similar Properties */}
      {similarProperties.length > 0 && (
        <section className="bg-white dark:bg-[#14223A] py-20 border-t border-slate-100 dark:border-white/5">
          <div className="pl-6 pr-6">
            <h2 className="text-3xl font-bold text-[#344186] dark:text-[#F5F7F6] text-center mb-12">You might be interested in</h2>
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
