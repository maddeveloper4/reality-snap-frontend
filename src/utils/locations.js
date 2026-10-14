/**
 * Hyderabad-only platform.
 * The marketplace operates exclusively in Hyderabad, Telangana, so the city is
 * locked everywhere and users refine by locality instead. These lists are the
 * single source of truth for locality pickers and the homepage city section.
 */
export const CITY = 'Hyderabad';
export const STATE = 'Telangana';

// Full locality set for filter dropdowns (covers seed data + key micro-markets).
export const HYDERABAD_LOCALITIES = [
  'Jubilee Hills',
  'Banjara Hills',
  'Gachibowli',
  'HITEC City',
  'Madhapur',
  'Kondapur',
  'Kokapet',
  'Financial District',
  'Nanakramguda',
  'Manikonda',
  'Begumpet',
  'Shamshabad',
  'Tellapur',
  'Kollur',
  'Narsingi',
  'Bachupally',
  'Miyapur',
  'Kukatpally',
];

// Prominent localities surfaced as cards on the homepage (all have seed data).
export const HYDERABAD_FEATURED_LOCALITIES = [
  'Jubilee Hills',
  'Banjara Hills',
  'Gachibowli',
  'HITEC City',
  'Madhapur',
  'Kokapet',
  'Financial District',
  'Begumpet',
];

/**
 * Reverse geocode latitude/longitude coordinates to address details (locality, city, state, pincode, country).
 * Gracefully falls back to null if geocoding fails or times out.
 */
export async function reverseGeocode(latitude, longitude) {
  if (!latitude || !longitude) return null;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`,
      {
        headers: {
          'Accept-Language': 'en',
        },
        signal: controller.signal,
      }
    );
    clearTimeout(timeoutId);
    if (!res.ok) return null;
    const data = await res.json();
    const addr = data.address || {};

    let rawLocality =
      addr.suburb ||
      addr.neighbourhood ||
      addr.residential ||
      addr.subdistrict ||
      addr.county ||
      addr.city_district ||
      addr.village ||
      addr.town ||
      '';

    rawLocality = rawLocality.replace(/^Ward\s+\d+\s*/i, '').trim();

    const matchedLocality = HYDERABAD_LOCALITIES.find(
      (loc) =>
        rawLocality.toLowerCase().includes(loc.toLowerCase()) ||
        loc.toLowerCase().includes(rawLocality.toLowerCase())
    );

    const locality = matchedLocality || rawLocality;
    const city = addr.city || addr.town || addr.municipality || 'Hyderabad';
    const state = addr.state || 'Telangana';
    const pincode = addr.postcode || '';
    const country = addr.country || 'India';

    return { locality, city, state, pincode, country };
  } catch (err) {
    console.warn('Reverse geocode failed or timed out:', err);
    return null;
  }
}

