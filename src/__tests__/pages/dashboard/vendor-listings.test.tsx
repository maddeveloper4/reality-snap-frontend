import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import VendorListingsPage from '@/pages/dashboard/vendor-listings';
import { useAuth } from '@/context/AuthContext';
import { vendorAPI } from '@/services/api';
import { useRouter } from 'next/router';

// Mock dependencies
jest.mock('@/context/AuthContext');
jest.mock('@/services/api');
jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));

describe('VendorListingsPage', () => {
  const mockRouter = { push: jest.fn() };
  
  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue(mockRouter);
    (vendorAPI.getMyListings as jest.Mock).mockResolvedValue({
      data: {
        data: [
          { _id: '1', name: 'Listing 1', status: 'active', category: 'architect' },
        ]
      }
    });
  });

  it('redirects to login if not authenticated', () => {
    (useAuth as jest.Mock).mockReturnValue({ user: null, loading: false });
    
    render(<VendorListingsPage />);
    
    expect(mockRouter.push).toHaveBeenCalledWith('/auth/login?redirect=/dashboard/vendor-listings');
  });

  it('redirects to dashboard if user is not a vendor', () => {
    (useAuth as jest.Mock).mockReturnValue({ user: { role: 'buyer' }, loading: false });
    
    render(<VendorListingsPage />);
    
    expect(mockRouter.push).toHaveBeenCalledWith('/dashboard');
  });

  it('renders listings for a vendor', async () => {
    (useAuth as jest.Mock).mockReturnValue({ user: { role: 'vendor' }, loading: false });
    
    render(<VendorListingsPage />);
    
    expect(screen.getByText('Loading listings...')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(screen.getByText('Listing 1')).toBeInTheDocument();
    });
    
    expect(vendorAPI.getMyListings).toHaveBeenCalled();
  });
});
