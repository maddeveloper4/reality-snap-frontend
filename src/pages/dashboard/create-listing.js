import { ArrowLeft, ArrowRight, Upload, X, Lock, MapPin, Command, Star, CheckCircle, Shield, Zap, Check, UploadCloud, FileText, ExternalLink, Trash2, Copy } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI, uploadAPI, paymentAPI } from '@/services/api';
import { Country, State, City } from 'country-state-city';
import toast from 'react-hot-toast';
import { createPropertySchema } from '@/validation/property.schema';
import { validatePayload } from '@/validation/validate';

import { HighlightLocationIcon, HighlightLayoutIcon, HighlightLuxuryIcon, HighlightCheckIcon, HighlightShieldIcon, HighlightZapIcon } from '@/components/property/HighlightIcons';
import CompletionIndicator from '@/components/common/CompletionIndicator';
import ImageTermsModal from '@/components/common/ImageTermsModal';

import { formatPrice } from '@/utils/cn';
import { HYDERABAD_LOCALITIES, CITY, STATE, reverseGeocode } from '@/utils/locations';
import { formatS3DocUrl, getImageUrl, normalizeToS3Url, SUB_TYPES_BY_PROPERTY_TYPE, resolvePropertyTypes } from '@/utils/media';

const steps = ['Property Type', 'Details', 'Location', 'Media', 'Pricing', 'Review'];
const amenitiesList = ['Gym', 'Swimming Pool', 'Parking', 'Security', 'Power Backup', 'Lift', 'Garden', 'Club House', 'Children Play Area', 'Sports Facility', 'Rain Water Harvesting', 'Fire Safety', 'Intercom', 'Gas Pipeline', 'Visitor Parking', 'Jogging Track'];

const MapPolygonDrawer = dynamic(() => import('@/components/map/MapPolygonDrawer'), {
  ssr: false,
  loading: () => <div className="w-full h-[400px] bg-slate-100 dark:bg-[#14223A] animate-pulse rounded-xl flex items-center justify-center">Loading map...</div>
});

