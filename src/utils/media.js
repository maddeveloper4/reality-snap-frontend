export const S3_BUCKET_BASE_URL = 'https://real-estate-marketplace-uploads.s3.ap-south-1.amazonaws.com';

export const formatS3DocUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const clean = url.replace(/^\/+/, '');
  const key = clean.startsWith('uploads/') ? clean : `uploads/documents/${clean}`;
  return `${S3_BUCKET_BASE_URL}/${key}`;
};

export const getImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/uploads') || url.startsWith('uploads/')) {
    const clean = url.replace(/^\/+/, '');
    return `${S3_BUCKET_BASE_URL}/${clean}`;
  }
  return url;
};

