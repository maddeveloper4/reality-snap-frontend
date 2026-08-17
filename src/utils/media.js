export const getImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('/uploads')) {
    // Determine the base URL from NEXT_PUBLIC_API_URL
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001/api/v1';
    // Extract base origin (e.g. http://localhost:5001)
    const baseUrl = apiUrl.split('/api')[0];
    return `${baseUrl}${url}`;
  }
  return url;
};