export default function CreateListingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [mediaUploadError, setMediaUploadError] = useState('');
  const [docUploadError, setDocUploadError] = useState('');

  // Quota state
  const [quota, setQuota] = useState({ loaded: false, limit: 2, current: 0, plan: 'free' });
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const { id } = router.query;
  const [isDraft, setIsDraft] = useState(false);
  const [hydrating, setHydrating] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (!user) return;
    if (user.role === 'admin') {
      setQuota({ loaded: true, limit: Infinity, current: 0, plan: 'admin' });
      return;
    }
    const fetchQuota = async () => {
      try {
        const [subRes, listRes] = await Promise.all([
          paymentAPI.getMySubscription().catch(() => null),
          propertyAPI.getMyListings().catch(() => null)
        ]);

        const plan = subRes?.data?.data?.plan || 'free';
        const limits = { free: 2, silver: 10, gold: 50, platinum: Infinity };
        const limit = limits[plan] || 2;
        const current = listRes?.data?.results || listRes?.data?.data?.length || 0;

        setQuota({ loaded: true, limit, current, plan });
      } catch (err) {
        setQuota({ loaded: true, limit: 2, current: 0, plan: 'free' });
      }
    };
    fetchQuota();
  }, [user]);

  // Vendors manage service listings via the vendor flow, not property listings.
  useEffect(() => {
    if (user?.role === 'vendor') router.replace('/dashboard/vendor-listing');
  }, [user, router]);
  const [form, setForm] = useState({
    title: '', description: '', briefing: '', propertyType: '', propertySubType: '',
    listingType: '', price: '', size: '', sizeUnit: '', bedrooms: '', bathrooms: '',
    balconies: '', floor: '', totalFloors: '', facing: '', age: '', possessionStatus: '',
    furnishing: '', parking: { covered: 0, open: 0 }, amenities: [], highlights: [],
    address: { street: '', locality: '', city: 'Hyderabad', state: 'Telangana', country: 'India', pincode: '', landmark: '' },
    location: { coordinates: [0, 0] }, rawPolygonPoints: [], media: [], reraNumber: '', virtualTourUrl: '', ownershipDocument: '', priceSheet: '', priceSheetName: '', maintenanceFee: '', maintenancePeriod: ''
  });

  const selectedCountryCode = Country.getAllCountries().find(c => c.name.toLowerCase() === form.address.country?.toLowerCase())?.isoCode;
  const selectedStateCode = selectedCountryCode ? State.getStatesOfCountry(selectedCountryCode).find(s => s.name.toLowerCase() === form.address.state?.toLowerCase())?.isoCode : null;

  const countriesList = Country.getAllCountries();
  const statesList = selectedCountryCode ? State.getStatesOfCountry(selectedCountryCode) : [];
  const citiesList = (selectedCountryCode && selectedStateCode) ? City.getCitiesOfState(selectedCountryCode, selectedStateCode) : [];

  useEffect(() => {
    if (authLoading || !user) return;
    if (!id) {
      setHydrating(false);
      return;
    }
    setHydrating(true);
    propertyAPI.getMyListings()
      .then(({ data }) => {
        const listings = data.results || data.data || [];
        const property = listings.find(x => x._id === id);
        if (!property) {
          toast.error('Listing not found');
          router.replace('/dashboard/listings');
          return;
        }
        setIsDraft(property.status === 'draft');
        const { propertyType: resolvedType, propertySubType: resolvedSub } = resolvePropertyTypes(property.propertyType, property.propertySubType);
        setForm(f => ({
          ...f,
          title: property.title || '',
          description: property.description || '',
          briefing: property.briefing || '',
          propertyType: resolvedType,
          propertySubType: resolvedSub,
          listingType: property.listingType === 'sell' || property.listingType === 'buy' ? 'sale' : (property.listingType || ''),
          price: property.price || '',
          deposit: property.deposit || '',
          operatingExpense: property.operatingExpense || '',
          maintenanceFee: property.maintenanceFee || '',
          maintenancePeriod: property.maintenancePeriod || '',
          priceSheet: property.priceSheetUrl || '',
          priceSheetName: property.priceSheetName || '',
          size: property.features?.areaSqFt || '',
          sizeUnit: 'sqft',
          bedrooms: property.features?.bedrooms || '',
          bathrooms: property.features?.bathrooms || '',
          balconies: property.features?.balconies || '',
          floor: property.features?.floor || property.features?.floorNumber || '',
          totalFloors: property.features?.totalFloors || '',
          facing: property.features?.facing || '',
          age: property.features?.age || '',
          possessionStatus: property.features?.possessionStatus || '',
          furnishing: property.features?.furnishing?.replace(/-/g, '_') || '',
          parking: {
            covered: property.features?.parking || 0,
            open: 0
          },
          amenities: property.amenities || [],
          highlights: property.highlights || [],
          address: {
            street: property.address?.street || property.address?.line1 || '',
            locality: property.address?.locality || '',
            country: property.address?.country || 'India',
            city: property.address?.city || CITY || '',
            state: property.address?.state || STATE || '',
            pincode: property.address?.pincode || '',
            landmark: property.address?.landmark || ''
          },
          location: property.location || { coordinates: [0, 0] },
          rawPolygonPoints: property.parcelPolygon?.coordinates?.[0]?.map(c => [c[1], c[0]]) || [],
          media: (property.media || []).map(m => ({
            ...(typeof m === 'object' ? m : {}),
            url: getImageUrl(typeof m === 'string' ? m : m?.url),
            type: (typeof m === 'object' && m?.type) ? m.type : ((typeof m === 'string' ? m : m?.url || '').match(/\.(mp4|webm)$/i) ? 'video' : 'image')
          })),
          reraNumber: property.reraNumber || '',
          virtualTourUrl: property.virtualTourUrl || '',
          ownershipDocument: formatS3DocUrl(property.ownershipDocument || '')
        }));
      })
      .catch(() => toast.error('Failed to load listing'))
      .finally(() => setHydrating(false));
  }, [id, user, authLoading, router]);

  const updateForm = (field, value) => {
    if (fieldErrors[field]) {
      setFieldErrors(prev => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setForm(prev => ({ ...prev, [parent]: { ...prev[parent], [child]: value } }));
    } else {
      setForm(prev => ({ ...prev, [field]: value }));
    }
  };

  const toggleAmenity = (amenity) => {
    const amenities = form.amenities.includes(amenity) ? form.amenities.filter((a) => a !== amenity) : [...form.amenities, amenity];
    setForm({ ...form, amenities });
  };

  const addHighlight = () => setForm({ ...form, highlights: [...(form.highlights || []), { icon: 'FiMapPin', title: '', description: '' }] });
  const updateHighlight = (index, field, value) => {
    const newHighlights = [...(form.highlights || [])];
    newHighlights[index] = { ...newHighlights[index], [field]: value };
    setForm({ ...form, highlights: newHighlights });
  };
  const removeHighlight = (index) => {
    const newHighlights = [...(form.highlights || [])];
    newHighlights.splice(index, 1);
    setForm({ ...form, highlights: newHighlights });
  };

  const getHighlightIcon = (iconName) => {
    const props = { className: "w-full h-full" };
    switch(iconName) {
      case 'FiMapPin': return <HighlightLocationIcon {...props} />;
      case 'FiCommand': return <HighlightLayoutIcon {...props} />;
      case 'FiStar': return <HighlightLuxuryIcon {...props} />;
      case 'FiCheckCircle': return <HighlightCheckIcon {...props} />;
      case 'FiShield': return <HighlightShieldIcon {...props} />;
      case 'FiZap': return <HighlightZapIcon {...props} />;
      default: return <HighlightCheckIcon {...props} />;
    }
  };

  const calculateProgress = () => {
    let totalProgress = 0;
    // We only calculate up to step 4 (the first 5 steps). The 6th step (Review) doesn't add to progress.
    for (let i = 0; i < 5; i++) {
      const status = getStepStatus(i);
      if (status === 'complete') {
        totalProgress += 20;
      } else if (status === 'partial') {
        totalProgress += 10;
      }
    }
    return totalProgress;
  };

  const getStepStatus = (index) => {
    if (index > step) return 'upcoming';

    let reqFields = [];
    let optFields = [];
    if (index === 0) {
      reqFields = [form.listingType, form.propertyType];
      optFields = [form.propertySubType];
    } else if (index === 1) {
      reqFields = [form.title, form.description];
      optFields = [form.bedrooms, form.bathrooms, form.facing, form.age, form.furnishing];
    } else if (index === 2) {
      reqFields = [form.address?.locality, form.address?.city];
      optFields = [form.address?.street, form.address?.pincode, (form.location?.coordinates?.[0] !== 0 || form.location?.coordinates?.[1] !== 0) ? true : false];
    } else if (index === 3) {
      reqFields = [form.media && form.media.length > 0 ? true : false];
      optFields = [form.virtualTourUrl];
    } else if (index === 4) {
      reqFields = [form.price, form.size];
      optFields = [form.sizeUnit, form.possessionStatus, form.maintenanceFee];
    } else if (index === 5) {
      return 'complete';
    }

    const isReqComplete = reqFields.length > 0 && reqFields.every(f => {
      if (typeof f === 'string') return f.trim().length > 0;
      if (typeof f === 'number') return f > 0;
      if (typeof f === 'boolean') return f;
      return !!f;
    });

    const isAnyFilled = [...reqFields, ...optFields].some(f => {
      if (typeof f === 'string') return f.trim().length > 0;
      if (typeof f === 'number') return f > 0;
      if (typeof f === 'boolean') return f;
      return !!f;
    });

    if (isReqComplete) return 'complete';
    if (isAnyFilled) return 'partial';
    if (index < step) return 'skipped';
    return 'upcoming';
  };

  const handleFileUpload = async (files) => {
    const validImages = [];
    const validVideos = [];
    const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    const allowedVideoTypes = ['video/mp4'];

    const MAX_IMAGE_SIZE = Number(process.env.NEXT_PUBLIC_MAX_FILE_SIZE_MB || 10) * 1024 * 1024;
    const MAX_VIDEO_SIZE = Number(process.env.NEXT_PUBLIC_MAX_VIDEO_SIZE_MB || 100) * 1024 * 1024;

    setMediaUploadError('');

    for (const file of files) {
      if (allowedImageTypes.includes(file.type)) {
        if (file.size > MAX_IMAGE_SIZE) {
          const msg = `File "${file.name}" exceeds the ${process.env.NEXT_PUBLIC_MAX_FILE_SIZE_MB || 10}MB size limit.`;
          setMediaUploadError(msg);
          toast.error(msg, { duration: 6000 });
        } else {
          validImages.push(file);
        }
      }
      else if (allowedVideoTypes.includes(file.type)) {
        if (file.size > MAX_VIDEO_SIZE) {
          const msg = `Video "${file.name}" exceeds the ${process.env.NEXT_PUBLIC_MAX_VIDEO_SIZE_MB || 100}MB size limit.`;
          setMediaUploadError(msg);
          toast.error(msg, { duration: 6000 });
        } else {
          validVideos.push(file);
        }
      }
      else {
        const msg = `File "${file.name}" has an unsupported format (${file.type || 'unknown'}). JPG, PNG, WEBP, PDF, and MP4 are accepted.`;
        setMediaUploadError(msg);
        toast.error(msg, { duration: 6000 });
      }
    }

    if (validImages.length === 0 && validVideos.length === 0) return;

    setIsUploading(true);
    setUploadProgress(0);

    const totalNewMedia = validImages.length + validVideos.length;
    if (form.media.length + totalNewMedia > 20) {
      const msg = 'Maximum 20 media items allowed per property.';
      setMediaUploadError(msg);
      toast.error(msg);
      setIsUploading(false);
      return;
    }

    if (validImages.length > 0) {
      const toastId = toast.loading(`Uploading ${validImages.length} file(s)...`);
      try {
        const BATCH_SIZE = 3;
        const allUploadedUrls = [];
        for (let i = 0; i < validImages.length; i += BATCH_SIZE) {
          const batch = validImages.slice(i, i + BATCH_SIZE);
          const formData = new FormData();
          batch.forEach(f => formData.append('images', f));
          const res = await uploadAPI.propertyImages(formData, {
            onUploadProgress: (progressEvent) => {
              const currentChunkLoaded = progressEvent.loaded / (progressEvent.total || 1);
              const overallPercent = Math.round(((i + currentChunkLoaded * batch.length) / validImages.length) * 100);
              setUploadProgress(Math.min(100, overallPercent));
            }
          });
          const urls = (res.data?.data || []).map(d => {
            const uploadedUrl = getImageUrl(d.url);
            const isPdf = uploadedUrl.match(/\.pdf$/i) || d.mimetype === 'application/pdf';
            return {
              url: uploadedUrl,
              caption: d.originalname || '',
              isPrimary: false,
              type: isPdf ? 'document' : 'image'
            };
          });
          allUploadedUrls.push(...urls);
        }
        setForm(f => ({ ...f, media: [...f.media, ...allUploadedUrls] }));
        setMediaUploadError('');
        toast.success('Files uploaded successfully', { id: toastId });
      } catch (err) {
        const errorMsg = err.response?.status === 413 
          ? 'Upload exceeds server limit. Please upload files in smaller sizes or batches.' 
          : err.response?.data?.message || err.message || 'Failed to upload files';
        setMediaUploadError(errorMsg);
        toast.error(errorMsg, { id: toastId, duration: 8000 });
      }
    }

    if (validVideos.length > 0) {
      setUploadProgress(0); // Reset for videos
      const toastId = toast.loading('Uploading video...');
      try {
        const uploadedUrls = [];
        for (const videoFile of validVideos) {
          const url = await uploadAPI.uploadVideo(videoFile, (progressEvent) => {
            if (progressEvent.total) {
              const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
              setUploadProgress(percentCompleted);
            }
          });
          if (url) uploadedUrls.push({ url: getImageUrl(url), caption: '', isPrimary: false, type: 'video' });
        }
        setForm(f => ({ ...f, media: [...f.media, ...uploadedUrls] }));
        setMediaUploadError('');
        toast.success('Videos uploaded successfully', { id: toastId });
      } catch (err) {
        const errorMsg = err.response?.status === 413
          ? 'Video exceeds server limit (100MB).'
          : err.response?.data?.message || err.message || 'Failed to upload videos';
        setMediaUploadError(errorMsg);
        toast.error(errorMsg, { id: toastId, duration: 8000 });
      }
    }

    setIsUploading(false);
  };

  const handleDocumentUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const toastId = toast.loading('Uploading ownership document...');
    setDocUploadError('');
    try {
      const formData = new FormData();
      formData.append('documents', file);
      const res = await uploadAPI.documents(formData);
      const docUrl = res.data?.url || res.data?.urls?.[0] || res.data?.data?.[0]?.url || res.data?.data?.url;
      if (docUrl) {
        const fullS3Url = formatS3DocUrl(docUrl);
        updateForm('ownershipDocument', fullS3Url);
        setDocUploadError('');
        toast.success('Ownership document uploaded to S3 successfully!', { id: toastId });
      } else {
        throw new Error('Upload completed but no document URL was returned');
      }
    } catch (err) {
      const errMsg = err.response?.status === 413
        ? 'Document exceeds file size limit (25MB).'
        : err.response?.data?.message || err.message || 'Failed to upload document';
      setDocUploadError(errMsg);
      toast.error(errMsg, { id: toastId, duration: 8000 });
    } finally {
      e.target.value = '';
    }
  };

  const buildPayload = () => {
    let parcelPolygon = undefined;
    if (form.rawPolygonPoints && form.rawPolygonPoints.length >= 3) {
      const ring = form.rawPolygonPoints.map(p => [p[1], p[0]]);
      if (ring[0][0] !== ring[ring.length - 1][0] || ring[0][1] !== ring[ring.length - 1][1]) {
        ring.push([...ring[0]]);
      }
      parcelPolygon = { type: 'Polygon', coordinates: [ring] };
    }
    const normalizedListingType = form.listingType === 'sell' || form.listingType === 'buy' ? 'sale' : (form.listingType || undefined);

    return {
      title: form.title || undefined,
      description: form.description || undefined,
      briefing: form.briefing || undefined,
      propertyType: form.propertyType || 'residential',
      propertySubType: form.propertySubType || undefined,
      listingType: normalizedListingType,
      price: form.price && Number(form.price) > 0 ? Number(form.price) : undefined,
      deposit: Number(form.deposit) || undefined,
      operatingExpense: Number(form.operatingExpense) || undefined,
      maintenanceFee: Number(form.maintenanceFee) || undefined,
      maintenancePeriod: form.maintenancePeriod || undefined,
      priceSheetUrl: (() => {
        let ps = form.priceSheet;
        if (Array.isArray(ps) && ps.length > 0) {
          ps = ps[0]?.url || ps[0];
        } else if (ps && typeof ps === 'object' && ps.url) {
          ps = ps.url;
        }
        return (typeof ps === 'string' && ps.trim()) ? normalizeToS3Url(ps.trim()) : '';
      })(),
      priceSheetName: form.priceSheet ? (form.priceSheetName || '') : '',
      address: {
        line1: form.address.street?.trim() || undefined,
        street: form.address.street?.trim() || undefined,
        landmark: form.address.landmark?.trim() || undefined,
        locality: form.address.locality?.trim() || form.address.city?.trim() || undefined,
        city: form.address.city?.trim() || 'Hyderabad',
        state: form.address.state?.trim() || 'Telangana',
        pincode: form.address.pincode?.trim() || undefined,
        country: form.address.country?.trim() || 'India'
      },
      location: form.location,
      parcelPolygon,
      media: (form.media || []).map((m, idx) => ({
        url: normalizeToS3Url(typeof m === 'string' ? m : m?.url),
        caption: m?.caption || '',
        isPrimary: idx === 0,
        type: m?.type || ((typeof m === 'string' ? m : m?.url || '').match(/\.(mp4|webm)$/i) ? 'video' : 'image')
      })),
      ownershipDocument: form.ownershipDocument ? normalizeToS3Url(form.ownershipDocument) : undefined,
      virtualTourUrl: form.virtualTourUrl || undefined,
      amenities: form.amenities,
      highlights: form.highlights,
      reraNumber: form.reraNumber || undefined,
      features: {
        bedrooms: Number(form.bedrooms) || 0,
        bathrooms: Number(form.bathrooms) || 0,
        balconies: Number(form.balconies) || 0,
        floor: Number(form.floor) || undefined,
        floorNumber: Number(form.floor) || undefined,
        totalFloors: form.totalFloors ? Number(form.totalFloors) : undefined,
        areaSqFt: form.size && Number(form.size) > 0 ? Number(form.size) : 0,
        furnishing: form.furnishing ? form.furnishing.replace(/_/g, '-') : undefined,
        parking: (Number(form.parking.covered) || 0) + (Number(form.parking.open) || 0),
        facing: form.facing || undefined,
        age: form.age || undefined,
        possessionStatus: form.possessionStatus || undefined,
      }
    };
  };

  const handleSaveDraft = async () => {
    if (!form.title || form.title.length < 5) {
      toast.error('Title must be at least 5 characters to save draft');
      setStep(1); // Usually title is on Details step (index 1)
      return;
    }
    setLoading(true);
    try {
      const payload = buildPayload();
      if (id && isDraft) {
        await propertyAPI.updateDraft(id, payload);
        toast.success('Draft updated successfully!');
      } else if (id && !isDraft) {
        await propertyAPI.update(id, payload);
        toast.success('Listing updated successfully!');
      } else {
        await propertyAPI.saveDraft(payload);
        toast.success('Draft saved successfully!');
      }
      router.push('/dashboard/listings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save draft');
    } finally {
      setLoading(false);
    }
  };

  const validateCurrentStep = (stepIndex) => {
    const errors = {};

    if (stepIndex === 0) {
      if (!form.listingType) {
        errors.listingType = 'Please select a listing type (Sell, Rent, or Lease)';
      }
      if (!form.propertyType) {
        errors.propertyType = 'Please select a property type';
      }
    } else if (stepIndex === 1) {
      if (!form.title || form.title.trim().length < 5) {
        errors.title = 'Title must be at least 5 characters long';
      }
      if (!form.description || form.description.trim().length < 10) {
        errors.description = 'Description must be at least 10 characters long';
      }
    } else if (stepIndex === 2) {
      const trimmedLocality = form.address?.locality?.trim();
      const trimmedCity = form.address?.city?.trim();
      const trimmedState = form.address?.state?.trim();
      const trimmedCountry = form.address?.country?.trim();

      if (!trimmedLocality && !trimmedCity) {
        errors['address.locality'] = 'Locality / Area is required (e.g. Kukatpally, Gachibowli)';
      }
      if (!trimmedCity) {
        errors['address.city'] = 'City is required';
      }
      if (!trimmedState) {
        errors['address.state'] = 'State is required';
      }
      if (!trimmedCountry) {
        errors['address.country'] = 'Country is required';
      }
    } else if (stepIndex === 3) {
      if (isUploading) {
        errors.media = 'Please wait for media uploads to finish before proceeding';
      }
    } else if (stepIndex === 4) {
      if (!form.price || Number(form.price) <= 0) {
        errors.price = 'Price must be greater than 0';
      }
      if (!form.size || Number(form.size) <= 0) {
        errors.size = 'Property area / size (in sqft) is required';
      }
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      const firstErrorMessage = Object.values(errors)[0];
      toast.error(firstErrorMessage);
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (!validateCurrentStep(step)) return;
    setStep(s => s + 1);
  };

  const handleStepClick = (targetIndex) => {
    if (targetIndex <= step) {
      setStep(targetIndex);
      return;
    }
    if (!validateCurrentStep(step)) return;
    setStep(targetIndex);
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by this browser.');
      return;
    }
    toast.loading('Detecting location...', { id: 'locate' });
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setForm(f => ({
          ...f,
          location: { type: 'Point', coordinates: [longitude, latitude] }
        }));

        toast.loading('Resolving address from coordinates...', { id: 'locate' });
        const geoAddr = await reverseGeocode(latitude, longitude);
        if (geoAddr) {
          setForm(f => ({
            ...f,
            address: {
              ...f.address,
              locality: geoAddr.locality || f.address.locality || geoAddr.city,
              city: geoAddr.city || f.address.city || 'Hyderabad',
              state: geoAddr.state || f.address.state || 'Telangana',
              country: geoAddr.country || f.address.country || 'India',
              pincode: geoAddr.pincode || f.address.pincode
            }
          }));
          setFieldErrors(prev => {
            const next = { ...prev };
            delete next['address.locality'];
            delete next['address.city'];
            delete next['address.state'];
            delete next['address.country'];
            return next;
          });
          toast.success(`Location set: ${geoAddr.locality || geoAddr.city}, ${geoAddr.city}`, { id: 'locate' });
        } else {
          toast.success('Coordinates updated on map!', { id: 'locate' });
        }
      },
      (error) => toast.error('Unable to retrieve location', { id: 'locate' }),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSubmit = async () => {
    if (!form.listingType) {
      toast.error('Listing type (Sell, Rent, or Lease) is required');
      setStep(0);
      return;
    }
    if (!form.propertyType) {
      toast.error('Property type is required');
      setStep(0);
      return;
    }
    if (!form.title || form.title.length < 5) {
      toast.error('Title must be at least 5 characters');
      setStep(1);
      return;
    }
    if (!form.description || form.description.length < 10) {
      toast.error('Description must be at least 10 characters');
      setStep(1);
      return;
    }
    const resolvedLocality = form.address?.locality?.trim() || form.address?.city?.trim();
    if (!resolvedLocality) {
      toast.error('Locality is required');
      setFieldErrors(prev => ({ ...prev, 'address.locality': 'Locality / Area is required' }));
      setStep(2);
      return;
    }
    if (!form.price || Number(form.price) <= 0) {
      toast.error('Price must be greater than 0');
      setStep(4);
      return;
    }
    if (!form.size || Number(form.size) <= 0) {
      toast.error('Property area / size (in sqft) is required');
      setStep(4);
      return;
    }

    setLoading(true);
    try {
      const payload = buildPayload();
      const validation = validatePayload(createPropertySchema, payload);
      if (!validation.success) {
        if (validation.errors?.title || validation.errors?.description) setStep(1);
        else if (validation.errors?.['address.locality'] || validation.errors?.['address.city'] || validation.errors?.['address.state']) setStep(2);
        else if (validation.errors?.price || validation.errors?.['features.areaSqFt']) setStep(4);
        setLoading(false);
        return;
      }

      if (id && isDraft) {
        await propertyAPI.publishDraft(id, payload);
        toast.success('Listing published successfully!');
        router.push(`/properties/${id}`);
      } else {
        const { data } = await propertyAPI.create(payload);
        toast.success('Listing created successfully!');
        router.push(`/properties/${data.data._id}`);
      }
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.message?.toLowerCase().includes('quota')) {
        setIsUpgradeModalOpen(true);
      } else if (err.response?.data?.errors?.length > 0) {
        err.response.data.errors.forEach(e => toast.error(`${e.field}: ${e.message}`));
      } else {
        toast.error(err.response?.data?.message || 'Failed to publish listing');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6] text-sm focus:ring-2 focus:ring-brand-500 outline-none";
  const labelClass = "block text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1";
  const lockedClass = "w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-white/5 bg-slate-50 dark:bg-[#101D33] text-slate-500 dark:text-[#B4BFBA] text-sm flex items-center gap-2 cursor-not-allowed";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">

        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-4xl mx-auto">
            {/* Gatekeeper Banner */}
            {quota.loaded && quota.limit !== Infinity && quota.current >= quota.limit && (
              <div className="mb-8 p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-900/50 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h4 className="font-bold text-orange-800 dark:text-orange-300 text-lg">Listing Quota Exceeded</h4>
                  <p className="text-sm text-orange-700 dark:text-orange-400 mt-1">
                    Your {quota.plan.toUpperCase()} plan allows up to {quota.limit} active listings. You currently have {quota.current} active/pending listings. Please upgrade your plan or archive old listings to continue.
                  </p>
                </div>
                <Link href="/dashboard/subscription" className="shrink-0 px-5 py-2.5 bg-orange-600 text-white text-sm font-semibold rounded-xl hover:bg-orange-700 transition-colors shadow-sm">
                  Upgrade Plan
                </Link>
              </div>
            )}
            <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-500 dark:text-[#B4BFBA] hover:text-brand-600 mb-6"><ArrowLeft /> Back</button>
            <div className="flex items-center justify-between mb-2">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6]">Create New Listing</h1>
              <div className="scale-90 origin-right">
                <CompletionIndicator percentage={calculateProgress()} />
              </div>
            </div>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-8 overflow-x-auto">
        {steps.map((s, i) => {
          const status = getStepStatus(i);
          let colorClass = 'bg-slate-100 dark:bg-[#14223A] text-slate-500 dark:text-[#B4BFBA] border border-transparent';

          if (i === step) {
            colorClass = 'bg-brand-600 text-white border border-brand-600';
          } else if (status === 'complete') {
            colorClass = 'bg-green-100 text-green-700 border border-green-500';
          } else if (status === 'partial') {
            colorClass = 'bg-yellow-100 text-yellow-700 border border-yellow-500';
          } else if (status === 'skipped') {
            colorClass = 'bg-red-50 text-red-700 border border-red-500';
          }

          return (
          <div key={s} className="flex items-center gap-2">
            <button onClick={() => handleStepClick(i)} className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${colorClass}`}>
              {i + 1}. {s}
            </button>
            {i < steps.length - 1 && <div className="w-6 h-px bg-slate-300 dark:bg-slate-700"></div>}
          </div>
          );
        })}
      </div>

      <div className="bg-white dark:bg-[#14223A] rounded-xl border border-slate-200 dark:border-white/5 p-6">
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Listing Type <span className="text-red-500">*</span></label>
              <div className="flex gap-2">
                {[
                  { label: 'Sell', value: 'sale' },
                  { label: 'Rent', value: 'rent' },
                  { label: 'Lease', value: 'lease' },
                ].map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => updateForm('listingType', item.value)}
                    className={`px-6 py-2 rounded-lg text-sm font-medium border capitalize ${
                      form.listingType === item.value || (item.value === 'sale' && form.listingType === 'sell')
                        ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-600'
                        : 'border-slate-200 dark:border-white/5 text-slate-600 dark:text-[#B4BFBA]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={labelClass}>Property Type <span className="text-red-500">*</span></label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {['residential', 'commercial', 'land', 'plot', 'farmhouse', 'farm_land'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      const list = SUB_TYPES_BY_PROPERTY_TYPE[t] || SUB_TYPES_BY_PROPERTY_TYPE.residential;
                      const currentValid = list.some(opt => opt.value === form.propertySubType);
                      const defaultSub = currentValid ? form.propertySubType : list[0].value;
                      setForm(prev => ({
                        ...prev,
                        propertyType: t,
                        propertySubType: defaultSub,
                      }));
                    }}
                    className={`px-4 py-3 rounded-lg text-sm font-medium border capitalize ${
                      form.propertyType === t
                        ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-600'
                        : 'border-slate-200 dark:border-white/5 text-slate-600 dark:text-[#B4BFBA]'
                    }`}
                  >
                    {t.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={labelClass}>Sub Type</label>
              <select
                value={form.propertySubType}
                onChange={(e) => updateForm('propertySubType', e.target.value)}
                className={inputClass}
              >
                {(SUB_TYPES_BY_PROPERTY_TYPE[form.propertyType] || SUB_TYPES_BY_PROPERTY_TYPE.residential).map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className={labelClass}>Title <span className="text-red-500">*</span></label>
              <input value={form.title} onChange={(e) => updateForm('title', e.target.value)} required minLength={5} placeholder="e.g. Spacious 3 BHK Apartment in Jubilee Hills" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Description <span className="text-red-500">*</span></label>
              <textarea value={form.description} onChange={(e) => updateForm('description', e.target.value)} required minLength={10} rows={4} placeholder="Describe the property in detail..." className={inputClass} />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div><label className={labelClass}>Bedrooms</label><input type="number" value={form.bedrooms} onChange={(e) => updateForm('bedrooms', e.target.value)} className={inputClass} /></div>
              <div><label className={labelClass}>Bathrooms</label><input type="number" value={form.bathrooms} onChange={(e) => updateForm('bathrooms', e.target.value)} className={inputClass} /></div>
              <div><label className={labelClass}>Balconies</label><input type="number" value={form.balconies} onChange={(e) => updateForm('balconies', e.target.value)} className={inputClass} /></div>
              <div><label className={labelClass}>Floor</label><input type="number" value={form.floor} onChange={(e) => updateForm('floor', e.target.value)} className={inputClass} /></div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div><label className={labelClass}>Facing</label><select value={form.facing} onChange={(e) => updateForm('facing', e.target.value)} className={inputClass}><option value="" disabled>Select Facing</option><option value="north">North</option><option value="south">South</option><option value="east">East</option><option value="west">West</option><option value="north_east">North East</option><option value="north_west">North West</option><option value="south_east">South East</option><option value="south_west">South West</option></select></div>
              <div><label className={labelClass}>Furnishing</label><select value={form.furnishing} onChange={(e) => updateForm('furnishing', e.target.value)} className={inputClass}><option value="" disabled>Select Furnishing</option><option value="unfurnished">Unfurnished</option><option value="semi_furnished">Semi Furnished</option><option value="fully_furnished">Fully Furnished</option><option value="furnished">Furnished</option></select></div>
              <div><label className={labelClass}>Age</label><select value={form.age} onChange={(e) => updateForm('age', e.target.value)} className={inputClass}><option value="" disabled>Select Age</option><option value="under_construction">Under Construction</option><option value="less_than_1">Less than 1 year</option><option value="1_to_3">1-3 years</option><option value="3_to_5">3-5 years</option><option value="5_to_10">5-10 years</option><option value="more_than_10">10+ years</option></select></div>
            </div>
            {!(form.propertyType === 'land' || form.propertyType === 'plot') && (
            <div>
              <label className={labelClass}>Amenities</label>
              <div className="flex flex-wrap gap-2 mb-3">
                {amenitiesList.map((a) => (
                  <button key={a} type="button" onClick={() => toggleAmenity(a)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${form.amenities.includes(a) ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-600' : 'border-slate-200 dark:border-white/5 text-slate-500 dark:text-[#B4BFBA]'}`}>{a}</button>
                ))}
                {form.amenities.filter(a => !amenitiesList.includes(a)).map(a => (
                  <button key={a} type="button" onClick={() => toggleAmenity(a)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-600`}>{a} <span className="ml-1 text-[10px]">✕</span></button>
                ))}
              </div>
              <input 
                type="text" 
                placeholder="Type a custom amenity and press Enter..." 
                className={inputClass} 
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const val = e.target.value.trim();
                    if (val && !form.amenities.includes(val)) {
                      setForm({ ...form, amenities: [...form.amenities, val] });
                    }
                    e.target.value = '';
                  }
                }}
              />
            </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className={labelClass}>Property Highlights (Optional)</label>
                <button type="button" onClick={addHighlight} className="text-xs font-semibold text-brand-600 hover:text-brand-700">+ Add Highlight</button>
              </div>
              <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mb-3">Add key highlights like "Prime Location" or "Luxury Interior" to stand out.</p>

              <div className="space-y-3">
                {(form.highlights || []).map((highlight, index) => (
                  <div key={index} className="p-4 border border-slate-200 dark:border-white/5 rounded-lg space-y-3 relative">
                    <button type="button" onClick={() => removeHighlight(index)} className="absolute top-3 right-3 text-red-500 hover:text-red-600 text-xs font-medium">Remove</button>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="text-xs font-medium text-slate-700 dark:text-[#B4BFBA] mb-1 block">Icon</label>
                        <div className="flex gap-2 items-center">
                          <div className="w-10 h-10 shrink-0 flex items-center justify-center">
                            {getHighlightIcon(highlight.icon)}
                          </div>
                          <select value={highlight.icon} onChange={(e) => updateHighlight(index, 'icon', e.target.value)} className="flex-1 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6] px-3 py-2 text-sm outline-none focus:border-brand-500 min-w-0">
                            <option value="FiMapPin" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Location (Map Pin)</option>
                            <option value="FiCommand" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Layout (Command)</option>
                            <option value="FiStar" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Luxury (Star)</option>
                            <option value="FiCheckCircle" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Verified (Check)</option>
                            <option value="FiShield" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Secure (Shield)</option>
                            <option value="FiZap" className="bg-white dark:bg-[#14223A] text-slate-900 dark:text-[#F5F7F6]">Quick (Zap)</option>
                          </select>
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-xs font-medium text-slate-700 dark:text-[#B4BFBA] mb-1 block">Title</label>
                        <input value={highlight.title} onChange={(e) => updateHighlight(index, 'title', e.target.value)} placeholder="e.g. Prime Location" className="w-full rounded-lg border border-slate-200 dark:border-white/5 bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-500" />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-medium text-slate-700 dark:text-[#B4BFBA] mb-1 block">Brief Description</label>
                      <textarea value={highlight.description} onChange={(e) => updateHighlight(index, 'description', e.target.value)} rows={2} placeholder="e.g. Located in a peaceful premium neighborhood..." className="w-full rounded-lg border border-slate-200 dark:border-white/5 bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-500" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label className={labelClass}>Property Briefing (Optional)</label>
              <textarea value={form.briefing} onChange={(e) => updateForm('briefing', e.target.value)} rows={5} placeholder="Add detailed briefing or additional paragraphs here..." className={inputClass} />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelClass}>Street</label><input value={form.address.street} onChange={(e) => updateForm('address.street', e.target.value)} className={inputClass} /></div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className={labelClass}>Locality / Area <span className="text-red-500">*</span></label>
                  {form.address.city && !form.address.locality && (
                    <button
                      type="button"
                      onClick={() => updateForm('address.locality', form.address.city)}
                      className="text-xs text-brand-600 hover:text-brand-700 font-medium underline mb-1"
                    >
                      Use "{form.address.city}" as locality
                    </button>
                  )}
                </div>
                <input
                  list="hyd-localities"
                  value={form.address.locality}
                  onChange={(e) => updateForm('address.locality', e.target.value)}
                  required
                  minLength={1}
                  placeholder="e.g. Kukatpally, Gachibowli, Banjara Hills"
                  className={`${inputClass} ${fieldErrors['address.locality'] ? 'border-red-500 focus:ring-red-500 ring-1 ring-red-500' : ''}`}
                />
                <datalist id="hyd-localities">
                  {HYDERABAD_LOCALITIES.map((loc) => <option key={loc} value={loc} />)}
                </datalist>
                {fieldErrors['address.locality'] && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{fieldErrors['address.locality']}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>Country <span className="text-red-500">*</span></label>
                <input
                  list="countries-list"
                  value={form.address.country}
                  onChange={(e) => updateForm('address.country', e.target.value)}
                  required
                  placeholder="e.g. India"
                  className={`${inputClass} ${fieldErrors['address.country'] ? 'border-red-500 focus:ring-red-500 ring-1 ring-red-500' : ''}`}
                />
                <datalist id="countries-list">{countriesList.map(c => <option key={c.isoCode} value={c.name} />)}</datalist>
                {fieldErrors['address.country'] && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{fieldErrors['address.country']}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>State <span className="text-red-500">*</span></label>
                <input
                  list="states-list"
                  value={form.address.state}
                  onChange={(e) => updateForm('address.state', e.target.value)}
                  required
                  placeholder="e.g. Telangana"
                  className={`${inputClass} ${fieldErrors['address.state'] ? 'border-red-500 focus:ring-red-500 ring-1 ring-red-500' : ''}`}
                />
                <datalist id="states-list">{statesList.map(s => <option key={s.isoCode} value={s.name} />)}</datalist>
                {fieldErrors['address.state'] && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{fieldErrors['address.state']}</p>
                )}
              </div>
              <div>
                <label className={labelClass}>City <span className="text-red-500">*</span></label>
                <input
                  list="cities-list"
                  value={form.address.city}
                  onChange={(e) => updateForm('address.city', e.target.value)}
                  required
                  placeholder="e.g. Hyderabad"
                  className={`${inputClass} ${fieldErrors['address.city'] ? 'border-red-500 focus:ring-red-500 ring-1 ring-red-500' : ''}`}
                />
                <datalist id="cities-list">{citiesList.map(c => <option key={c.name} value={c.name} />)}</datalist>
                {fieldErrors['address.city'] && (
                  <p className="text-xs text-red-500 mt-1 font-medium">{fieldErrors['address.city']}</p>
                )}
              </div>
              <div><label className={labelClass}>Pincode</label><input value={form.address.pincode} onChange={(e) => updateForm('address.pincode', e.target.value)} className={inputClass} /></div>
            <div><label className={labelClass}>Landmark</label><input value={form.address.landmark} onChange={(e) => updateForm('address.landmark', e.target.value)} className={inputClass} /></div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <label className={labelClass}>Property Boundary & Location (Optional)</label>
                  <p className="text-xs text-slate-500 dark:text-[#B4BFBA]">Draw the boundary of your property on the map, or use your current location to auto-detect your area.</p>
                </div>
                <button
                  type="button"
                  onClick={handleLocateMe}
                  className="text-xs font-semibold px-3 py-1.5 bg-brand-50 text-brand-700 rounded hover:bg-brand-100 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <MapPin size={12} /> Locate Me
                </button>
              </div>
              <MapPolygonDrawer 
                initialPoints={form.rawPolygonPoints}
                onChange={(points) => updateForm('rawPolygonPoints', points)}
                onPointChange={(latlng) => {
                  setForm(f => ({...f, location: { type: 'Point', coordinates: [latlng[1], latlng[0]] }}));
                  if (!form.address.locality) {
                    reverseGeocode(latlng[0], latlng[1]).then(geo => {
                      if (geo && geo.locality) {
                        setForm(f => ({
                          ...f,
                          address: {
                            ...f.address,
                            locality: f.address.locality || geo.locality,
                            city: f.address.city || geo.city,
                            state: f.address.state || geo.state,
                            country: f.address.country || geo.country || 'India',
                            pincode: f.address.pincode || geo.pincode
                          }
                        }));
                      }
                    });
                  }
                }}
              />
            </div>
            <div><label className={labelClass}>RERA Number</label><input value={form.reraNumber} onChange={(e) => updateForm('reraNumber', e.target.value)} placeholder="Optional" className={inputClass} /></div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 text-center">
              <Upload className="mx-auto text-slate-400 mb-3" size={32} />
              <p className="text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Upload Property Media & Documents</p>
              <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mb-2">Up to 20 photos, brochures, and video shorts (up to 30 seconds)<br />JPEG, PNG, WebP, PDF (Max 10MB) • MP4 (Max 100MB)</p>

              <div className="relative inline-block mb-3">
                <button type="button" disabled={isUploading} className="px-6 py-2.5 bg-brand-50 hover:bg-brand-100 border border-brand-200 text-brand-700 font-semibold text-sm rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                  {isUploading ? 'Uploading...' : 'Choose Files'}
                </button>
                <input type="file" multiple accept="image/*,video/mp4,application/pdf" disabled={isUploading} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed" onChange={(e) => {
                  if (e.target.files?.length) {
                    handleFileUpload(Array.from(e.target.files));
                    e.target.value = '';
                  }
                }} />
              </div>

              <button 
                type="button" 
                onClick={() => setIsTermsOpen(true)}
                className="text-xs text-brand-600 hover:text-brand-700 font-semibold mb-6 underline underline-offset-2 block mx-auto"
              >
                View Image Guidelines & Terms
              </button>

              {isUploading && (
                <div className="mt-6 max-w-sm mx-auto">
                  <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-[#B4BFBA] mb-1.5">
                    <span>{uploadProgress === 100 ? 'Processing media...' : 'Uploading files...'}</span>
                    <span className="text-brand-600">{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-[#14223A] rounded-full h-2.5 overflow-hidden border border-slate-200 dark:border-white/5">
                    <div className="bg-brand-600 h-full transition-all duration-300 ease-out relative" style={{ width: `${uploadProgress}%` }}>
                      <div className="absolute inset-0 bg-white dark:bg-[#101D33] animate-pulse"></div>
                    </div>
                  </div>
                </div>
              )}

              {mediaUploadError && (
                <div className="mt-4 p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl text-xs text-red-600 dark:text-red-400 flex items-start gap-2 text-left">
                  <span className="font-bold shrink-0">Upload Error:</span>
                  <span className="flex-1">{mediaUploadError}</span>
                  <button type="button" onClick={() => setMediaUploadError('')} className="text-red-400 hover:text-red-600 shrink-0">✕</button>
                </div>
              )}
            </div>

            {/* Ownership Document Card / Dropzone */}
            {form.ownershipDocument ? (
              <div className="border border-emerald-200 dark:border-emerald-800/40 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl p-5 mt-6 flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <FileText size={24} />
                    </div>
                    <div className="min-w-0 text-left">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-slate-800 dark:text-[#F5F7F6] truncate">
                          Ownership Document
                        </p>
                        <span className="px-2 py-0.5 text-[11px] font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300 rounded-full shrink-0">
                          AWS S3 Verified
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-[#B4BFBA] truncate max-w-md mt-0.5 font-medium">
                        {form.ownershipDocument.split('/').pop()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => {
                        const s3Link = formatS3DocUrl(form.ownershipDocument);
                        navigator.clipboard.writeText(s3Link);
                        toast.success('AWS S3 link copied to clipboard!');
                      }}
                      className="px-3 py-2 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/10 hover:border-emerald-500 text-slate-700 dark:text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                      title="Copy full AWS S3 link"
                    >
                      <Copy size={13} /> Copy S3 Link
                    </button>
                    <a
                      href={formatS3DocUrl(form.ownershipDocument)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 bg-white dark:bg-[#14223A] border border-slate-200 dark:border-white/10 hover:border-emerald-500 text-slate-700 dark:text-white text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                    >
                      <ExternalLink size={14} /> View Document
                    </a>
                    <div className="relative inline-block">
                      <button
                        type="button"
                        className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
                      >
                        Replace
                      </button>
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        onChange={handleDocumentUpload}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => updateForm('ownershipDocument', '')}
                      className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors cursor-pointer"
                      title="Remove Document"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {/* Direct AWS S3 URL display */}
                <div className="pt-2.5 border-t border-emerald-100 dark:border-emerald-800/30 flex items-center gap-2 overflow-hidden">
                  <span className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider shrink-0">
                    S3 Link:
                  </span>
                  <a
                    href={formatS3DocUrl(form.ownershipDocument)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 underline font-mono truncate hover:break-all transition-colors"
                    title={formatS3DocUrl(form.ownershipDocument)}
                  >
                    {formatS3DocUrl(form.ownershipDocument)}
                  </a>
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 text-center mt-6">
                <Upload className="mx-auto text-slate-400 mb-3" size={32} />
                <p className="text-sm font-medium text-slate-700 dark:text-[#B4BFBA] mb-1">Upload Ownership Document (Optional)</p>
                <p className="text-xs text-slate-500 dark:text-[#B4BFBA] mb-4">Sale Deed, EC, or Property Tax Receipt (PDF, JPEG, PNG • Max 25MB)</p>

                <div className="relative inline-block">
                  <button type="button" className="px-6 py-2.5 bg-slate-100 dark:bg-[#14223A] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-[#B4BFBA] font-semibold text-sm rounded-lg transition-colors cursor-pointer">
                    Choose Document
                  </button>
                  <input type="file" accept="image/*,application/pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleDocumentUpload} />
                </div>
              </div>
            )}

            {docUploadError && (
              <div className="mt-3 p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 rounded-xl text-xs text-red-600 dark:text-red-400 flex items-start gap-2 text-left">
                <span className="font-bold shrink-0">Document Error:</span>
                <span className="flex-1">{docUploadError}</span>
                <button type="button" onClick={() => setDocUploadError('')} className="text-red-400 hover:text-red-600 shrink-0">✕</button>
              </div>
            )}

            <div className="mt-6">
              <label className={labelClass}>Virtual 3D Tour URL (Optional)</label>
              <input 
                type="url" 
                placeholder="Paste Matterport, Kuula, or YouTube 360 link here" 
                value={form.virtualTourUrl} 
                onChange={(e) => updateForm('virtualTourUrl', e.target.value)} 
                className={inputClass} 
              />
              <p className="text-xs text-slate-500 mt-1">Provide an external link to a 3D tour to increase buyer engagement.</p>
            </div>

            {form.media.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {form.media.map((item, i) => {
                  const itemUrl = getImageUrl(typeof item === 'string' ? item : item?.url);
                  const isVideo = item?.type === 'video' || (itemUrl && itemUrl.match(/\.(mp4|webm)$/i));
                  const isPdf = item?.type === 'document' || (itemUrl && itemUrl.match(/\.pdf$/i));
                  return (
                    <div key={i} className="relative rounded-lg overflow-hidden h-24 bg-slate-100 dark:bg-[#14223A] group">
                      {isVideo ? (
                        <video src={itemUrl} className="w-full h-full object-cover" muted />
                      ) : isPdf ? (
                        <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-red-50 dark:bg-red-950/20 text-red-600">
                          <FileText size={28} />
                          <span className="text-[10px] font-bold mt-1 truncate max-w-[90px]">{item.caption || 'PDF Document'}</span>
                        </div>
                      ) : (
                        <img
                          src={itemUrl}
                          alt=""
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            console.warn('Failed to load image thumbnail:', itemUrl);
                          }}
                        />
                      )}
                      <button onClick={() => setForm({ ...form, media: form.media.filter((_, j) => j !== i) })} className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full z-10 opacity-0 group-hover:opacity-100 transition-opacity"><X size={12} /></button>
                      {i === 0 ? (
                        <span className="absolute bottom-1 left-1 px-2 py-0.5 bg-brand-600 text-white text-[10px] font-bold rounded shadow-sm">Cover</span>
                      ) : (
                        <button type="button" onClick={() => {
                          const newMedia = [...form.media];
                          const [moved] = newMedia.splice(i, 1);
                          newMedia.unshift(moved);
                          setForm({...form, media: newMedia});
                        }} className="absolute bottom-1 left-1 px-2 py-0.5 bg-slate-900/60 hover:bg-brand-600 text-white text-[10px] rounded opacity-0 group-hover:opacity-100 transition-all shadow-sm">Make Cover</button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelClass}>{form.listingType === 'rent' || form.listingType === 'lease' ? 'Monthly Rent (INR)' : 'Price (INR)'} <span className="text-red-500">*</span></label><input type="number" min={1} value={form.price} onChange={(e) => updateForm('price', e.target.value)} required className={inputClass} /></div>
              {(form.listingType === 'rent' || form.listingType === 'lease') && (
                <>
                  <div><label className={labelClass}>Deposit (INR)</label><input type="number" min={0} value={form.deposit} onChange={(e) => updateForm('deposit', e.target.value)} className={inputClass} placeholder="Optional" /></div>
                  <div><label className={labelClass}>Maintenance Fee (INR)</label><input type="number" min={0} value={form.maintenanceFee} onChange={(e) => updateForm('maintenanceFee', e.target.value)} className={inputClass} placeholder="Optional" /></div>
                </>
              )}
              <div><label className={labelClass}>Operating Expense (INR)</label><input type="number" min={0} value={form.operatingExpense} onChange={(e) => updateForm('operatingExpense', e.target.value)} className={inputClass} placeholder="Optional" /></div>
              <div><label className={labelClass}>Size <span className="text-red-500">*</span></label><div className="flex gap-2"><input type="number" min={1} value={form.size} onChange={(e) => updateForm('size', e.target.value)} required className={inputClass} /><select value={form.sizeUnit} onChange={(e) => updateForm('sizeUnit', e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-white/5 bg-white dark:bg-[#14223A] text-sm"><option value="" disabled>Unit</option><option value="sqft">sqft</option><option value="sqm">sqm</option><option value="acres">acres</option></select></div></div>
            </div>

            <div>
              <label className={labelClass}>Price Sheet (PDF)</label>
              <div className="flex items-center gap-4 mt-1">
                <button type="button" className="px-4 py-2 bg-slate-100 dark:bg-[#14223A] hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-[#B4BFBA] font-semibold text-sm rounded-lg transition-colors cursor-pointer relative">
                  {form.priceSheet ? 'Change Price Sheet' : 'Upload Price Sheet'}
                  <input type="file" accept="application/pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    if (file.size > 10 * 1024 * 1024) { toast.error('Price sheet must be under 10MB'); return; }
                    const toastId = toast.loading('Uploading price sheet...');
                    try {
                      const formData = new FormData();
                      formData.append('file', file);
                      const res = await uploadAPI.uploadPriceSheet(formData);
                      const rawUrl = res.data?.url || res.data?.urls?.[0] || res.data?.data?.[0]?.url || res.data?.data?.url || (typeof res.data?.data === 'string' ? res.data?.data : undefined);
                      const url = rawUrl ? normalizeToS3Url(rawUrl) : '';
                      if (!url) throw new Error('No valid price sheet URL returned from upload');
                      updateForm('priceSheet', url);
                      updateForm('priceSheetName', file.name);
                      toast.success('Price sheet uploaded!', { id: toastId });
                    } catch (err) {
                      const errMsg = err.response?.status === 413 
                        ? 'Price sheet exceeds file size limit (max 10MB).' 
                        : err.response?.data?.message || err.message || 'Failed to upload price sheet';
                      toast.error(errMsg, { id: toastId, duration: 5000 });
                    }
                    e.target.value = '';
                  }} />
                </button>
                {form.priceSheet && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-[#B4BFBA]">Price Sheet:</span>
                    <a
                      href={formatS3DocUrl(form.priceSheet)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-green-600 hover:text-green-700 font-medium flex items-center gap-1 underline underline-offset-2"
                    >
                      <CheckCircle size={15} /> {form.priceSheetName || 'View Price Sheet'}
                    </a>
                    <button type="button" onClick={() => { updateForm('priceSheet', ''); updateForm('priceSheetName', ''); }} className="text-xs text-red-500 hover:underline">Remove</button>
                  </div>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelClass}>Maintenance Fee (INR)</label><input type="number" min={0} value={form.maintenanceFee} onChange={(e) => updateForm('maintenanceFee', e.target.value)} className={inputClass} placeholder="Optional" /></div>
              <div>
                <label className={labelClass}>Maintenance Period</label>
                <select value={form.maintenancePeriod} onChange={(e) => updateForm('maintenancePeriod', e.target.value)} className={inputClass}>
                  <option value="" disabled>Select Period</option>
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="yearly">Yearly</option>
                  <option value="one-time">One-time</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className={labelClass}>Covered Parking</label><input type="number" value={form.parking.covered} onChange={(e) => setForm({ ...form, parking: { ...form.parking, covered: e.target.value } })} className={inputClass} /></div>
              <div><label className={labelClass}>Open Parking</label><input type="number" value={form.parking.open} onChange={(e) => setForm({ ...form, parking: { ...form.parking, open: e.target.value } })} className={inputClass} /></div>
            </div>
            <div><label className={labelClass}>Possession Status</label><select value={form.possessionStatus} onChange={(e) => updateForm('possessionStatus', e.target.value)} className={inputClass}><option value="" disabled>Select Status</option><option value="ready_to_move">Ready to Move</option><option value="under_construction">Under Construction</option><option value="upcoming">Upcoming</option></select></div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h3 className="font-semibold text-slate-900 dark:text-[#F5F7F6]">Review Your Listing</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-slate-500 dark:text-[#B4BFBA]">Title:</span> <span className="font-medium text-slate-900 dark:text-[#F5F7F6]">{form.title}</span></div>
              <div><span className="text-slate-500 dark:text-[#B4BFBA]">Type:</span> <span className="font-medium capitalize">{form.propertyType} - {form.propertySubType}</span></div>
              <div><span className="text-slate-500 dark:text-[#B4BFBA]">Price:</span> <span className="font-medium">{formatPrice(Number(form.price))}</span></div>
              <div><span className="text-slate-500 dark:text-[#B4BFBA]">Size:</span> <span className="font-medium">{form.size} {form.sizeUnit}</span></div>
              <div><span className="text-slate-500 dark:text-[#B4BFBA]">Location:</span> <span className="font-medium">{form.address.locality}, {form.address.city}</span></div>
              <div><span className="text-slate-500 dark:text-[#B4BFBA]">Bedrooms:</span> <span className="font-medium">{form.bedrooms} BHK</span></div>
              <div>
                <span className="text-slate-500 dark:text-[#B4BFBA]">Media:</span>{' '}
                <span className="font-medium">
                  {form.media.filter(m => m.type !== 'video' && !m.url.match(/\.(mp4|webm)$/i)).length} images, {form.media.filter(m => m.type === 'video' || m.url.match(/\.(mp4|webm)$/i)).length} videos
                </span>
              </div>
              <div><span className="text-slate-500 dark:text-[#B4BFBA]">Amenities:</span> <span className="font-medium">{form.amenities.length} selected</span></div>
              {form.priceSheet && (
                <div>
                  <span className="text-slate-500 dark:text-[#B4BFBA]">Price Sheet:</span>{' '}
                  <a href={formatS3DocUrl(form.priceSheet)} target="_blank" rel="noopener noreferrer" className="font-medium text-brand-600 hover:underline">
                    {form.priceSheetName || 'Attached PDF'}
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t border-slate-100 dark:border-white/5">
          <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-white/5 rounded-lg text-sm font-medium text-slate-600 dark:text-[#B4BFBA] disabled:opacity-50">
            <ArrowLeft size={16} /> Previous
          </button>
          <div className="flex gap-3">
            {(!id || isDraft) && (
              <button onClick={handleSaveDraft} disabled={loading} className="px-6 py-2 border border-slate-200 dark:border-white/5 text-slate-700 dark:text-[#B4BFBA] rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors">
                {loading ? 'Saving...' : (id && isDraft ? 'Update Draft' : 'Save as Draft')}
              </button>
            )}
            {step < steps.length - 1 ? (
              <button onClick={handleNextStep} className="flex items-center gap-2 px-6 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 cursor-pointer">
                Next <ArrowRight size={16} />
              </button>
            ) : (
              <button onClick={handleSubmit} disabled={loading} className="px-8 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 disabled:opacity-50 shadow-md">
                {loading ? 'Publishing...' : (id && isDraft ? 'Publish Now' : 'Publish Listing')}
              </button>
            )}
          </div>
        </div>
      </div>

            </div>
          </main>
        </div>

        {/* Upgrade Modal */}
        {isUpgradeModalOpen && (
          <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-[#14223A] rounded-3xl w-full max-w-md p-8 border border-slate-200 dark:border-white/10 shadow-2xl relative">
              <button onClick={() => setIsUpgradeModalOpen(false)} className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition-colors">
                <X size={20} />
              </button>
              <div className="w-16 h-16 bg-brand-50 dark:bg-brand-900/30 rounded-2xl flex items-center justify-center text-brand-600 mb-6 border border-brand-100 dark:border-brand-500/20">
                <Lock size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-3">Listing Quota Reached</h3>
              <p className="text-slate-600 dark:text-[#B4BFBA] mb-8 leading-relaxed">
                Your current subscription tier does not allow any more active listings. Upgrade to a premium plan to unlock more listing slots, featured placements, and premium CRM features.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setIsUpgradeModalOpen(false)} className="flex-1 py-3.5 font-semibold rounded-xl text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors dark:bg-[var(--rt-bg-page)]">
                  Cancel
                </button>
                <Link href="/dashboard/subscription" className="flex-1 py-3.5 text-center font-semibold rounded-xl bg-brand-600 text-white hover:bg-brand-700 transition-colors shadow-lg shadow-brand-500/30">
                  View Plans
                </Link>
              </div>
            </div>
          </div>
        )}

        <ImageTermsModal isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} />
      </div>
  );
}
