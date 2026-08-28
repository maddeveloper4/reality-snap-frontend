/// <reference types="jest" />
import { render, screen } from '@testing-library/react';
import VendorLayout from '@/components/vendor/VendorLayout';
import { useRouter } from 'next/router';

jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));

jest.mock('@/context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

describe('VendorLayout', () => {
  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({
      push: jest.fn(),
    });
    const { useAuth } = require('@/context/AuthContext');
    (useAuth as jest.Mock).mockReturnValue({
      user: { name: 'Vendor User', role: 'vendor' },
      loading: false,
      checkAuth: jest.fn(),
      logout: jest.fn()
    });
  });

  it('renders navigation links', () => {
    render(<VendorLayout><div>Test Content</div></VendorLayout>);
    expect(screen.getByText('Vendor Portal')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /My Listings/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Create Listing/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Verification/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Logout/i })).toBeInTheDocument();
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });
});
