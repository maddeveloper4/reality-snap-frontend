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
