import { reverseGeocode, HYDERABAD_LOCALITIES, CITY, STATE } from '@/utils/locations';

describe('Locations & Reverse Geocoding Utility', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('exports correct defaults for Hyderabad and Telangana', () => {
    expect(CITY).toBe('Hyderabad');
    expect(STATE).toBe('Telangana');
    expect(HYDERABAD_LOCALITIES).toContain('Kukatpally');
    expect(HYDERABAD_LOCALITIES).toContain('Gachibowli');
    expect(HYDERABAD_LOCALITIES).toContain('Banjara Hills');
  });

  it('returns null if latitude or longitude is missing', async () => {
    const res1 = await reverseGeocode(0, 0);
    const res2 = await reverseGeocode(null, 78.4);
    expect(res1).toBeNull();
    expect(res2).toBeNull();
  });

  it('correctly parses Nominatim response and strips Ward prefix to match Kukatpally', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        address: {
          suburb: 'Ward 121 Kukatpally',
          city: 'Hyderabad',
          state: 'Telangana',
          postcode: '500072',
          country: 'India',
        },
      }),
    });

    const res = await reverseGeocode(17.4848, 78.4137);
    expect(res).not.toBeNull();
    expect(res?.locality).toBe('Kukatpally');
    expect(res?.city).toBe('Hyderabad');
    expect(res?.state).toBe('Telangana');
    expect(res?.pincode).toBe('500072');
    expect(res?.country).toBe('India');
  });

  it('gracefully handles fetch errors or non-200 responses', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('Network error'));
    const res = await reverseGeocode(17.4, 78.4);
    expect(res).toBeNull();
  });
});
