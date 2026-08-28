import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import VendorDetailPage from '@/pages/vendors/[id]';
import { useAuth } from '@/context/AuthContext';
import { vendorAPI, reviewAPI } from '@/services/api';
import { useRouter } from 'next/router';

jest.mock('@/context/AuthContext');
jest.mock('@/services/api');
jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));

// Mock WriteReviewModal to avoid nested component complexities in unit tests
jest.mock('@/components/reviews/WriteReviewModal', () => {
  return function MockWriteReviewModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
    if (!isOpen) return null;
    return (
      <div data-testid="review-modal">
        <button onClick={onClose}>Close Modal</button>
      </div>
    );
  };
});

describe('VendorDetailPage', () => {
  const mockRouter = { query: { id: 'vendor-123' }, push: jest.fn() };
  
  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue(mockRouter);
    (useAuth as jest.Mock).mockReturnValue({ user: null });
    
    (vendorAPI.getOne as jest.Mock).mockResolvedValue({
      data: {
        data: {
          _id: 'vendor-123',
          name: 'Test Vendor Co',
          category: 'architect',
          about: 'We build great things.',
          rating: 4.5,
          contactEmail: 'test@vendor.com',
          projects: [],
        }
      }
    });

    (vendorAPI.getSlots as jest.Mock).mockResolvedValue({
      data: { data: { slots: [] } }
    });

    (reviewAPI.getAll as jest.Mock).mockResolvedValue({
      data: { data: [] }
    });
  });

  it('renders vendor details after loading', async () => {
    render(<VendorDetailPage />);
    
    // Initially loading state (skeleton or null depending on implementation)
    // Wait for the vendor name to appear
    await waitFor(() => {
      expect(screen.getAllByText('Test Vendor Co')[0]).toBeInTheDocument();
    });
    
    expect(screen.getByText('We build great things.')).toBeInTheDocument();
    expect(vendorAPI.getOne).toHaveBeenCalledWith('vendor-123');
  });

  it('shows write review modal when button is clicked', async () => {
    (useAuth as jest.Mock).mockReturnValue({ user: { _id: 'user-1' } });
    
    render(<VendorDetailPage />);
    
    await waitFor(() => {
      expect(screen.getAllByText('Test Vendor Co')[0]).toBeInTheDocument();
    });
    
    const writeReviewBtn = screen.getByRole('button', { name: /Write a Review/i });
    fireEvent.click(writeReviewBtn);
    
    expect(screen.getByTestId('review-modal')).toBeInTheDocument();
  });
});
