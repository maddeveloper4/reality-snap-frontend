import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI, uploadAPI } from '@/services/api';
import { HYDERABAD_LOCALITIES, CITY, STATE } from '@/utils/locations';
import toast from 'react-hot-toast';
import { FiArrowLeft, FiArrowRight, FiUpload, FiLock, FiX, FiPlay } from 'react-icons/fi';

import { formatPrice } from '@/utils/cn';

const steps = ['Property Type', 'Details', 'Location', 'Media', 'Pricing', 'Review'];
const amenitiesList = ['Gym', 'Swimming Pool', 'Parking', 'Security', 'Power Backup', 'Lift', 'Garden', 'Club House', 'Children Play Area', 'Sports Facility', 'Rain Water Harvesting', 'Fire Safety', 'Intercom', 'Gas Pipeline', 'Visitor Parking', 'Jogging Track'];

const MapPolygonDrawer = dynamic(() => import('@/components/map/MapPolygonDrawer'), {
  ssr: false,
  loading: () => <div className="w-full h-[400px] bg-slate-100 dark:bg-slate-800 animate-pulse rounded-xl flex items-center justify-center">Loading map...</div>
});

export default function EditListingPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Vendors manage service listings via the vendor flow, not property listings.
  useEffect(() => {
    if (user?.role === 'vendor') router.replace('/dashboard/vendor-listing');
  }, [user]);
  const [form, setForm] = useState({
    title: '', description: '', propertyType: 'residential', propertySubType: 'apartment',
    listingType: 'buy', price: '', size: '', sizeUnit: 'sqft', bedrooms: '', bathrooms: '',
    balconies: '', floor: '', totalFloors: '', facing: '', age: '', possessionStatus: 'ready_to_move',
    furnishing: 'semi_furnished', parking: { covered: 0, open: 0 }, amenities: [],
    address: { street: '', locality: '', city: CITY, state: STATE, pincode: '', landmark: '' },
    location: { coordinates: [0, 0] }, rawPolygonPoints: [], media: [], reraNumber: '',
  });

  useEffect(() => {
    if (router.query.id) fetchProperty(router.query.id);
  }, [router.query.id]);

  const fetchProperty = async (id) => {
    try {
      setIsFetching(true);
      const { data } = await propertyAPI.getOne(id);
      const p = data.data;
      setForm({
        title: p.title || '',
        description: p.description || '',
        propertyType: p.propertyType || 'residential',
        propertySubType: p.propertySubType || 'apartment',
        listingType: p.listingType === 'sale' ? 'buy' : p.listingType || 'buy',
        price: p.price || '',
        size: p.features?.areaSqFt || '',
        sizeUnit: 'sqft', // Assuming sqft as default for simplicity or add mapping if needed
        bedrooms: p.features?.bedrooms || '',
        bathrooms: p.features?.bathrooms || '',
        balconies: p.features?.balconies || '',
        floor: p.features?.floor || p.features?.floorNumber || '',
        totalFloors: p.features?.totalFloors || '',
        facing: p.features?.facing || '',
        age: p.features?.age || '',
        possessionStatus: p.features?.possessionStatus || 'ready_to_move',
        furnishing: (p.features?.furnishing || '').replace('-', '_') || 'semi_furnished',
        parking: { covered: p.features?.parking || 0, open: 0 }, // Simplified mapping
        amenities: p.amenities || [],
        address: {
          street: p.address?.street || p.address?.line1 || '',
          locality: p.address?.locality || '',
          city: p.address?.city || CITY,
          state: p.address?.state || STATE,
          pincode: p.address?.pincode || '',
          landmark: p.address?.landmark || ''
        },
        location: p.location || { coordinates: [0, 0] },
        rawPolygonPoints: p.parcelPolygon?.coordinates?.[0]?.map(coord => [coord[1], coord[0]]) || [],
        media: p.media || [],
        reraNumber: p.reraNumber || '',
      });
    } catch (err) {
      toast.error('Failed to load property details');
    } finally {
      setIsFetching(false);
    }
  };

  const updateForm = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setForm({ ...form, [parent]: { ...form[parent], [child]: value } });
    } else {
      setForm({ ...form, [field]: value });
    }
  };

  const toggleAmenity = (amenity) => {
    const amenities = form.amenities.includes(amenity) ? form.amenities.filter((a) => a !== amenity) : [...form.amenities, amenity];
    setForm({ ...form, amenities });
  };

  const handleFileUpload = async (files) => {
    const validImages = [];
    const validVideos = [];
    const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const allowedVideoTypes = ['video/mp4'];

    const MAX_IMAGE_SIZE = Number(process.env.NEXT_PUBLIC_MAX_FILE_SIZE_MB || 10) * 1024 * 1024;
    const MAX_VIDEO_SIZE = Number(process.env.NEXT_PUBLIC_MAX_VIDEO_SIZE_MB || 100) * 1024 * 1024;

    for (const file of files) {
      if (allowedImageTypes.includes(file.type)) {
        if (file.size > MAX_IMAGE_SIZE) {
          toast.error(`Image ${file.name} exceeds the ${process.env.NEXT_PUBLIC_MAX_FILE_SIZE_MB || 10}MB limit.`);
        } else {
          validImages.push(file);
        }
      }
      else if (allowedVideoTypes.includes(file.type)) {
        if (file.size > MAX_VIDEO_SIZE) {
          toast.error(`Video ${file.name} exceeds the ${process.env.NEXT_PUBLIC_MAX_VIDEO_SIZE_MB || 100}MB limit.`);
        } else {
          validVideos.push(file);
        }
      }
      else toast.error(`File ${file.name} has an unsupported format and was skipped.`);
    }

    setIsUploading(true);
    setUploadProgress(0);

    if (validImages.length > 0) {
      const toastId = toast.loading('Uploading images...');
      try {
        const formData = new FormData();
        validImages.forEach(f => formData.append('images', f));
        const res = await uploadAPI.propertyImages(formData, {
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
          }
        });
        const uploadedUrls = res.data.data.map(d => ({ url: d.url, caption: '', isPrimary: false, type: 'image' }));
        setForm(f => ({ ...f, media: [...f.media, ...uploadedUrls] }));
        toast.success('Images uploaded successfully', { id: toastId });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to upload images', { id: toastId });
      }
    }

    if (validVideos.length > 0) {
      setUploadProgress(0); // Reset for videos
      const toastId = toast.loading('Uploading videos...');
      try {
        const formData = new FormData();
        validVideos.forEach(f => formData.append('videos', f));
        const res = await uploadAPI.propertyVideos(formData, {
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(percentCompleted);
          }
        });
        const uploadedUrls = res.data.data.map(d => ({ url: d.url, caption: '', isPrimary: false, type: 'video' }));
        setForm(f => ({ ...f, media: [...f.media, ...uploadedUrls] }));
        toast.success('Videos uploaded successfully', { id: toastId });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to upload videos', { id: toastId });
      }
    }

    setIsUploading(false);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let parcelPolygon = undefined;

      if (form.rawPolygonPoints && form.rawPolygonPoints.length >= 3) {
        // Convert Leaflet [lat, lng] to MongoDB GeoJSON [lng, lat]
        const ring = form.rawPolygonPoints.map(p => [p[1], p[0]]);

        // Ensure polygon is closed (first point matches last point)
        if (ring[0][0] !== ring[ring.length - 1][0] || ring[0][1] !== ring[ring.length - 1][1]) {
          ring.push([...ring[0]]);
        }

        parcelPolygon = {
          type: 'Polygon',
          coordinates: [ring]
        };
      }

      const validPropertyTypes = ['apartment', 'villa', 'plot', 'commercial', 'office', 'land', 'house', 'independent_house', 'penthouse', 'studio', 'shop', 'warehouse', 'residential_plot', 'commercial_plot', 'agricultural_land', 'residential', 'factory', 'industrial_plot', 'cold_storage', 'hotel_resort', 'serviced_apartment', 'builder_floor'];
      const resolvedPropertyType = validPropertyTypes.includes(form.propertySubType) 
        ? form.propertySubType 
        : (validPropertyTypes.includes(form.propertyType) ? form.propertyType : 'residential');

      const payload = {
        title: form.title,
        description: form.description,
        propertyType: resolvedPropertyType,
        propertySubType: form.propertySubType,
        listingType: form.listingType === 'buy' ? 'sale' : form.listingType,
        price: Number(form.price),
        address: {
          line1: form.address.street,
          street: form.address.street,
          landmark: form.address.landmark,
          locality: form.address.locality,
          city: form.address.city,
          state: form.address.state,
          pincode: form.address.pincode
        },
        location: form.location,
        parcelPolygon,
        media: form.media,
        amenities: form.amenities,
        reraNumber: form.reraNumber,
        features: {
          bedrooms: Number(form.bedrooms) || 0,
          bathrooms: Number(form.bathrooms) || 0,
          balconies: Number(form.balconies) || 0,
          floor: Number(form.floor) || undefined,
          floorNumber: Number(form.floor) || undefined,
          totalFloors: form.totalFloors ? Number(form.totalFloors) : undefined,
          areaSqFt: Number(form.size) || 0,
          furnishing: form.furnishing ? form.furnishing.replace(/_/g, '-') : undefined,
          parking: (Number(form.parking.covered) || 0) + (Number(form.parking.open) || 0),
          facing: form.facing || undefined,
          age: form.age || undefined,
          possessionStatus: form.possessionStatus || undefined,
        }
      };

      const { data } = await propertyAPI.update(router.query.id, payload);
      toast.success('Listing updated successfully!');
      router.push(`/properties/${data.data.slug || data.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update listing');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-brand-500 outline-none";
  const labelClass = "block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1";
  const lockedClass = "w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/40 text-slate-500 dark:text-slate-400 text-sm flex items-center gap-2 cursor-not-allowed";

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[var(--background)]">
      <div className="flex flex-col lg:flex-row gap-8 px-4 lg:px-8 py-8 max-w-7xl mx-auto">
        

        {isFetching ? (
          <main className="flex-1 p-6 lg:p-8 flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-slate-200 dark:border-slate-800 border-t-brand-600 rounded-full animate-spin"></div>
          </main>
        ) : (
          <main className="flex-1 p-6 lg:p-8">
            <div className="max-w-4xl mx-auto">
              <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 hover:text-brand-600 mb-6"><FiArrowLeft /> Back</button>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Edit Listing</h1>

              {/* Progress */}
              <div className="flex items-center gap-2 mb-8 overflow-x-auto">
                {steps.map((s, i) => (
                  <div key={s} className="flex items-center gap-2">
                    <button onClick={() => setStep(i)} className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap ${i === step ? 'bg-brand-600 text-white' : i < step ? 'bg-green-100 text-green-700' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                      {i + 1}. {s}
                    </button>
                    {i < steps.length - 1 && <div className="w-6 h-px bg-slate-300 dark:bg-slate-700"></div>}
                  </div>
                ))}
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
                {step === 0 && (
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>Listing Type <span className="text-red-500">*</span></label>
                      <div className="flex gap-2">
                        {['buy', 'rent'].map((t) => (
                          <button key={t} onClick={() => updateForm('listingType', t)} className={`px-6 py-2 rounded-lg text-sm font-medium border ${form.listingType === t ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-600' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}>
                            {t === 'buy' ? 'Sell' : 'Rent'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Property Type <span className="text-red-500">*</span></label>
                      <div className="grid grid-cols-3 gap-2">
                        {['residential', 'commercial', 'land'].map((t) => (
                          <button key={t} onClick={() => updateForm('propertyType', t)} className={`px-4 py-3 rounded-lg text-sm font-medium border capitalize ${form.propertyType === t ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-600' : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}`}>
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Sub Type</label>
                      <select value={form.propertySubType} onChange={(e) => updateForm('propertySubType', e.target.value)} className={inputClass}>
                        <option value="apartment">Apartment</option><option value="villa">Villa</option><option value="independent_house">Independent House</option>
                        <option value="penthouse">Penthouse</option><option value="studio">Studio</option><option value="office">Office</option>
                        <option value="shop">Shop</option><option value="warehouse">Warehouse</option><option value="residential_plot">Residential Plot</option>
                        <option value="commercial_plot">Commercial Plot</option><option value="agricultural_land">Agricultural Land</option>
                        <option value="plot">Plot</option><option value="commercial">Commercial</option><option value="land">Land</option>
                        <option value="house">House</option><option value="residential">Residential</option><option value="factory">Factory</option>
                        <option value="industrial_plot">Industrial Plot</option><option value="cold_storage">Cold Storage</option>
                        <option value="hotel_resort">Hotel / Resort</option><option value="serviced_apartment">Serviced Apartment</option>
                        <option value="builder_floor">Builder Floor</option>
                      </select>
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>Title <span className="text-red-500">*</span></label>
                      <input value={form.title} onChange={(e) => updateForm('title', e.target.value)} placeholder="e.g. Spacious 3 BHK Apartment in Jubilee Hills" className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>Description <span className="text-red-500">*</span></label>
                      <textarea value={form.description} onChange={(e) => updateForm('description', e.target.value)} rows={4} placeholder="Describe the property in detail..." className={inputClass} />
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div><label className={labelClass}>Bedrooms</label><input type="number" value={form.bedrooms} onChange={(e) => updateForm('bedrooms', e.target.value)} className={inputClass} /></div>
                      <div><label className={labelClass}>Bathrooms</label><input type="number" value={form.bathrooms} onChange={(e) => updateForm('bathrooms', e.target.value)} className={inputClass} /></div>
                      <div><label className={labelClass}>Balconies</label><input type="number" value={form.balconies} onChange={(e) => updateForm('balconies', e.target.value)} className={inputClass} /></div>
                      <div><label className={labelClass}>Floor</label><input type="number" value={form.floor} onChange={(e) => updateForm('floor', e.target.value)} className={inputClass} /></div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <div><label className={labelClass}>Facing</label><select value={form.facing} onChange={(e) => updateForm('facing', e.target.value)} className={inputClass}><option value="">Select</option><option value="north">North</option><option value="south">South</option><option value="east">East</option><option value="west">West</option><option value="north_east">North East</option><option value="north_west">North West</option><option value="south_east">South East</option><option value="south_west">South West</option></select></div>
                      <div><label className={labelClass}>Furnishing</label><select value={form.furnishing} onChange={(e) => updateForm('furnishing', e.target.value)} className={inputClass}><option value="unfurnished">Unfurnished</option><option value="semi_furnished">Semi Furnished</option><option value="fully_furnished">Fully Furnished</option><option value="furnished">Furnished</option></select></div>
                      <div><label className={labelClass}>Age</label><select value={form.age} onChange={(e) => updateForm('age', e.target.value)} className={inputClass}><option value="">Select</option><option value="under_construction">Under Construction</option><option value="less_than_1">Less than 1 year</option><option value="1_to_3">1-3 years</option><option value="3_to_5">3-5 years</option><option value="5_to_10">5-10 years</option><option value="more_than_10">10+ years</option></select></div>
                    </div>
                    <div>
                      <label className={labelClass}>Amenities</label>
                      <div className="flex flex-wrap gap-2 mb-3">
                        {amenitiesList.map((a) => (
                          <button key={a} type="button" onClick={() => toggleAmenity(a)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${form.amenities.includes(a) ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-600' : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'}`}>{a}</button>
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
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className={labelClass}>Street</label><input value={form.address.street} onChange={(e) => updateForm('address.street', e.target.value)} className={inputClass} /></div>
                      <div>
                        <label className={labelClass}>Locality *</label>
                        <input list="hyd-localities" value={form.address.locality} onChange={(e) => updateForm('address.locality', e.target.value)} required placeholder="e.g. Gachibowli" className={inputClass} />
                        <datalist id="hyd-localities">{HYDERABAD_LOCALITIES.map((loc) => <option key={loc} value={loc} />)}</datalist>
                      </div>
                      <div>
                        <label className={labelClass}>City *</label>
                        <div className={lockedClass} title="This marketplace operates in Hyderabad only"><FiLock size={13} /> {CITY}</div>
                      </div>
                      <div>
                        <label className={labelClass}>State *</label>
                        <div className={lockedClass}><FiLock size={13} /> {STATE}</div>
                      </div>
                      <div><label className={labelClass}>Pincode</label><input value={form.address.pincode} onChange={(e) => updateForm('address.pincode', e.target.value)} className={inputClass} /></div>
                      <div><label className={labelClass}>Landmark</label><input value={form.address.landmark} onChange={(e) => updateForm('address.landmark', e.target.value)} className={inputClass} /></div>
                    </div>

                    <div>
                      <label className={labelClass}>Property Boundary (Optional)</label>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Draw the boundary of your property on the map. This will automatically set your location coordinates.</p>
                      <MapPolygonDrawer
                        initialPoints={form.rawPolygonPoints}
                        onChange={(points) => updateForm('rawPolygonPoints', points)}
                        onPointChange={(latlng) => setForm(f => ({ ...f, location: { type: 'Point', coordinates: [latlng[1], latlng[0]] } }))}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4 mt-4">
                      <div><label className={labelClass}>Latitude</label><input type="number" step="any" value={form.location?.coordinates[1] || 0} onChange={(e) => setForm({ ...form, location: { type: 'Point', coordinates: [form.location?.coordinates[0] || 0, Number(e.target.value)] } })} placeholder="e.g. 17.4326" className={inputClass} /></div>
                      <div><label className={labelClass}>Longitude</label><input type="number" step="any" value={form.location?.coordinates[0] || 0} onChange={(e) => setForm({ ...form, location: { type: 'Point', coordinates: [Number(e.target.value), form.location?.coordinates[1] || 0] } })} placeholder="e.g. 78.3811" className={inputClass} /></div>
                    </div>
                    <div><label className={labelClass}>RERA Number</label><input value={form.reraNumber} onChange={(e) => updateForm('reraNumber', e.target.value)} placeholder="Optional" className={inputClass} /></div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4">
                    <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 text-center">
                      <FiUpload className="mx-auto text-slate-400 mb-3" size={32} />
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Upload Property Media</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">JPEG, PNG, WebP (Max 10MB) • MP4 (Max 100MB)<br />Images with watermarks will be rejected</p>

                      <div className="relative inline-block">
                        <button type="button" disabled={isUploading} className="px-6 py-2.5 bg-brand-50 hover:bg-brand-100 border border-brand-200 text-brand-700 font-semibold text-sm rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                          {isUploading ? 'Uploading...' : 'Choose Files'}
                        </button>
                        <input type="file" multiple accept="image/*,video/mp4" disabled={isUploading} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed" onChange={(e) => {
                          if (e.target.files?.length) {
                            handleFileUpload(Array.from(e.target.files));
                            e.target.value = '';
                          }
                        }} />
                      </div>

                      {isUploading && (
                        <div className="mt-6 max-w-sm mx-auto">
                          <div className="flex justify-between text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                            <span>{uploadProgress === 100 ? 'Processing media...' : 'Uploading files...'}</span>
                            <span className="text-brand-600">{uploadProgress}%</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden border border-slate-200 dark:border-slate-800/50">
                            <div className="bg-brand-600 h-full transition-all duration-300 ease-out relative" style={{ width: `${uploadProgress}%` }}>
                              <div className="absolute inset-0 bg-white dark:bg-slate-900/20 animate-pulse"></div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    {form.media.length > 0 && (
                      <div className="grid grid-cols-4 gap-2">
                        {form.media.map((item, i) => (
                          <div key={i} className="relative rounded-lg overflow-hidden h-24 bg-slate-100 dark:bg-slate-800 group">
                            {item.type === 'video' || item.url.match(/\.(mp4|webm)$/i) ? (
                              <>
                                <video src={item.url} className="w-full h-full object-cover" muted />
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/10">
                                  <div className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white pl-1 border border-white/20">
                                    <FiPlay size={14} />
                                  </div>
                                </div>
                              </>
                            ) : (
                              <img src={item.url} alt="" className="w-full h-full object-cover" />
                            )}
                            <button onClick={() => setForm({ ...form, media: form.media.filter((_, j) => j !== i) })} className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full z-10 opacity-0 group-hover:opacity-100 transition-opacity"><FiX size={12} /></button>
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
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className={labelClass}>Price (INR) *</label><input type="number" value={form.price} onChange={(e) => updateForm('price', e.target.value)} required className={inputClass} /></div>
                      <div><label className={labelClass}>Size *</label><div className="flex gap-2"><input type="number" value={form.size} onChange={(e) => updateForm('size', e.target.value)} required className={inputClass} /><select value={form.sizeUnit} onChange={(e) => updateForm('sizeUnit', e.target.value)} className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"><option value="sqft">sqft</option><option value="sqm">sqm</option><option value="acres">acres</option></select></div></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className={labelClass}>Covered Parking</label><input type="number" value={form.parking.covered} onChange={(e) => setForm({ ...form, parking: { ...form.parking, covered: e.target.value } })} className={inputClass} /></div>
                      <div><label className={labelClass}>Open Parking</label><input type="number" value={form.parking.open} onChange={(e) => setForm({ ...form, parking: { ...form.parking, open: e.target.value } })} className={inputClass} /></div>
                    </div>
                    <div><label className={labelClass}>Possession Status</label><select value={form.possessionStatus} onChange={(e) => updateForm('possessionStatus', e.target.value)} className={inputClass}><option value="ready_to_move">Ready to Move</option><option value="under_construction">Under Construction</option><option value="upcoming">Upcoming</option></select></div>
                  </div>
                )}

                {step === 5 && (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-slate-900 dark:text-white">Review Your Listing</h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><span className="text-slate-500 dark:text-slate-400">Title:</span> <span className="font-medium text-slate-900 dark:text-white">{form.title}</span></div>
                      <div><span className="text-slate-500 dark:text-slate-400">Type:</span> <span className="font-medium capitalize">{form.propertyType} - {form.propertySubType}</span></div>
                      <div><span className="text-slate-500 dark:text-slate-400">Price:</span> <span className="font-medium">{formatPrice(Number(form.price))}</span></div>
                      <div><span className="text-slate-500 dark:text-slate-400">Size:</span> <span className="font-medium">{form.size} {form.sizeUnit}</span></div>
                      <div><span className="text-slate-500 dark:text-slate-400">Location:</span> <span className="font-medium">{form.address.locality}, {form.address.city}</span></div>
                      <div><span className="text-slate-500 dark:text-slate-400">Bedrooms:</span> <span className="font-medium">{form.bedrooms} BHK</span></div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">Media:</span>{' '}
                        <span className="font-medium">
                          {form.media.filter(m => m.type !== 'video' && !m.url.match(/\.(mp4|webm)$/i)).length} images, {form.media.filter(m => m.type === 'video' || m.url.match(/\.(mp4|webm)$/i)).length} videos
                        </span>
                      </div>
                      <div><span className="text-slate-500 dark:text-slate-400">Amenities:</span> <span className="font-medium">{form.amenities.length} selected</span></div>
                    </div>
                  </div>
                )}

                {/* Navigation */}
                <div className="flex justify-between mt-8 pt-6 border-t border-slate-100 dark:border-slate-700">
                  <button onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0} className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-300 disabled:opacity-50">
                    <FiArrowLeft size={16} /> Previous
                  </button>
                  {step < steps.length - 1 ? (
                    <button onClick={() => setStep(step + 1)} className="flex items-center gap-2 px-6 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">
                      Next <FiArrowRight size={16} />
                    </button>
                  ) : (
                    <button onClick={handleSubmit} disabled={loading} className="px-8 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700 disabled:opacity-50">
                      {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
