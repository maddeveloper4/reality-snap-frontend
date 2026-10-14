import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import AdminProperties from '@/pages/admin/properties';
import { useAuth } from '@/context/AuthContext';
import { adminAPI } from '@/services/api';
import { useRouter } from 'next/router';

jest.mock('@/context/AuthContext');
jest.mock('@/services/api');
jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));
jest.mock('@/components/layout/Navbar', () => {
  return function MockNavbar() {
    return <div data-testid="navbar">Navbar</div>;
  };
});
jest.mock('@/components/layout/AdminSidebar', () => {
  return function MockAdminSidebar() {
    return <div data-testid="admin-sidebar">Sidebar</div>;
  };
});

describe('AdminPropertiesPage', () => {
  const mockRouter = { push: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue(mockRouter);
    (adminAPI.listEntities as jest.Mock).mockResolvedValue({
      data: {
        data: [
          {
            _id: 'prop-1',
            title: 'Luxury Villa in Jubilee Hills',
            listingType: 'sale',
            propertyType: 'villa',
            price: 50000000,
            status: 'available',
            address: { locality: 'Jubilee Hills', city: 'Hyderabad' },
            analytics: { views: 42 },
          },
        ],
        pagination: { total: 1, pages: 1 },
      },
    });
  });

  it('redirects unauthenticated or non-admin users', () => {
    (useAuth as jest.Mock).mockReturnValue({ user: { role: 'buyer' }, loading: false });
    render(<AdminProperties />);
    expect(mockRouter.push).toHaveBeenCalledWith('/auth/login');
  });

  it('renders the "+ Add Property" button with link to /dashboard/create-listing for admins', async () => {
    (useAuth as jest.Mock).mockReturnValue({ user: { role: 'admin' }, loading: false });

    render(<AdminProperties />);

    expect(screen.getByTestId('navbar')).toBeInTheDocument();
    expect(screen.getByTestId('admin-sidebar')).toBeInTheDocument();

    // Check that Add Property button is present in the DOM
    const addPropertyBtn = screen.getByRole('link', { name: /add property/i });
    expect(addPropertyBtn).toBeInTheDocument();
    expect(addPropertyBtn).toHaveAttribute('href', '/dashboard/create-listing');

    // Wait for the properties data to be fetched and rendered
    await waitFor(() => {
      expect(adminAPI.listEntities).toHaveBeenCalledWith('properties', expect.anything());
      expect(screen.getByText('Luxury Villa in Jubilee Hills')).toBeInTheDocument();
    });
  });
});
