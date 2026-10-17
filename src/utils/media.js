export const S3_BUCKET_BASE_URL = 'https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com';

/**
 * Normalizes any image/document URL to a real, valid Amazon S3 URL.
 * Automatically intercepts and rewrites placeholder/broken cloudfront URLs,
 * relative upload paths, or plain file keys.
 */
export const normalizeToS3Url = (url, defaultFolder = 'uploads') => {
  if (!url) return '';
  const raw = typeof url === 'object' && url.url ? url.url : url;
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';

  // If already a real S3 URL for this bucket, return cleanly
  if (trimmed.includes('real-estate-marketplace-uploads.s3') || trimmed.includes('/real-estate-marketplace-uploads/')) {
    return trimmed;
  }

  // Intercept any CloudFront URL (like your-production-cloudfront-id.cloudfront.net)
  if (trimmed.includes('cloudfront.net') || trimmed.includes('your-production-cloudfront-id')) {
    const withoutQuery = trimmed.split('?')[0];
    const key = withoutQuery.replace(/^https?:\/\/[^\/]+\//, '').replace(/^\/+/, '');
    return `${S3_BUCKET_BASE_URL}/${key}`;
  }

  // Intercept localhost or other API hosts pointing to /uploads
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    if (trimmed.includes('/uploads/')) {
      const key = trimmed.split('/uploads/')[1].split('?')[0];
      return `${S3_BUCKET_BASE_URL}/uploads/${key.replace(/^\/+/, '')}`;
    }
    return trimmed;
  }

  // Handle relative paths or keys
  const clean = trimmed.split('?')[0].replace(/^\/+/, '');
  const key = clean.startsWith('uploads/') ? clean : `${defaultFolder}/${clean}`;
  return `${S3_BUCKET_BASE_URL}/${key}`;
};

export const formatS3DocUrl = (url) => {
  if (!url) return '';
  return normalizeToS3Url(url, 'uploads/documents');
};

export const getImageUrl = (url) => {
  if (!url) return '';
  return normalizeToS3Url(url, 'uploads/property-images');
};

export const SUB_TYPES_BY_PROPERTY_TYPE = {
  residential: [
    { value: 'apartment', label: 'Apartment' },
    { value: 'villa', label: 'Villa' },
    { value: 'independent_house', label: 'Independent House' },
    { value: 'builder_floor', label: 'Builder Floor' },
    { value: 'penthouse', label: 'Penthouse' },
    { value: 'studio', label: 'Studio Apartment' },
    { value: 'serviced_apartment', label: 'Serviced Apartment' },
  ],
  commercial: [
    { value: 'office', label: 'Offices / Retail' },
    { value: 'shop', label: 'Shop / Showroom' },
    { value: 'warehouse', label: 'Warehouse' },
    { value: 'factory', label: 'Factory / Industrial Shed' },
    { value: 'cold_storage', label: 'Cold Storage' },
    { value: 'coworking', label: 'Coworking Space' },
    { value: 'hotel_resort', label: 'Hotel / Resort' },
    { value: 'commercial_plot', label: 'Commercial Plot' },
  ],
  land: [
    { value: 'agricultural_land', label: 'Agricultural Land' },
    { value: 'farm_land', label: 'Farm Land' },
    { value: 'commercial_plot', label: 'Commercial Land' },
    { value: 'land', label: 'General Land' },
  ],
  plot: [
    { value: 'residential_plot', label: 'Residential Plot' },
    { value: 'commercial_plot', label: 'Commercial Plot' },
    { value: 'industrial_plot', label: 'Industrial Plot' },
    { value: 'plot', label: 'General Plot' },
  ],
  farmhouse: [
    { value: 'farmhouse', label: 'Luxury Farmhouse' },
    { value: 'villa', label: 'Gated Community Farmhouse' },
  ],
  farm_land: [
    { value: 'agricultural_land', label: 'Agricultural Land' },
    { value: 'farm_land', label: 'Managed Farmland' },
  ],
};

export const resolvePropertyTypes = (propertyType, propertySubType) => {
  let pType = (propertyType || '').toLowerCase().trim();
  let subType = (propertySubType || '').toLowerCase().trim();

  const residentialSubs = ['apartment', 'villa', 'independent_house', 'house', 'penthouse', 'studio', 'builder_floor', 'serviced_apartment', 'residential'];
  const commercialSubs = ['office', 'retail', 'shop', 'warehouse', 'factory', 'cold_storage', 'coworking', 'hotel_resort', 'commercial', 'commercial_plot', 'industrial_plot'];
  const landSubs = ['agricultural_land', 'land'];
  const plotSubs = ['residential_plot', 'plot'];
  const farmSubs = ['farmhouse', 'farm_land'];

  if (!['residential', 'commercial', 'land', 'plot', 'farmhouse', 'farm_land'].includes(pType)) {
    if (!subType) subType = pType;
    if (commercialSubs.includes(pType)) pType = 'commercial';
    else if (landSubs.includes(pType)) pType = 'land';
    else if (plotSubs.includes(pType)) pType = 'plot';
    else if (farmSubs.includes(pType)) pType = 'farmhouse';
    else pType = 'residential';
  }

  if (!subType) {
    const list = SUB_TYPES_BY_PROPERTY_TYPE[pType] || SUB_TYPES_BY_PROPERTY_TYPE.residential;
    subType = list[0]?.value || 'apartment';
  }

  return {
    propertyType: pType || 'residential',
    propertySubType: subType,
  };
};
