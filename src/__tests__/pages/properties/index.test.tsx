import React from 'react';
import { render, screen, act, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import userEvent from '@testing-library/user-event';
import PropertiesPage from '@/pages/properties/index';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/router';
import { propertyAPI, savedSearchAPI } from '@/services/api';

jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));

jest.mock('@/context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/services/api', () => ({
  propertyAPI: {
    getAll: jest.fn(),
    toggleLike: jest.fn(),
  },
  savedSearchAPI: {
    save: jest.fn(),
  },
  searchAPI: {
    getSuggestions: jest.fn(),
    getFrequent: jest.fn().mockResolvedValue({ data: { data: {} } }),
  }
}));

// Mock IntersectionObserver
class MockIntersectionObserver {
  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
}
Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver
});

jest.mock('next/dynamic', () => () => {
  const DynamicComponent = () => <div data-testid="map-placeholder">Map</div>;
  return DynamicComponent;
});

jest.mock('@/components/property/PropertyCard', () => {
  return function DummyPropertyCard({ property }: any) {
    return <div data-testid={`property-card-${property._id}`}>{property.title}</div>;
  };
});

describe('PropertiesPage', () => {
  const mockPush = jest.fn();
  const mockReplace = jest.fn();
  const mockCheckAuth = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
      replace: mockReplace,
      query: {},
      isReady: true,
      pathname: '/properties'
    });
    (useAuth as jest.Mock).mockReturnValue({
      user: { name: 'Buyer', role: 'buyer' },
      checkAuth: mockCheckAuth,
    });
    
    (window as any).scrollTo = jest.fn();
    
    (propertyAPI.getAll as jest.Mock).mockResolvedValue({
      data: {
        data: [
          { _id: '1', title: 'Luxury Villa in Jubilee Hills', price: 50000000 },
          { _id: '2', title: '2BHK in Gachibowli', price: 8000000 },
        ],
        pagination: { page: 1, totalPages: 1 }
      }
    });
  });

  it('renders property list and fetches data on mount', async () => {
    await act(async () => {
      render(<PropertiesPage />);
    });

    expect(propertyAPI.getAll).toHaveBeenCalled();
    expect(screen.getByTestId('property-card-1')).toHaveTextContent('Luxury Villa in Jubilee Hills');
    expect(screen.getByTestId('property-card-2')).toHaveTextContent('2BHK in Gachibowli');
  });

  it('can toggle filters and apply them', async () => {
    const user = userEvent.setup();
    await act(async () => {
      render(<PropertiesPage />);
    });

    // Open Filters (get the first one)
    const filtersBtns = screen.getAllByRole('button', { name: /Filters/i });
    await user.click(filtersBtns[0]);

    // Toggle Verified Only checkbox (it's actually a label wrapping a checkbox, let's click the text or the checkbox)
    const verifiedToggle = screen.getByText(/Verified Only/i);
    expect(verifiedToggle).toBeInTheDocument();
    
    await user.click(verifiedToggle);
    
    // Apply Filters
    await user.click(screen.getByRole('button', { name: /Apply Filters/i }));
    
    expect(propertyAPI.getAll).toHaveBeenCalled();
    // The query passed to the API should have isVerified: 'true'
    const lastCallArg = (propertyAPI.getAll as jest.Mock).mock.calls.slice(-1)[0][0];
    expect(String(lastCallArg.isVerified)).toBe('true');
  });

  it('switches between grid and map view', async () => {
    const user = userEvent.setup();
    await act(async () => {
      render(<PropertiesPage />);
    });

    // Click Map View
    const mapBtns = screen.getAllByRole('button', { name: /Map/i });
    await user.click(mapBtns[0]);
    
    expect(screen.getByTestId('map-placeholder')).toBeInTheDocument();
    
    // Click Grid View
    const gridBtns = screen.getAllByRole('button', { name: /Grid/i });
    await user.click(gridBtns[0]);
    expect(screen.queryByTestId('map-placeholder')).not.toBeInTheDocument();
  });

  it('selects a Property Type from dropdown, syncs router.query shallowly and fetches matching properties', async () => {
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
      replace: mockReplace,
      query: { listingType: 'rent' },
      isReady: true,
      pathname: '/properties'
    });

    const user = userEvent.setup();
    await act(async () => {
      render(<PropertiesPage />);
    });

    // Dropdown trigger displays All Residential
    const dropdownTrigger = screen.getByText('All Residential');
    await user.click(dropdownTrigger);

    // Click Apartment option
    const apartmentOption = screen.getByRole('option', { name: 'Apartment' });
    await user.click(apartmentOption);

    // Verify router.replace was called with shallow query
    expect(mockReplace).toHaveBeenCalledWith(
      {
        pathname: '/properties',
        query: { listingType: 'rent', propertyType: 'apartment' }
      },
      undefined,
      { shallow: true }
    );

    // Verify propertyAPI.getAll was called with propertyType: 'apartment'
    const lastCallArg = (propertyAPI.getAll as jest.Mock).mock.calls.slice(-1)[0][0];
    expect(lastCallArg.propertyType).toBe('apartment');
    expect(lastCallArg.listingType).toBe('rent');
  });
});
